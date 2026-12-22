// The workshop (phase 21, atlas/PATH.md 5 and 6.4 to 6.6): seats, a different piece in each, the
// evening's running order, a draft on the table, notes, and who explains. Pure: time and ids come in.

import { Refused } from './types.ts';
import type { Block, Card, Cohort, Course, CourseWorkshop, Crew, Lesson, LiveSession, Member, Notice, PathChoice, PlanStep, Reading, Workshop } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { cardPath, shipTitle } from './board.ts';
import { LIVE_LIMITS, LIVE_TIME_ZONE, livePath, zonedToUtc } from './live.ts';
import { isGuide, lessonDocPaths, lessonIn } from './page.ts';
import { pathPath, triesOf, workshopsOf } from './path.ts';

export const workshopPath = (c: string, id: string) => `cohorts/${c}/workshops/${id}`;
export const WORKSHOP = { seats: 6, maxSeats: 12, line: 280, note: 300, notes: 60, steps: 10, table: 60, minutes: 60 };
export const NOTE_KINDS = ['works', 'question', 'idea'] as const;

/** A ready evening: an hour in five steps (prompts/21, step 8). The words are the screen's. */
export const READY_PLAN: PlanStep[] = [
	{ title: 'פתיחה', minutes: 5, kind: 'open' },
	{ title: 'בזוגות', minutes: 8, kind: 'pairs' },
	{ title: 'על השולחן', minutes: 30, kind: 'table' },
	{ title: 'מי שנבחר מסביר', minutes: 10, kind: 'explain' },
	{ title: 'מה לוקחים הלאה', minutes: 7, kind: 'close' }
];

export type WorkshopCommand =
	/** Its seats, its crew, and two evenings at once. */
	| { type: 'openWorkshop'; cohortId: string; key: string; seats: number; evenings: string[]; minutes: number }
	| { type: 'takeSeat'; cohortId: string; workshopId: string; key: string }
	/** `line`: one line to the team, by choice. */
	| { type: 'leaveSeat'; cohortId: string; workshopId: string; line?: string }
	| { type: 'seatMember'; cohortId: string; workshopId: string; userId: string; seated: boolean }
	/** One press: every piece not yet held goes to whoever holds the fewest. */
	| { type: 'dealParts'; cohortId: string; workshopId: string; key: string }
	| { type: 'givePart'; cohortId: string; workshopId: string; key: string; partId: string; userId: string | null }
	| { type: 'markPart'; cohortId: string; workshopId: string; partId: string; pick: number | null; text: string }
	| { type: 'tellPart'; cohortId: string; workshopId: string; partId: string }
	| { type: 'startWork'; cohortId: string; workshopId: string; key: string }
	| { type: 'closeWorkshop'; cohortId: string; workshopId: string }
	| { type: 'setPlan'; cohortId: string; liveId: string; plan: PlanStep[] }
	| { type: 'movePlan'; cohortId: string; liveId: string; to: number }
	| { type: 'putOnTable'; cohortId: string; liveId: string; cardKey: string | null; minutes: number }
	/** Everyone sees the same place in the draft: by the guide, or by whoever wrote it. */
	| { type: 'pointTable'; cohortId: string; liveId: string; cardKey: string; pick: number | null }
	/** The lesson page, opened for everyone at a paragraph; null closes it. The place is kept for the recording. */
	| { type: 'openPage'; cohortId: string; liveId: string; key: string; at: { lessonId: string; blockId: string } | null }
	| { type: 'showDraft'; cohortId: string; key: string; on: boolean }
	| { type: 'addNote'; cohortId: string; key: string; kind: (typeof NOTE_KINDS)[number]; text: string }
	/** `among`: who is in the room, as the guide's page sees it. */
	| { type: 'pickSpeaker'; cohortId: string; liveId: string; workshopId: string; among: string[] }
	| { type: 'passSpeaker'; cohortId: string; liveId: string };

export const WORKSHOP_TYPES = new Set<string>(['openWorkshop', 'takeSeat', 'leaveSeat', 'seatMember', 'dealParts', 'givePart', 'markPart', 'tellPart', 'startWork', 'closeWorkshop', 'setPlan', 'movePlan', 'putOnTable', 'pointTable', 'openPage', 'showDraft', 'addNote', 'pickSpeaker', 'passSpeaker']);

const cohortPath = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const readingPath = (c: string, uid: string) => `cohorts/${c}/reading/${uid}`;

/** The workshop in the course's outline. */
export const defOf = (course: Course | null | undefined, key: string): CourseWorkshop | null => (course && workshopsOf(course).find((w) => `${course.id}/${w.id}` === key)) || null;
/** Its lessons that are written, in order. */
export const lessonIdsOf = (course: Course, w: CourseWorkshop) => w.lessons.flatMap((n) => course.lessons.find((l) => l.n === n)?.id ?? []);

/** The pieces of a workshop: from whichever of its lessons holds them. */
export const partsOf = (lessons: (Lesson | null)[]): { id: string; title: string; md: string }[] =>
	lessons.flatMap((l) => (l?.blocks ?? []).filter((b) => b.kind === 'part').map((b) => ({ id: b.id, title: b.ref ?? '', md: b.md })));

/** What of a lesson stands on the page everyone has open: its words, without the guide's notes and the pieces. */
export const onPage = (b: Pick<Block, 'kind'>) => b.kind !== 'guide' && b.kind !== 'part';
/** Where an evening's recording is told by: a workshop may hold several lessons, and their paragraphs share names. */
export const pageMark = (lessonId: string, blockId: string) => `${lessonId}.${blockId}`;

/** Whether a piece may be read by this person: its holder and guides always, everyone seated once it is told. */
export const mayRead = (w: Pick<Workshop, 'parts' | 'told' | 'memberIds'>, partId: string, uid: string, guide: boolean) =>
	guide || w.parts?.[partId] === uid || (!!w.told?.[partId] && w.memberIds.includes(uid));

/** Tries still missing before a seat opens. The sentence or the finished lesson counts. */
export function missingTries(course: Course, w: CourseWorkshop, lessons: Lesson[], reading: Pick<Reading, 'done' | 'tries'> | null | undefined) {
	const all = lessons.flatMap((l) => triesOf(l));
	const need = Math.min(w.opensAfter ?? all.filter((t) => t.lessonKey === all[0]?.lessonKey).length, all.length);
	const done = all.filter((t) => reading?.tries?.[t.key] || reading?.done[t.lessonKey]);
	return all.filter((t) => !done.includes(t)).slice(0, Math.max(0, need - done.length));
}

export function workshopNeeds(cmd: WorkshopCommand, actor: Actor, read?: Docs): string[] {
	const c = cmd.cohortId;
	const base = [cohortPath(c), memberPath(c, actor.uid)];
	const course = (key: string) => `courses/${key.split('/')[0]}`;
	switch (cmd.type) {
		case 'openWorkshop':
			return [...base, course(cmd.key)];
		case 'takeSeat':
			return [...base, workshopPath(c, cmd.workshopId), course(cmd.key), readingPath(c, actor.uid), pathPath(c, actor.uid), ...lessonsIn(cmd.key, read)];
		case 'dealParts':
		case 'givePart':
		case 'startWork':
			return [...base, workshopPath(c, cmd.workshopId), course(cmd.key), ...lessonsIn(cmd.key, read)];
		case 'leaveSeat':
			return [...base, workshopPath(c, cmd.workshopId), pathPath(c, actor.uid), ...workOf(read, c, cmd.workshopId, actor.uid)];
		case 'seatMember':
			return [...base, workshopPath(c, cmd.workshopId), memberPath(c, cmd.userId), pathPath(c, cmd.userId), ...workOf(read, c, cmd.workshopId, cmd.userId)];
		case 'markPart':
		case 'tellPart':
			return [...base, workshopPath(c, cmd.workshopId)];
		case 'closeWorkshop':
			return [...base, workshopPath(c, cmd.workshopId)];
		case 'setPlan':
		case 'movePlan':
		case 'passSpeaker':
			return [...base, livePath(c, cmd.liveId)];
		case 'openPage': {
			// The workshop is named by its evening: read first, so nobody opens another workshop's page.
			const live = read?.[livePath(c, cmd.liveId)] as LiveSession | null | undefined;
			return [...base, livePath(c, cmd.liveId), course(cmd.key), ...(live?.workshopId ? [workshopPath(c, live.workshopId)] : []), ...(cmd.at ? lessonDocPaths(cmd.key.split('/')[0], cmd.at.lessonId) : [])];
		}
		case 'pointTable':
			return [...base, livePath(c, cmd.liveId), cardPath(c, cmd.cardKey)];
		case 'putOnTable':
			return [...base, livePath(c, cmd.liveId), ...(cmd.cardKey ? [cardPath(c, cmd.cardKey)] : [])];
		case 'pickSpeaker':
			return [...base, livePath(c, cmd.liveId), workshopPath(c, cmd.workshopId)];
		case 'showDraft':
		case 'addNote':
			return [...base, cardPath(c, cmd.key)];
	}
}
/** The second read: which lessons a workshop has is written in its course, which is read first. */
function lessonsIn(key: string, read?: Docs): string[] {
	const [courseId] = key.split('/');
	const course = read?.[`courses/${courseId}`] as Course | null | undefined;
	const w = defOf(course, key);
	return course && w ? lessonIdsOf(course, w).flatMap((id) => lessonDocPaths(courseId, id)) : [];
}
/** The card someone works on in a workshop: written on the workshop, which is read first. */
function workOf(read: Docs | undefined, c: string, workshopId: string, uid: string): string[] {
	const w = read?.[workshopPath(c, workshopId)] as Workshop | null | undefined;
	const key = w?.works?.[uid];
	return key ? [cardPath(c, key)] : [];
}

export function applyWorkshop(state: Docs, actor: Actor, cmd: WorkshopCommand, now: string, newId: () => string): Result {
	const c = cmd.cohortId;
	const cohort = state[cohortPath(c)] as Cohort | null;
	if (!cohort) throw new Refused('refused.noCohort');
	const me = (state[memberPath(c, actor.uid)] as Member | null) ?? null;
	const guide = isGuide(me, actor);
	if (!guide && !me?.active) throw new Refused('refused.notInCohort');
	const mustGuide = () => {
		if (!guide) throw new Refused('refused.notGuide');
	};
	const nothing: Result = { docs: {}, events: [] };
	const words = (s: string, max: number) => {
		const t = s.trim();
		if (t.length > max) throw new Refused('refused.tooLong', { max });
		return t;
	};
	const courseOf = (key: string) => {
		const course = state[`courses/${key.split('/')[0]}`] as Course | null;
		const def = defOf(course, key);
		if (!course || !def || !cohort.courseIds.includes(course.id)) throw new Refused('refused.notFound');
		return { course, def };
	};

	if (cmd.type === 'openWorkshop') {
		mustGuide();
		const { course, def } = courseOf(cmd.key);
		const lessonIds = lessonIdsOf(course, def);
		if (!lessonIds.length) throw new Refused('refused.workshopUnwritten');
		if (!Number.isInteger(cmd.seats) || cmd.seats < 2 || cmd.seats > WORKSHOP.maxSeats) throw new Refused('refused.badSeats', { max: WORKSHOP.maxSeats });
		if (!cmd.evenings.length) throw new Refused('refused.badDate');
		if (cmd.minutes < LIVE_LIMITS.minMinutes || cmd.minutes > LIVE_LIMITS.maxMinutes) throw new Refused('refused.badMinutes', { min: LIVE_LIMITS.minMinutes, max: LIVE_LIMITS.maxMinutes });
		const id = newId();
		const crewId = `w-${id}`;
		const docs: Result['docs'] = {};
		const evenings = [...new Set(cmd.evenings)].sort().map((startsLocal, i): LiveSession => ({
			id: newId(), courseId: course.id, lessonId: lessonIds[Math.min(i, lessonIds.length - 1)], guideId: actor.uid, startsLocal, timeZone: LIVE_TIME_ZONE,
			startsAt: zonedToUtc(startsLocal, LIVE_TIME_ZONE), minutes: cmd.minutes, state: 'planned', marks: [], hands: [], sharers: [], workshopId: id, plan: READY_PLAN, planAt: 0
		}));
		for (const e of evenings) docs[livePath(c, e.id)] = e;
		const w: Workshop = { id, key: cmd.key, guideId: actor.uid, crewId, seats: cmd.seats, memberIds: [], evenings: evenings.map((e) => e.id), state: 'open', createdAt: now };
		docs[workshopPath(c, id)] = w;
		docs[cohortPath(c)] = { ...cohort, crews: [...cohort.crews, { id: crewId, name: def.title, memberIds: [], workshopId: id }] };
		return { docs, events: [] };
	}

	// ── An evening ──
	if (cmd.type === 'setPlan' || cmd.type === 'movePlan' || cmd.type === 'putOnTable' || cmd.type === 'pointTable' || cmd.type === 'openPage' || cmd.type === 'pickSpeaker' || cmd.type === 'passSpeaker') {
		const path = livePath(c, cmd.liveId);
		const live = state[path] as LiveSession | null;
		if (!live?.workshopId) throw new Refused('refused.noLive');
		if (live.state === 'ended') throw new Refused('refused.liveEnded');
		const write = (next: LiveSession): Result => ({ docs: { [path]: next }, events: [] });
		if (cmd.type === 'passSpeaker') {
			if (live.speaker !== actor.uid) throw new Refused('refused.notYourTurn');
			if (live.passed?.includes(actor.uid)) throw new Refused('refused.passedOnce');
			const { speaker: _, ...rest } = live;
			return write({ ...rest, passed: [...(live.passed ?? []), actor.uid] });
		}
		if (cmd.type === 'pointTable') {
			const card = state[cardPath(c, cmd.cardKey)] as Card | null;
			if (live.onTable?.cardKey !== cmd.cardKey || !card) throw new Refused('refused.notFound');
			if (!guide && card.ownerId !== actor.uid) throw new Refused('refused.notYourTurn');
			const { pick: _, ...onTable } = live.onTable;
			return write({ ...live, onTable: { ...onTable, ...(cmd.pick === null ? {} : { pick: cmd.pick }) } });
		}
		mustGuide();
		switch (cmd.type) {
			case 'setPlan': {
				if (!cmd.plan.length || cmd.plan.length > WORKSHOP.steps) throw new Refused('refused.badInput');
				const plan = cmd.plan.map((p) => ({ ...p, title: words(p.title, 80) || '…' }));
				return write({ ...live, plan, planAt: Math.min(live.planAt ?? 0, plan.length - 1) });
			}
			case 'openPage': {
				const { page: _, ...rest } = live;
				if (!cmd.at) return write(rest);
				if (live.state !== 'live' || !live.startedAt) throw new Refused('refused.liveNotStarted');
				const { lessonId, blockId } = cmd.at;
				const course = state[`courses/${cmd.key.split('/')[0]}`] as Course | null;
				const def = defOf(course, cmd.key);
				const w = state[workshopPath(c, live.workshopId!)] as Workshop | null;
				if (!course || !def || w?.key !== cmd.key || !lessonIdsOf(course, def).includes(lessonId)) throw new Refused('refused.noBlock');
				// A piece is one person's: it is told, never put before everyone here.
				if (!lessonIn(state, course.id, lessonId)?.blocks.some((b) => b.id === blockId && onPage(b))) throw new Refused('refused.noBlock');
				const at = Math.max(0, Math.round((Date.parse(now) - Date.parse(live.startedAt)) / 1000));
				return write({ ...rest, page: { lessonId, blockId }, marks: [...live.marks, { blockId: pageMark(lessonId, blockId), at }] });
			}
			case 'movePlan':
				if (!live.plan?.[cmd.to]) throw new Refused('refused.badInput');
				return write({ ...live, planAt: cmd.to, planSince: now });
			case 'putOnTable': {
				const { onTable: _, ...rest } = live;
				if (!cmd.cardKey) return write(rest);
				const card = state[cardPath(c, cmd.cardKey)] as Card | null;
				const crew = cohort.crews.find((x) => x.workshopId === live.workshopId);
				if (!card || card.crewId !== crew?.id) throw new Refused('refused.notFound');
				if (!card.piece?.handedIn && !card.piece?.shown && !card.pr) throw new Refused('refused.draftNotShown');
				return write({ ...rest, onTable: { cardKey: card.key, until: new Date(Date.parse(now) + cmd.minutes * 60_000).toISOString() } });
			}
			case 'pickSpeaker': {
				const w = state[workshopPath(c, cmd.workshopId)] as Workshop | null;
				if (!w || w.id !== live.workshopId) throw new Refused('refused.notFound');
				// Someone in the room who has not explained tonight, and has not passed.
				const can = w.memberIds.filter((u) => cmd.among.includes(u) && u !== live.speaker && !live.spoke?.includes(u) && !live.passed?.includes(u));
				const from = can.length ? can : w.memberIds.filter((u) => cmd.among.includes(u) && u !== live.speaker);
				if (!from.length) throw new Refused('refused.nobodyToPick');
				const speaker = from[[...newId()].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % from.length];
				return write({ ...live, speaker, spoke: [...new Set([...(live.spoke ?? []), ...(live.speaker ? [live.speaker] : [])])] });
			}
		}
	}

	// ── A draft ──
	if (cmd.type === 'showDraft' || cmd.type === 'addNote') {
		const path = cardPath(c, cmd.key);
		const card = state[path] as Card | null;
		const crew = card && cohort.crews.find((x) => x.id === card.crewId);
		if (!card || !crew?.workshopId || (!guide && !crew.memberIds.includes(actor.uid))) throw new Refused('refused.notFound');
		if (cmd.type === 'showDraft') {
			if (card.ownerId !== actor.uid) throw new Refused('refused.notYourCard');
			if (!card.piece?.md) throw new Refused('refused.pieceEmpty');
			const { shown: _, ...piece } = card.piece;
			return { docs: { [path]: { ...card, piece: cmd.on ? { ...piece, shown: true } : piece } }, events: [] };
		}
		if (card.ownerId === actor.uid) throw new Refused('refused.noteOwn');
		if (!card.piece?.handedIn && !card.piece?.shown && !card.pr) throw new Refused('refused.draftNotShown');
		const text = words(cmd.text, WORKSHOP.note);
		if (!text) throw new Refused('refused.emptyText');
		if ((card.notes?.length ?? 0) >= WORKSHOP.notes) throw new Refused('refused.tooManyNotes');
		return { docs: { [path]: { ...card, notes: [...(card.notes ?? []), { id: newId(), by: actor.uid, kind: cmd.kind, text, at: now }] } }, events: [] };
	}

	// ── A workshop ──
	const path = workshopPath(c, cmd.workshopId);
	const w = state[path] as Workshop | null;
	if (!w) throw new Refused('refused.notFound');
	const seated = w.memberIds.includes(actor.uid);
	if (w.state === 'done' && cmd.type !== 'leaveSeat') throw new Refused('refused.workshopDone');
	const crews = (change: (x: Crew) => Crew) => ({ ...cohort, crews: cohort.crews.map((x) => (x.id === w.crewId ? change(x) : x)) });
	const write = (next: Workshop): Result => ({ docs: { [path]: next }, events: [] });

	/** In or out of a seat: the workshop, its crew, the member's own list, and their path. */
	const sit = (uid: string, member: Member): Result => {
		if (w.memberIds.includes(uid)) return nothing;
		if (w.memberIds.length >= w.seats) throw new Refused('refused.workshopFull');
		const docs: Result['docs'] = {
			[path]: { ...w, memberIds: [...w.memberIds, uid] },
			[cohortPath(c)]: crews((x) => ({ ...x, memberIds: [...x.memberIds, uid] })),
			[memberPath(c, uid)]: { ...member, seats: [...new Set([...(member.seats ?? []), w.crewId])] }
		};
		// Back in after leaving: it stands ahead on the path again.
		const choice = state[pathPath(c, uid)] as PathChoice | null;
		if (choice?.left?.[w.key]) {
			const { [w.key]: _, ...left } = choice.left;
			docs[pathPath(c, uid)] = { ...choice, left, ...(choice.order.length ? { order: [...new Set([...choice.order, w.key])] } : {}), changedAt: now } satisfies PathChoice;
		}
		return { docs, events: [] };
	};
	const getUp = (uid: string, member: Member | null): Result => {
		if (!w.memberIds.includes(uid)) return nothing;
		// What was told stays told; a piece not told yet waits for someone else.
		const parts = Object.fromEntries(Object.entries(w.parts ?? {}).filter(([p, u]) => u !== uid || w.told?.[p]));
		const marks = Object.fromEntries(Object.entries(w.marks ?? {}).filter(([p]) => w.parts?.[p] !== uid || w.told?.[p]));
		const { [uid]: work, ...works } = w.works ?? {};
		const next: Workshop = { ...w, memberIds: w.memberIds.filter((u) => u !== uid), parts, marks, works };
		const docs: Result['docs'] = { [path]: next };
		const card = work ? (state[cardPath(c, work)] as Card | null) : null;
		docs[cohortPath(c)] = crews((x) => {
			const { [uid]: _, ...building } = x.building ?? {};
			return { ...x, memberIds: x.memberIds.filter((u) => u !== uid), building };
		});
		// An untouched card goes. One with work in it stays theirs, out of Building.
		if (card?.ownerId === uid && (card.stage === 'next' || card.stage === 'building')) docs[cardPath(c, card.key)] = card.piece?.md || card.pr ? { ...card, stage: 'next', movedAt: now } : null;
		if (member) docs[memberPath(c, uid)] = { ...member, seats: (member.seats ?? []).filter((s) => s !== w.crewId) };
		const choice = (state[pathPath(c, uid)] as PathChoice | null) ?? { userId: uid, order: [], changedAt: now };
		// A finished work closed this stop already: nothing is left behind.
		if (card?.stage !== 'shipped') docs[pathPath(c, uid)] = { ...choice, order: choice.order.filter((k) => k !== w.key), left: { ...choice.left, [w.key]: now }, changedAt: now } satisfies PathChoice;
		return { docs, events: [] };
	};
	const lessons = (key: string) => {
		if (key !== w.key) throw new Refused('refused.notFound');
		const { course, def } = courseOf(key);
		return { course, def, lessons: lessonIdsOf(course, def).flatMap((id) => lessonIn(state, course.id, id) ?? []) };
	};

	switch (cmd.type) {
		case 'takeSeat': {
			if (guide && me?.role !== 'member') throw new Refused('refused.guideSeat');
			const at = lessons(cmd.key);
			if (missingTries(at.course, at.def, at.lessons, state[readingPath(c, actor.uid)] as Reading | null).length) throw new Refused('refused.workshopClosed');
			return sit(actor.uid, me!);
		}
		case 'leaveSeat': {
			const out = getUp(actor.uid, me);
			const line = words(cmd.line ?? '', WORKSHOP.line);
			// One line to each of the team, as a notice: their talk may not be open.
			if (line && out !== nothing) {
				for (const u of w.memberIds.filter((x) => x !== actor.uid)) {
					const id = newId();
					out.docs[`users/${u}/notices/${id}`] = { id, kind: 'waits', cohortId: c, text: 'notice.leftWorkshop', vars: { name: me?.name ?? '', line }, href: `/workshop/${w.key}?c=${c}`, at: now, by: actor.uid } satisfies Notice;
				}
			}
			return out;
		}
		case 'seatMember': {
			mustGuide();
			const them = state[memberPath(c, cmd.userId)] as Member | null;
			if (cmd.seated && (!them?.active || them.role !== 'member')) throw new Refused('refused.noMember');
			return cmd.seated ? sit(cmd.userId, them!) : getUp(cmd.userId, them);
		}
		case 'dealParts': {
			mustGuide();
			const parts = partsOf(lessons(cmd.key).lessons);
			if (!parts.length) throw new Refused('refused.noParts');
			if (!w.memberIds.length) throw new Refused('refused.nobodySits');
			const held: Record<string, string> = Object.fromEntries(Object.entries(w.parts ?? {}).filter(([p, u]) => parts.some((x) => x.id === p) && (w.told?.[p] || w.memberIds.includes(u))));
			const count = (u: string) => Object.values(held).filter((x) => x === u).length;
			for (const p of parts) if (!held[p.id]) held[p.id] = [...w.memberIds].sort((a, b) => count(a) - count(b) || w.memberIds.indexOf(a) - w.memberIds.indexOf(b))[0];
			return write({ ...w, parts: held, state: 'running' });
		}
		case 'givePart': {
			mustGuide();
			if (!partsOf(lessons(cmd.key).lessons).some((p) => p.id === cmd.partId)) throw new Refused('refused.notFound');
			if (w.told?.[cmd.partId]) throw new Refused('refused.partTold');
			if (cmd.userId && !w.memberIds.includes(cmd.userId)) throw new Refused('refused.notSeated');
			const { [cmd.partId]: _, ...parts } = w.parts ?? {};
			// What one marked on it is theirs, and does not pass to the next holder.
			const { [cmd.partId]: _m, ...marks } = w.marks ?? {};
			return write({ ...w, parts: cmd.userId ? { ...parts, [cmd.partId]: cmd.userId } : parts, marks: w.parts?.[cmd.partId] === cmd.userId ? w.marks : marks });
		}
		case 'markPart': {
			if (w.parts?.[cmd.partId] !== actor.uid) throw new Refused('refused.notYourPart');
			return write({ ...w, marks: { ...w.marks, [cmd.partId]: { ...(cmd.pick === null ? {} : { pick: cmd.pick }), text: words(cmd.text, WORKSHOP.line), at: now } } });
		}
		case 'tellPart': {
			mustGuide();
			if (!w.parts?.[cmd.partId]) throw new Refused('refused.partHeld');
			if (w.told?.[cmd.partId]) return nothing;
			return write({ ...w, told: { ...w.told, [cmd.partId]: now } });
		}
		case 'startWork': {
			if (!seated) throw new Refused('refused.notSeated');
			if (w.works?.[actor.uid]) return nothing;
			const at = lessons(cmd.key);
			const last = at.lessons.at(-1)!;
			const key = `${cohort.cardPrefix}-${cohort.nextCardNumber}`;
			const card: Card = { key, crewId: w.crewId, title: shipTitle(at.def.makes) || at.def.title, why: at.def.title, stage: 'building', ownerId: actor.uid, lessonId: `${at.course.id}/${last.id}`, createdAt: now, movedAt: now };
			return {
				docs: {
					[cardPath(c, key)]: card,
					[path]: { ...w, works: { ...w.works, [actor.uid]: key } },
					[cohortPath(c)]: { ...crews((x) => ({ ...x, building: { ...x.building, [actor.uid]: key } })), nextCardNumber: cohort.nextCardNumber + 1 }
				},
				events: []
			};
		}
		case 'closeWorkshop':
			mustGuide();
			return write({ ...w, state: 'done', closedAt: now });
	}
}

// ── Untrusted input ─────────────────────────────────────────────────

export function parseWorkshop(x: Record<string, unknown>, bad: () => never): WorkshopCommand | null {
	if (typeof x.type !== 'string' || !WORKSHOP_TYPES.has(x.type)) return null;
	const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(v) ? v : bad());
	const key = (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,64}\/[a-z0-9-]{1,64}$/.test(v) ? v : bad());
	const part = (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v) ? v : bad());
	const card = (v: unknown) => (typeof v === 'string' && /^[A-Z]{2,5}-\d{1,6}$/.test(v) ? v : bad());
	const whole = (v: unknown, min: number, max: number) => (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const cohortId = id(x.cohortId);
	const w = () => ({ cohortId, workshopId: id(x.workshopId) });
	const l = () => ({ cohortId, liveId: id(x.liveId) });
	switch (x.type as WorkshopCommand['type']) {
		case 'openWorkshop':
			return { type: 'openWorkshop', cohortId, key: key(x.key), seats: whole(x.seats, 1, 99), minutes: whole(x.minutes, 1, 999), evenings: Array.isArray(x.evenings) && x.evenings.length <= 12 && x.evenings.every((e) => typeof e === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(e)) ? (x.evenings as string[]) : bad() };
		case 'takeSeat':
			return { type: 'takeSeat', ...w(), key: key(x.key) };
		case 'dealParts':
			return { type: 'dealParts', ...w(), key: key(x.key) };
		case 'startWork':
			return { type: 'startWork', ...w(), key: key(x.key) };
		case 'leaveSeat':
			return { type: 'leaveSeat', ...w(), ...(x.line ? { line: str(x.line, WORKSHOP.line * 2) } : {}) };
		case 'seatMember':
			return { type: 'seatMember', ...w(), userId: id(x.userId), seated: x.seated === true };
		case 'givePart':
			return { type: 'givePart', ...w(), key: key(x.key), partId: part(x.partId), userId: x.userId ? id(x.userId) : null };
		case 'markPart':
			return { type: 'markPart', ...w(), partId: part(x.partId), pick: x.pick === null || x.pick === undefined ? null : whole(x.pick, 0, 500), text: str(x.text ?? '', WORKSHOP.line * 2) };
		case 'tellPart':
			return { type: 'tellPart', ...w(), partId: part(x.partId) };
		case 'closeWorkshop':
			return { type: 'closeWorkshop', ...w() };
		case 'setPlan':
			return {
				type: 'setPlan', ...l(),
				plan: Array.isArray(x.plan) && x.plan.length <= WORKSHOP.steps
					? (x.plan as Record<string, unknown>[]).map((p) => ({ title: str(p?.title, 160), minutes: whole(p?.minutes, 1, 120), kind: ['open', 'pairs', 'table', 'explain', 'close'].includes(p?.kind as string) ? (p.kind as PlanStep['kind']) : bad() }))
					: bad()
			};
		case 'movePlan':
			return { type: 'movePlan', ...l(), to: whole(x.to, 0, WORKSHOP.steps) };
		case 'putOnTable':
			return { type: 'putOnTable', ...l(), cardKey: x.cardKey ? card(x.cardKey) : null, minutes: whole(x.minutes ?? 8, 1, WORKSHOP.table) };
		case 'openPage': {
			const at = x.at as { lessonId?: unknown; blockId?: unknown } | null;
			return { type: 'openPage', ...l(), key: key(x.key), at: at === null ? null : at && typeof at === 'object' ? { lessonId: part(at.lessonId), blockId: part(at.blockId) } : bad() };
		}
		case 'pointTable':
			return { type: 'pointTable', ...l(), cardKey: card(x.cardKey), pick: x.pick === null || x.pick === undefined ? null : whole(x.pick, 0, 500) };
		case 'pickSpeaker':
			return { type: 'pickSpeaker', ...l(), workshopId: id(x.workshopId), among: Array.isArray(x.among) && x.among.length <= 50 ? x.among.map(id) : bad() };
		case 'passSpeaker':
			return { type: 'passSpeaker', ...l() };
		case 'showDraft':
			return { type: 'showDraft', cohortId, key: card(x.key), on: x.on === true };
		case 'addNote':
			return { type: 'addNote', cohortId, key: card(x.key), kind: NOTE_KINDS.includes(x.kind as never) ? (x.kind as (typeof NOTE_KINDS)[number]) : bad(), text: str(x.text, WORKSHOP.note * 2) };
	}
}
