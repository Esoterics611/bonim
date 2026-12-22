// Phase 5, recording and replay. The recorder runs in the guide's browser and sends its
// segments in parts; a file from any recorder can be attached instead. The worker turns
// segments into pieces that play on one clock. Marks turn the replay into an index.
// Pure: `now` is passed in.

import { award, awardNeeds } from './points.ts';
import { Refused } from './types.ts';
import type { Attendance, LiveSession, Member, Piece, Question, Recording, Segment, User } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';
import { attendancePath, livePath } from './live.ts';
import { isGuide } from './page.ts';

export type RecordingCommand =
	| { type: 'startSegment'; cohortId: string; liveId: string; segmentId: string; agoMs: number; picture: Segment['picture']; mime: string }
	| { type: 'finishSegment'; cohortId: string; liveId: string; segmentId: string; parts: number; last: boolean }
	| { type: 'attachRecording'; cohortId: string; liveId: string; segmentId: string; parts: number; mime: string; start: number }
	| { type: 'alignRecording'; cohortId: string; liveId: string; start: number }
	| { type: 'processRecording'; cohortId: string; liveId: string }
	| { type: 'cutRecording'; cohortId: string; liveId: string; from: number; to: number }
	| { type: 'deleteRecording'; cohortId: string; liveId: string }
	| { type: 'catchUp'; cohortId: string; liveId: string; heard?: true; questionId?: string };

type Of<T extends RecordingCommand['type']> = Extract<RecordingCommand, { type: T }>;

export const RECORDING_TYPES = new Set<string>(['startSegment', 'finishSegment', 'attachRecording', 'alignRecording', 'processRecording', 'cutRecording', 'deleteRecording', 'catchUp']);
export const RECORDING_LIMITS = {
	/** Seconds of each part the browser keeps and sends. At most this much is lost in a crash. */
	partSeconds: 10,
	/** Bytes in one part: ten seconds of a shared window, or a slice of an attached file. */
	partBytes: 16 * 1024 * 1024,
	parts: 5000,
	/** How far a start or a cut may be from Go live, in seconds. */
	span: 6 * 3600,
	catchUpDays: 7,
	/** How long a file link lasts. The player asks for new ones before. */
	linkSeconds: 20 * 60
};
export const BROWSER_SEGMENT = /^s\d{1,4}$/;
export const ATTACHED_SEGMENT = /^a\d{1,4}$/;
const MIME = /^(video|audio)\/[a-z0-9.+-]{1,40}(;[ a-z0-9=.,"+-]{0,60})?$/i;
const PICTURES = new Set(['camera', 'screen', 'none']);
const DAY_MS = 24 * 3600 * 1000;

/** Where a recording's files are kept: raw/{segment}/{part} as sent, v{n}/ as made. */
export const recordingFolder = (cohortId: string, liveId: string) => `cohorts/${cohortId}/recordings/${liveId}`;
export const partName = (n: number) => String(n).padStart(5, '0');
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const questionPath = (c: string, id: string) => `cohorts/${c}/questions/${id}`;
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ── The mix ─────────────────────────────────────────────────────────

/** Whose voice goes into the recording: the guide, and members who said yes. Nobody else. */
/**
 * Whether a person's voice may go in the mix. Under 18 it needs the parent's yes as well as the
 * member's (IN_YOUR_CORNER.md); until phase 9b asks the parent, it is never recorded.
 */
export const voiceRecordable = (u: Pick<User, 'voiceMayBeRecorded' | 'ageBand'>) => u.voiceMayBeRecorded === true && u.ageBand === 'adult';

export const inMix = (uid: string, guideId: string, voices: Record<string, boolean>) => uid === guideId || voices[uid] === true;

/** Whether the server takes a part: a browser segment still open, or an attached file after the session. */
export function mayUploadPart(live: LiveSession, segmentId: string, uid: string): boolean {
	if (ATTACHED_SEGMENT.test(segmentId)) return live.state === 'ended';
	if (!BROWSER_SEGMENT.test(segmentId)) return false;
	const rec = live.recording;
	return !!rec && rec.source === 'browser' && rec.by === uid && rec.segments.some((s) => s.id === segmentId && s.parts === undefined);
}

/** The recorder is off and every segment is in: over to the worker. */
function settle(rec: Recording, ended: boolean): Recording {
	if (ended && rec.state === 'recording' && !rec.on && rec.segments.every((s) => s.parts !== undefined)) return { ...rec, state: 'processing' };
	return rec;
}

/** End session turns the recorder off; the recording waits for its last parts. */
export function endRecording(rec: Recording | undefined): Recording | undefined {
	return rec && settle({ ...rec, on: false }, true);
}

// ── One clock ──────────────────────────────────────────────────────

/** Segments as pieces on the session's clock: each ends where the next begins, cuts left out. */
export function planPieces(segments: Segment[], cuts: Recording['cuts']): Piece[] {
	const sorted = [...segments].filter((s) => (s.seconds ?? 0) > 0).sort((a, b) => a.start - b.start);
	const pieces: Piece[] = [];
	sorted.forEach((s, i) => {
		const next = sorted[i + 1];
		let stretches: [number, number][] = [[s.start, Math.min(s.start + s.seconds!, next ? next.start : Infinity)]];
		for (const c of cuts) {
			stretches = stretches.flatMap(([a, b]): [number, number][] => {
				if (c.to <= a || c.from >= b) return [[a, b]];
				return ([[a, c.from], [c.to, b]] as [number, number][]).filter(([x, y]) => y > x);
			});
		}
		for (const [a, b] of stretches) {
			if (b - a >= 0.5) pieces.push({ segmentId: s.id, start: r3(a), from: r3(a - s.start), seconds: r3(b - a) });
		}
	});
	return pieces;
}

/** A moment of the session as a place in the replay. In a gap or a cut: what plays next. */
export function toPlay(pieces: Piece[], t: number): number {
	let acc = 0;
	for (const p of pieces) {
		if (t < p.start) return r3(acc);
		if (t < p.start + p.seconds) return r3(acc + t - p.start);
		acc += p.seconds;
	}
	return r3(acc);
}

/** A place in the replay as a moment of the session. */
export function toSession(pieces: Piece[], pos: number): number {
	let acc = 0;
	for (const p of pieces) {
		// A thousandth under the end: where one piece ends, the next begins.
		if (pos < acc + p.seconds - 0.001) return r3(p.start + Math.max(0, pos - acc));
		acc += p.seconds;
	}
	const last = pieces.at(-1);
	return last ? r3(last.start + last.seconds) : 0;
}

/** Marks without a click on the same paragraph twice in a row. */
const distinct = (marks: LiveSession['marks']) => marks.filter((m, i) => marks[i - 1]?.blockId !== m.blockId);

/** Each paragraph's places in the replay: two when it was live twice. */
export function playTimes(marks: LiveSession['marks'], pieces: Piece[]): Map<string, number[]> {
	const out = new Map<string, number[]>();
	for (const m of distinct(marks)) {
		const pos = toPlay(pieces, m.at);
		const list = out.get(m.blockId) ?? [];
		if (!list.some((x) => Math.abs(x - pos) < 1)) list.push(pos);
		out.set(m.blockId, list);
	}
	return out;
}

/** The paragraph that was live at a place in the replay, so the page can follow. */
export function blockAt(marks: LiveSession['marks'], pieces: Piece[], pos: number): string | null {
	// Compared on the replay's own clock: a mark made in a gap, or after the last part, sits where it plays from.
	let id: string | null = null;
	for (const m of marks) if (toPlay(pieces, m.at) <= pos) id = m.blockId;
	return id;
}

/** A time as people type it: 90, 1:30 or 1:02:03. Null when it is not one. */
export function readClock(text: string): number | null {
	const m = /^\s*(?:(\d{1,2}):)?(?:(\d{1,3}):)?(\d{1,5})\s*$/.exec(text);
	if (!m) return null;
	const parts = [m[1], m[2], m[3]].filter((x) => x !== undefined).map(Number);
	if (parts.slice(1).some((x) => x >= 60)) return null;
	return parts.reduce((n, x) => n * 60 + x, 0);
}

export type Jump = { kind: 'paragraph'; blockId: string; at: number } | { kind: 'aloud'; userId: string; at: number } | { kind: 'screen'; at: number };

/** Paragraphs, questions asked aloud and shared windows, in the order they play. */
export function jumpList(live: LiveSession): Jump[] {
	const pieces = live.recording?.pieces ?? [];
	const all: Jump[] = [
		...distinct(live.marks).map((m) => ({ kind: 'paragraph' as const, blockId: m.blockId, at: toPlay(pieces, m.at) })),
		...(live.floors ?? []).map((f) => ({ kind: 'aloud' as const, userId: f.userId, at: toPlay(pieces, f.at) })),
		...(live.recording?.segments ?? []).filter((s) => s.picture === 'screen').map((s) => ({ kind: 'screen' as const, at: toPlay(pieces, s.start) }))
	];
	return all.sort((a, b) => a.at - b.at);
}

// ── The worker ─────────────────────────────────────────────────────

/** Take a recording to make, unless another worker holds it. */
export function claimRecording(rec: Recording, by: string, now: string, seconds: number): Recording | null {
	if (rec.state !== 'processing') return null;
	if (rec.claim && rec.claim.by !== by && rec.claim.until > now) return null;
	return { ...rec, claim: { by, until: new Date(Date.parse(now) + seconds * 1000).toISOString() } };
}

function stillMine(rec: Recording, by: string) {
	return rec.state === 'processing' && rec.claim?.by === by;
}

/** A worker keeps its claim while it works: only its own, on the version it is making. */
export function renewClaim(rec: Recording, by: string, version: number, now: string, seconds: number): Recording | null {
	if (!stillMine(rec, by) || rec.version !== version) return null;
	return { ...rec, claim: { by, until: new Date(Date.parse(now) + seconds * 1000).toISOString() } };
}

/** What the worker made. Nothing, if the guide cut, attached or deleted meanwhile. */
export function recordingMade(rec: Recording, by: string, made: { version: number; lengths: Record<string, number>; pieces: Piece[]; sound: string }): Recording | null {
	if (!stillMine(rec, by) || rec.version !== made.version) return null;
	const { claim: _c, error: _e, ...rest } = rec;
	return {
		...rest,
		state: 'ready',
		segments: rec.segments.map((s) => (s.id in made.lengths ? { ...s, seconds: made.lengths[s.id] } : s)),
		pieces: made.pieces,
		seconds: r3(made.pieces.reduce((n, p) => n + p.seconds, 0)),
		sound: made.sound
	};
}

export function recordingFailed(rec: Recording, by: string, version: number, message: string): Recording | null {
	if (!stillMine(rec, by) || rec.version !== version) return null;
	const { claim: _c, ...rest } = rec;
	return { ...rest, state: 'failed', error: message.slice(0, 500) };
}

// ── Commands ────────────────────────────────────────────────────────

export function recordingNeeds(cmd: RecordingCommand, actor: Actor): string[] {
	const base = [`cohorts/${cmd.cohortId}`, memberPath(cmd.cohortId, actor.uid), livePath(cmd.cohortId, cmd.liveId)];
	if (cmd.type !== 'catchUp') return base;
	return [
		...base,
		attendancePath(cmd.cohortId, cmd.liveId, actor.uid),
		...(cmd.questionId ? [questionPath(cmd.cohortId, cmd.questionId)] : []),
		...awardNeeds(cmd.cohortId, showingUp(cmd.liveId, actor.uid))
	];
}

/** Attending and catching up pay the same line, so neither can pay twice. */
export const showingUp = (liveId: string, userId: string) => ({ kind: 'showing_up' as const, cause: { type: 'session' as const, id: liveId }, userId });

export function applyRecording(state: Docs, actor: Actor, cmd: RecordingCommand, now: string): Result {
	const me = (state[memberPath(cmd.cohortId, actor.uid)] as Member | null | undefined) ?? null;
	if (!state[`cohorts/${cmd.cohortId}`]) throw new Refused('refused.noCohort');
	const path = livePath(cmd.cohortId, cmd.liveId);
	const live = state[path] as LiveSession | null | undefined;
	if (cmd.type === 'catchUp') return catchUp(state, actor, me, live ?? null, cmd, now);
	if (!isGuide(me, actor)) throw new Refused('refused.notGuide');
	if (!live) throw new Refused('refused.noLive');
	const rec = live.recording;
	const write = (next: Recording | undefined): Result => {
		const { recording: _r, ...rest } = live;
		return { docs: { [path]: next ? { ...rest, recording: next } : rest }, events: [] };
	};
	const nothing: Result = { docs: {}, events: [] };
	const ended = () => {
		if (live.state !== 'ended') throw new Refused('refused.liveNotEnded');
	};
	const has = () => {
		if (!rec) throw new Refused('refused.noRecording');
		return rec;
	};
	// One guide's browser records a session: two recorders would write over each other's parts.
	const recorder = () => {
		if (rec?.by && rec.by !== actor.uid) throw new Refused('refused.notRecorder');
	};

	switch (cmd.type) {
		case 'startSegment': {
			if (live.state !== 'live' || !live.startedAt) throw new Refused('refused.liveNotStarted');
			if (rec?.source === 'attached') throw new Refused('refused.attached');
			recorder();
			if (rec?.segments.some((s) => s.id === cmd.segmentId)) return nothing;
			const start = Math.max(0, Math.round((Date.parse(now) - Date.parse(live.startedAt) - cmd.agoMs) / 100) / 10);
			const before = rec ?? { state: 'recording' as const, source: 'browser' as const, by: actor.uid, on: true, segments: [], cuts: [], version: (live.recordingVersion ?? 0) + 1, pieces: [], seconds: 0 };
			return write({ ...before, state: 'recording', on: true, segments: [...before.segments, { id: cmd.segmentId, start, picture: cmd.picture, type: cmd.mime }] });
		}
		case 'finishSegment': {
			const r = has();
			if (live.state === 'planned') throw new Refused('refused.liveNotStarted');
			recorder();
			if (!r.segments.some((s) => s.id === cmd.segmentId)) throw new Refused('refused.noSegment');
			const segments = r.segments.map((s) => (s.id === cmd.segmentId && s.parts === undefined ? { ...s, parts: cmd.parts } : s));
			return write(settle({ ...r, segments, on: cmd.last ? false : r.on }, live.state === 'ended'));
		}
		case 'attachRecording':
			ended();
			return write({
				state: 'processing',
				source: 'attached',
				on: false,
				segments: [{ id: cmd.segmentId, start: cmd.start, picture: cmd.mime.startsWith('audio/') ? 'none' : 'camera', type: cmd.mime, parts: cmd.parts }],
				cuts: [],
				version: Math.max(rec?.version ?? 0, live.recordingVersion ?? 0) + 1,
				pieces: [],
				seconds: 0
			});
		case 'alignRecording': {
			const r = has();
			if (r.source !== 'attached') throw new Refused('refused.notAttached');
			const d = cmd.start - r.segments[0].start;
			if (!d) return nothing;
			return write({
				...r,
				segments: r.segments.map((s) => ({ ...s, start: r3(s.start + d) })),
				pieces: r.pieces.map((p) => ({ ...p, start: r3(p.start + d) })),
				cuts: r.cuts.map((c) => ({ from: r3(c.from + d), to: r3(c.to + d) }))
			});
		}
		case 'processRecording': {
			ended();
			const r = has();
			if (r.state !== 'failed' && r.state !== 'recording') return nothing;
			const { error: _e, claim: _c, ...rest } = r;
			return write({ ...rest, state: 'processing', on: false });
		}
		case 'cutRecording': {
			const r = has();
			if (r.state !== 'ready') throw new Refused('refused.notReady');
			const first = r.pieces[0]?.start ?? 0;
			const last = r.pieces.reduce((n, p) => Math.max(n, p.start + p.seconds), first);
			if (cmd.from >= cmd.to || cmd.to <= first || cmd.from >= last) throw new Refused('refused.badCut');
			const cuts = [...r.cuts, { from: cmd.from, to: cmd.to }]
				.sort((a, b) => a.from - b.from)
				.reduce<Recording['cuts']>((out, c) => {
					const prev = out.at(-1);
					if (prev && c.from <= prev.to) prev.to = Math.max(prev.to, c.to);
					else out.push({ ...c });
					return out;
				}, []);
			const { sound: _s, error: _e, claim: _c, ...rest } = r;
			// The original is hidden at once: nothing plays until the new files are made.
			return write({ ...rest, state: 'processing', version: r.version + 1, cuts, pieces: [], seconds: 0 });
		}
		case 'deleteRecording': {
			ended();
			const { recording: _r, ...rest } = live;
			return { docs: { [path]: { ...rest, recordingVersion: has().version } }, events: [] };
		}
	}
}

function catchUp(state: Docs, actor: Actor, me: Member | null, live: LiveSession | null, cmd: Of<'catchUp'>, now: string): Result {
	if (!me?.active && !isGuide(me, actor)) throw new Refused('refused.notInCohort');
	if (live?.workshopId && !isGuide(me, actor) && !me?.seats?.includes(`w-${live.workshopId}`)) throw new Refused('refused.notSeated');
	if (!live || live.state !== 'ended' || !live.startedAt || !live.endedAt || live.recording?.state !== 'ready') throw new Refused('refused.noRecording');
	if (Date.parse(now) > Date.parse(live.endedAt) + RECORDING_LIMITS.catchUpDays * DAY_MS) throw new Refused('refused.catchUpOver');
	const path = attendancePath(cmd.cohortId, cmd.liveId, actor.uid);
	const before = (state[path] as Attendance | null | undefined) ?? { userId: actor.uid, liveSeconds: 0 };
	if (before.caughtUpAt) return { docs: {}, events: [] };
	const next: Attendance = { ...before };
	if (cmd.heard) next.heardAt = before.heardAt ?? now;
	const q = cmd.questionId ? (state[questionPath(cmd.cohortId, cmd.questionId)] as Question | null | undefined) : null;
	if (q && q.courseId === live.courseId && q.lessonId === live.lessonId) {
		const mine = [q.authorId === actor.uid ? q.at : '', ...q.answers.filter((a) => a.authorId === actor.uid).map((a) => a.at)];
		const latest = mine.filter((t) => t && t >= live.startedAt! && t <= now).sort().at(-1);
		if (latest && (!next.wroteAt || latest > next.wroteAt)) next.wroteAt = latest;
	}
	if (next.heardAt && next.wroteAt) next.caughtUpAt = now;
	const docs: Result['docs'] = { [path]: next };
	return { docs: next.caughtUpAt ? award(state, docs, cmd.cohortId, showingUp(cmd.liveId, actor.uid), now) : docs, events: [] };
}

// ── Untrusted input ─────────────────────────────────────────────────

export function parseRecording(c: Record<string, unknown>, bad: () => never): RecordingCommand | null {
	if (!RECORDING_TYPES.has(c.type as string)) return null;
	const id = (v: unknown) => (typeof v === 'string' && v.length <= 128 && ID.test(v) ? v : bad());
	const match = (v: unknown, re: RegExp) => (typeof v === 'string' && v.length <= 100 && re.test(v) ? v : bad());
	const num = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : bad());
	const int = (v: unknown, min: number, max: number) => (Number.isInteger(v) ? num(v, min, max) : bad());
	const bool = (v: unknown) => (typeof v === 'boolean' ? v : bad());
	const L = RECORDING_LIMITS;
	const ids = { cohortId: id(c.cohortId), liveId: id(c.liveId) };
	switch (c.type) {
		case 'startSegment':
			return {
				type: 'startSegment',
				...ids,
				segmentId: match(c.segmentId, BROWSER_SEGMENT),
				agoMs: int(c.agoMs, 0, L.span * 1000),
				picture: PICTURES.has(c.picture as string) ? (c.picture as Segment['picture']) : bad(),
				mime: match(c.mime, MIME)
			};
		case 'finishSegment':
			return { type: 'finishSegment', ...ids, segmentId: match(c.segmentId, BROWSER_SEGMENT), parts: int(c.parts, 0, L.parts), last: bool(c.last) };
		case 'attachRecording':
			return { type: 'attachRecording', ...ids, segmentId: match(c.segmentId, ATTACHED_SEGMENT), parts: int(c.parts, 1, L.parts), mime: match(c.mime, MIME), start: num(c.start, -L.span, L.span) };
		case 'alignRecording':
			return { type: 'alignRecording', ...ids, start: num(c.start, -L.span, L.span) };
		case 'cutRecording':
			return { type: 'cutRecording', ...ids, from: num(c.from, -L.span, L.span * 4), to: num(c.to, -L.span, L.span * 4) };
		case 'processRecording':
		case 'deleteRecording':
			return { type: c.type, ...ids };
		case 'catchUp': {
			if (c.heard !== undefined && c.heard !== true) bad();
			if (!c.heard && c.questionId === undefined) bad();
			return { type: 'catchUp', ...ids, ...(c.heard ? { heard: true as const } : {}), ...(c.questionId === undefined ? {} : { questionId: id(c.questionId) }) };
		}
	}
	return null;
}

