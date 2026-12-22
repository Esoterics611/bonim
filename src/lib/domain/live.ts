// Phase 4, the live session: planning it, the room token's rules, "now", hands, the floor,
// who may share a screen, attendance and chat words. Pure: `now` and `newId` are passed in.

import { Refused } from './types.ts';
import type { Attendance, Cohort, Lesson, LiveSession, Member } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';
import { isGuide, isLessonOpen, lessonDocPaths, lessonIn } from './page.ts';
import { endRecording } from './recording.ts';

export type LiveCommand =
	| { type: 'planLive'; cohortId: string; courseId: string; lessonId: string; startsLocal: string; minutes: number; liveId?: string }
	| { type: 'cancelLive'; cohortId: string; liveId: string }
	| { type: 'goLive'; cohortId: string; liveId: string }
	| { type: 'endLive'; cohortId: string; liveId: string }
	| { type: 'setNow'; cohortId: string; liveId: string; courseId: string; lessonId: string; blockId: string }
	| { type: 'raiseHand'; cohortId: string; liveId: string; raised: boolean }
	| { type: 'giveFloor'; cohortId: string; liveId: string; userId: string | null }
	| { type: 'allowShare'; cohortId: string; liveId: string; userId: string; allowed: boolean };

type Of<T extends LiveCommand['type']> = Extract<LiveCommand, { type: T }>;

export const LIVE_TYPES = new Set<string>(['planLive', 'cancelLive', 'goLive', 'endLive', 'setNow', 'raiseHand', 'giveFloor', 'allowShare']);
/** Sessions are planned and stored in Jerusalem time, and shown in each member's own. */
export const LIVE_TIME_ZONE = 'Asia/Jerusalem';
export const LIVE_LIMITS = { minMinutes: 15, maxMinutes: 240, openBeforeMs: 15 * 60 * 1000, chat: 1000, tokenMinutes: 10 };

export const livePath = (c: string, l: string) => `cohorts/${c}/live/${l}`;
export const attendancePath = (c: string, l: string, uid: string) => `cohorts/${c}/live/${l}/attendance/${uid}`;
export const roomName = (cohortId: string, liveId: string) => `live_${cohortId}_${liveId}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

// ── Time ────────────────────────────────────────────────────────────

/** The wall time of an instant in a time zone, YYYY-MM-DDTHH:mm. */
export function wallTime(instant: number, timeZone: string): string {
	const p = Object.fromEntries(
		new Intl.DateTimeFormat('en-CA', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
			.formatToParts(new Date(instant))
			.map((x) => [x.type, x.value])
	);
	return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** A wall time in a time zone, as an ISO instant. Refuses a time the clock skips. */
export function zonedToUtc(local: string, timeZone: string): string {
	const m = LOCAL.exec(local);
	if (!m) throw new Refused('refused.badDate');
	const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
	// Try the offsets on both sides of the moment; the one that reads back the same wall time is right.
	for (const probe of [asUtc - 12 * 3600_000, asUtc + 12 * 3600_000]) {
		const offset = Date.parse(`${wallTime(probe, timeZone)}:00Z`) - Math.floor(probe / 60_000) * 60_000;
		const instant = asUtc - offset;
		if (wallTime(instant, timeZone) === local) return new Date(instant).toISOString();
	}
	throw new Refused('refused.noSuchTime');
}

/** Whether a member sits in this running of a workshop. */
export const sitsIn = (cohort: Pick<Cohort, 'crews'>, member: Pick<Member, 'seats' | 'active'> | null | undefined, workshopId: string) =>
	!!member?.active && cohort.crews.some((c) => c.workshopId === workshopId && !!member.seats?.includes(c.id));

// ── Room tokens ─────────────────────────────────────────────────────

export type Source = 'camera' | 'microphone' | 'screen_share' | 'screen_share_audio';
export interface Grant {
	room: string;
	identity: string;
	/** None: a listener, who publishes nothing. */
	sources: Source[];
	admin: boolean;
}

/**
 * Whether `actor` may enter the live session's room now, and what they may publish.
 * Members from 15 minutes before the start until it ends, and only while the lesson is open to them;
 * guides at any time before it ends. Checked again by the webhook each time someone joins.
 */
export function liveGrant(at: { cohort: Cohort; member: Member | null; live: LiveSession; lesson: Pick<Lesson, 'id' | 'week'> | null }, actor: Actor, now: string): Grant {
	const { cohort, member, live, lesson } = at;
	const guide = isGuide(member, actor);
	if (!guide && !member?.active) throw new Refused('refused.notInCohort');
	if (live.state === 'ended') throw new Refused('refused.liveEnded');
	// A workshop's evening is for whoever sits in it; its crew's id is on their own list.
	const outside = !guide && !!live.workshopId && !sitsIn(cohort, member, live.workshopId);
	// Unless the guide opened it: then others of the cohort come in to listen, and nothing more.
	if (outside && !(live.open && live.state === 'live')) throw new Refused('refused.notSeated');
	if (outside) return { room: roomName(cohort.id, live.id), identity: actor.uid, sources: [], admin: false };
	if (!guide && !live.workshopId && (!lesson || !isLessonOpen(cohort, live.courseId, lesson, now))) throw new Refused('refused.lessonClosed');
	if (!guide && live.state === 'planned' && Date.parse(now) < Date.parse(live.startsAt) - LIVE_LIMITS.openBeforeMs) throw new Refused('refused.liveNotOpen');
	const share = guide || live.sharers.includes(actor.uid);
	return {
		room: roomName(cohort.id, live.id),
		identity: actor.uid,
		sources: share ? ['camera', 'microphone', 'screen_share', 'screen_share_audio'] : ['camera', 'microphone'],
		admin: guide
	};
}

// ── Attendance, from LiveKit's webhooks ────────────────────────────

export function attend(a: Attendance, what: 'joined' | 'left', at: string): Attendance {
	if (what === 'joined') return a.joinedAt ? a : { ...a, joinedAt: at };
	if (!a.joinedAt) return a;
	const { joinedAt, ...rest } = a;
	const seconds = Math.max(0, Math.round((Date.parse(at) - Date.parse(joinedAt)) / 1000));
	return { ...rest, liveSeconds: a.liveSeconds + seconds };
}

// ── Chat ────────────────────────────────────────────────────────────

/** The words of a chat message. Chat is written by the server, not as a command. */
export function chatBody(body: string): string {
	const t = body.trim();
	if (!t) throw new Refused('refused.emptyText');
	if (t.length > LIVE_LIMITS.chat) throw new Refused('refused.tooLong', { max: LIVE_LIMITS.chat });
	return t;
}

// ── Commands ────────────────────────────────────────────────────────

export function liveNeeds(cmd: LiveCommand, actor: Actor): string[] {
	const base = [`cohorts/${cmd.cohortId}`, memberPath(cmd.cohortId, actor.uid)];
	switch (cmd.type) {
		case 'planLive':
			return [...base, ...lessonDocPaths(cmd.courseId, cmd.lessonId), ...(cmd.liveId ? [livePath(cmd.cohortId, cmd.liveId)] : [])];
		case 'setNow':
			return [...base, livePath(cmd.cohortId, cmd.liveId), ...lessonDocPaths(cmd.courseId, cmd.lessonId)];
		default:
			return [...base, livePath(cmd.cohortId, cmd.liveId)];
	}
}

export function applyLive(state: Docs, actor: Actor, cmd: LiveCommand, now: string, newId: () => string): Result {
	const me = (state[memberPath(cmd.cohortId, actor.uid)] as Member | null | undefined) ?? null;
	const cohort = state[`cohorts/${cmd.cohortId}`] as Cohort | null | undefined;
	if (!cohort) throw new Refused('refused.noCohort');
	const guide = () => {
		if (!isGuide(me, actor)) throw new Refused('refused.notGuide');
	};
	if (cmd.type === 'planLive') {
		guide();
		return planLive(state, actor, cohort, cmd, newId);
	}
	const path = livePath(cmd.cohortId, cmd.liveId);
	const live = state[path] as LiveSession | null | undefined;
	if (!live) throw new Refused('refused.noLive');
	const write = (next: LiveSession | null): Result => ({ docs: { [path]: next }, events: [] });
	const started = () => {
		if (live.state !== 'live' || !live.startedAt) throw new Refused('refused.liveNotStarted');
	};

	switch (cmd.type) {
		case 'cancelLive':
			guide();
			if (live.state !== 'planned') throw new Refused('refused.liveStarted');
			return write(null);
		case 'goLive':
			guide();
			if (live.state === 'ended') throw new Refused('refused.liveEnded');
			if (live.state === 'live') return { docs: {}, events: [] };
			return write({ ...live, state: 'live', startedAt: now });
		case 'endLive':
			guide();
			if (live.state === 'ended') return { docs: {}, events: [] };
		{
			const recording = endRecording(live.recording);
			return write({ ...live, state: 'ended', endedAt: now, hands: [], floor: undefined, sharers: [], ...(recording ? { recording } : {}) });
		}
		case 'setNow': {
			guide();
			started();
			const lesson = lessonIn(state, cmd.courseId, cmd.lessonId);
			if (cmd.courseId !== live.courseId || cmd.lessonId !== live.lessonId || !lesson?.blocks.some((b) => b.id === cmd.blockId && b.kind !== 'guide')) throw new Refused('refused.noBlock');
			const at = Math.max(0, Math.round((Date.parse(now) - Date.parse(live.startedAt!)) / 1000));
			return write({ ...live, liveBlockId: cmd.blockId, marks: [...live.marks, { blockId: cmd.blockId, at }] });
		}
		case 'raiseHand': {
			if (!isGuide(me, actor) && (!me?.active || (live.workshopId && !sitsIn(cohort, me, live.workshopId)))) throw new Refused('refused.notInCohort');
			if (live.state === 'ended') throw new Refused('refused.liveEnded');
			const up = live.hands.some((h) => h.userId === actor.uid);
			if (up === cmd.raised) return { docs: {}, events: [] };
			const hands = cmd.raised ? [...live.hands, { userId: actor.uid, at: now }] : live.hands.filter((h) => h.userId !== actor.uid);
			return write({ ...live, hands });
		}
		case 'giveFloor': {
			guide();
			const floor = cmd.userId ?? undefined;
			// Who asked aloud, and when: the replay's jump list.
			const floors = cmd.userId && live.state === 'live' && live.startedAt ? [...(live.floors ?? []), { userId: cmd.userId, at: Math.max(0, Math.round((Date.parse(now) - Date.parse(live.startedAt)) / 1000)) }] : live.floors;
			return write({ ...live, floor, hands: live.hands.filter((h) => h.userId !== cmd.userId), ...(floors ? { floors } : {}) });
		}
		case 'allowShare': {
			guide();
			// Whoever only listens to a workshop's evening is never given a microphone.
			if (live.workshopId && !cohort.crews.some((c) => c.workshopId === live.workshopId && c.memberIds.includes(cmd.userId))) throw new Refused('refused.notSeated');
			const others = live.sharers.filter((u) => u !== cmd.userId);
			return write({ ...live, sharers: cmd.allowed ? [...others, cmd.userId] : others });
		}
	}
}

function planLive(state: Docs, actor: Actor, cohort: Cohort, cmd: Of<'planLive'>, newId: () => string): Result {
	const lesson = lessonIn(state, cmd.courseId, cmd.lessonId);
	if (!lesson || !cohort.courseIds.includes(cmd.courseId)) throw new Refused('refused.noLesson');
	if (!Number.isInteger(cmd.minutes) || cmd.minutes < LIVE_LIMITS.minMinutes || cmd.minutes > LIVE_LIMITS.maxMinutes) {
		throw new Refused('refused.badMinutes', { min: LIVE_LIMITS.minMinutes, max: LIVE_LIMITS.maxMinutes });
	}
	const startsAt = zonedToUtc(cmd.startsLocal, LIVE_TIME_ZONE);
	const old = cmd.liveId ? (state[livePath(cmd.cohortId, cmd.liveId)] as LiveSession | null | undefined) : null;
	if (cmd.liveId && !old) throw new Refused('refused.noLive');
	if (old && old.state !== 'planned') throw new Refused('refused.liveStarted');
	const id = old?.id ?? newId();
	const live: LiveSession = {
		...(old ?? { marks: [], hands: [], sharers: [], state: 'planned' as const, guideId: actor.uid }),
		id,
		courseId: cmd.courseId,
		lessonId: cmd.lessonId,
		startsLocal: cmd.startsLocal,
		timeZone: LIVE_TIME_ZONE,
		startsAt,
		minutes: cmd.minutes
	};
	return { docs: { [livePath(cmd.cohortId, id)]: live }, events: [] };
}

// ── Untrusted input ─────────────────────────────────────────────────

export function parseLive(c: Record<string, unknown>, bad: () => never): LiveCommand | null {
	if (!LIVE_TYPES.has(c.type as string)) return null;
	const str = (v: unknown, max: number): string => (typeof v === 'string' && v.length <= max ? v : bad());
	const id = (v: unknown) => {
		const s = str(v, 128);
		return ID.test(s) ? s : bad();
	};
	const slug = (v: unknown) => {
		const s = str(v, 80);
		return SLUG.test(s) ? s : bad();
	};
	const bool = (v: unknown) => (typeof v === 'boolean' ? v : bad());
	const cohortId = id(c.cohortId);
	switch (c.type) {
		case 'planLive':
			return {
				type: 'planLive',
				cohortId,
				courseId: slug(c.courseId),
				lessonId: slug(c.lessonId),
				startsLocal: LOCAL.test(str(c.startsLocal, 16)) ? (c.startsLocal as string) : bad(),
				minutes: typeof c.minutes === 'number' ? c.minutes : bad(),
				...(c.liveId === undefined ? {} : { liveId: id(c.liveId) })
			};
		case 'cancelLive':
		case 'goLive':
		case 'endLive':
			return { type: c.type, cohortId, liveId: id(c.liveId) };
		case 'setNow':
			return { type: 'setNow', cohortId, liveId: id(c.liveId), courseId: slug(c.courseId), lessonId: slug(c.lessonId), blockId: slug(c.blockId) };
		case 'raiseHand':
			return { type: 'raiseHand', cohortId, liveId: id(c.liveId), raised: bool(c.raised) };
		case 'giveFloor':
			return { type: 'giveFloor', cohortId, liveId: id(c.liveId), userId: c.userId === null ? null : id(c.userId) };
		case 'allowShare':
			return { type: 'allowShare', cohortId, liveId: id(c.liveId), userId: id(c.userId), allowed: bool(c.allowed) };
	}
	return null;
}
