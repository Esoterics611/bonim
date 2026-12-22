// Today and Pause (phase 9, atlas/POINTS_AND_SCORES.md "Pause"). Pure: time and ids come in.
//
// The pause clock: a deadline stops when a pause starts and moves by the whole time away, counted
// on the cohort's wall clock, so a week away moves a Thursday 23:59 deadline to the next Thursday
// 23:59 even across a clock change. Periods are kept as they were set (they may be backdated and
// overlap); they are merged when read. Others learn only `Member.away`.

import { Refused } from './types.ts';
import type { Card, Cohort, Crew, LiveSession, Member, MemberPrivate, Notice, NoticeKind, NoticePrefs, Pair, PausePeriod, PushDevice, Question, User } from './types.ts';
import { NOTICE_KINDS } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { wallTime, zonedToUtc } from './live.ts';
import { isGuide, localDate } from './page.ts';
import { cardPath } from './board.ts';

export const PAUSE = { backDays: 14, quietDays: 7, lightDays: 7, missed: 280, cards: 20 };
const DAY = 86_400_000;
const MIN = 60_000;

const cohortPath = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
export const privatePath = (c: string, uid: string) => `cohorts/${c}/private/${uid}`;
export const userNoticePath = (uid: string, id: string) => `users/${uid}/notices/${id}`;
export const cohortNoticePath = (c: string, id: string) => `cohorts/${c}/notices/${id}`;

// ── The pause clock ─────────────────────────────────────────────────

/** Pause periods as [start, end] instants, merged, the open one ending now, nothing after now. */
export function mergedPeriods(pauses: PausePeriod[], now: string): [number, number][] {
	const t = Date.parse(now);
	const spans = pauses
		.map((p) => [Date.parse(p.from), p.to ? Date.parse(p.to) : t] as [number, number])
		.map(([a, b]) => [a, Math.min(b, t)] as [number, number])
		.filter(([a, b]) => b > a)
		.sort((x, y) => x[0] - y[0]);
	const out: [number, number][] = [];
	for (const [a, b] of spans) {
		const last = out[out.length - 1];
		if (last && a <= last[1]) last[1] = Math.max(last[1], b);
		else out.push([a, b]);
	}
	return out;
}

export const isAway = (pauses: PausePeriod[] | undefined) => !!pauses?.some((p) => !p.to);

/** Minutes of a moment on the wall clock of a time zone, as if that were UTC. */
const wallMinutes = (instant: number, timeZone: string) => Date.parse(`${wallTime(instant, timeZone)}:00Z`) / MIN;

/** A wall-clock minute back to an instant. A minute the clock skips is moved an hour on. */
function fromWall(minutes: number, timeZone: string): number {
	const iso = new Date(minutes * MIN).toISOString().slice(0, 16);
	try {
		return Date.parse(zonedToUtc(iso, timeZone));
	} catch {
		return Date.parse(zonedToUtc(new Date((minutes + 60) * MIN).toISOString().slice(0, 16), timeZone));
	}
}

/**
 * A deadline after the pauses: each pause that starts before the deadline (as moved so far) moves
 * it by the whole time away, on the wall clock. While away, it keeps moving with now: never late.
 */
export function effectiveDue(dueAt: string, pauses: PausePeriod[], now: string, timeZone: string): string {
	let due = Date.parse(dueAt);
	const seconds = due % MIN;
	for (const [a, b] of mergedPeriods(pauses, now)) {
		if (a >= due) continue;
		due = fromWall(wallMinutes(due, timeZone) + wallMinutes(b, timeZone) - wallMinutes(a, timeZone), timeZone) + seconds;
	}
	return new Date(due).toISOString();
}

/** A card is late when its deadline, after its owner's pauses, has passed and it is not shipped. */
export function isLate(card: Pick<Card, 'dueAt' | 'stage'>, pauses: PausePeriod[], now: string, timeZone: string): boolean {
	return !!card.dueAt && card.stage !== 'shipped' && Date.parse(effectiveDue(card.dueAt, pauses, now, timeZone)) < Date.parse(now);
}

/** Back within the last week: this week's plan is smaller. */
export function cameBackLately(pauses: PausePeriod[], now: string): boolean {
	if (isAway(pauses)) return false;
	const last = Math.max(0, ...pauses.map((p) => (p.to ? Date.parse(p.to) : 0)));
	return last > 0 && Date.parse(now) - last < PAUSE.lightDays * DAY;
}

/** Days of a course week (Sunday to Saturday from the cohort's start) that were paused, whole or in part. */
export function pausedDays(pauses: PausePeriod[], weekStart: string, timeZone: string, now: string): number {
	const spans = mergedPeriods(pauses, now);
	let n = 0;
	for (let d = 0; d < 7; d++) {
		const day = new Date(Date.parse(`${weekStart}T00:00:00Z`) + d * DAY).toISOString().slice(0, 10);
		const a = Date.parse(zonedToUtc(`${day}T00:00`, timeZone));
		const b = a + DAY;
		if (spans.some(([x, y]) => x < b && y > a)) n++;
	}
	return n;
}

/** Weeks with four or more days paused do not count in taking part. */
export const weekCounts = (pauses: PausePeriod[], weekStart: string, timeZone: string, now: string) => pausedDays(pauses, weekStart, timeZone, now) < 4;

// ── The week of the course ──────────────────────────────────────────

/** Week 1 starts on the cohort's first day. Before it, 0. */
export function courseWeek(cohort: Pick<Cohort, 'startsOn' | 'timeZone'>, now: string): number {
	const days = Math.floor((Date.parse(`${localDate(now, cohort.timeZone)}T00:00:00Z`) - Date.parse(`${cohort.startsOn}T00:00:00Z`)) / DAY);
	return days < 0 ? 0 : Math.floor(days / 7) + 1;
}

// ── The next step ───────────────────────────────────────────────────

export type SessionLike = Pick<LiveSession, 'id' | 'state' | 'startsAt' | 'minutes' | 'courseId' | 'lessonId' | 'workshopId'>;
export interface LessonLike {
	key: string; // `${courseId}/${lessonId}`
	title: string;
	done: boolean;
}

export type Step =
	| { kind: 'away' }
	| { kind: 'live'; session: SessionLike }
	| { kind: 'soon'; session: SessionLike }
	| { kind: 'sentBack'; card: Card }
	| { kind: 'explain'; card: Card }
	| { kind: 'read'; card: Card }
	/** My partner explained their small work to me: listen, and say whether it is clear. */
	| { kind: 'hear'; card: Card }
	| { kind: 'page'; lesson: LessonLike }
	| { kind: 'build'; card: Card }
	| { kind: 'take'; card: Card }
	| { kind: 'rest' };

export interface StepInput {
	me: string;
	now: string;
	away: boolean;
	sessions: SessionLike[];
	/** The crew's cards. */
	cards: Card[];
	/** My partners in this round. */
	partners: string[];
	/** Lessons open to me, in course order. */
	lessons: LessonLike[];
}

const answered = (c: Card) => Object.keys(c.explanation?.answers ?? {}).length;
const byMoved = (a: Card, b: Card) => a.movedAt.localeCompare(b.movedAt) || a.key.localeCompare(b.key);

/** Everything waiting for me, most urgent first. The first is the one thing Today shows. */
export function stepsFor(x: StepInput): Step[] {
	if (x.away) return [{ kind: 'away' }];
	const t = Date.parse(x.now);
	const out: Step[] = [];
	const live = x.sessions.filter((s) => s.state === 'live').sort((a, b) => a.startsAt.localeCompare(b.startsAt));
	for (const session of live) out.push({ kind: 'live', session });
	const soon = x.sessions
		.filter((s) => s.state === 'planned' && Date.parse(s.startsAt) - t <= 60 * MIN && Date.parse(s.startsAt) + s.minutes * MIN > t)
		.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
	for (const session of soon) out.push({ kind: 'soon', session });
	const mine = x.cards.filter((c) => c.ownerId === x.me);
	for (const card of mine.filter((c) => c.stage === 'building' && c.notYet).sort((a, b) => a.notYet!.at.localeCompare(b.notYet!.at))) out.push({ kind: 'sentBack', card });
	for (const card of mine.filter((c) => c.stage === 'explain' && c.explanation?.mode === 'recorded' && c.explanation.questions.length > answered(c)).sort(byMoved)) out.push({ kind: 'explain', card });
	const toRead = x.cards.filter(
		(c) => c.stage === 'show' && c.ownerId && c.ownerId !== x.me && !c.review && !c.pr?.approvedBy && (c.reviewerId === x.me || (!c.reviewerId && x.partners.includes(c.ownerId)))
	);
	for (const card of toRead.sort(byMoved)) out.push({ kind: 'read', card });
	for (const card of x.cards.filter((c) => c.small && c.stage === 'explain' && c.reviewerId === x.me && c.explanation?.mode === 'recorded' && answered(c) > 0).sort(byMoved)) out.push({ kind: 'hear', card });
	const page = x.lessons.find((l) => !l.done);
	if (page) out.push({ kind: 'page', lesson: page });
	const building = mine.filter((c) => c.stage === 'building').sort(byMoved);
	if (building.length) out.push({ kind: 'build', card: building[0] });
	else {
		const free = x.cards.filter((c) => c.stage === 'next' && (!c.ownerId || c.ownerId === x.me)).sort((a, b) => Number(b.ownerId === x.me) - Number(a.ownerId === x.me) || byMoved(a, b));
		if (free.length) out.push({ kind: 'take', card: free[0] });
	}
	if (!out.length) out.push({ kind: 'rest' });
	return out;
}

/** The one thing to do, and, when it is a session, what waits after it. */
export function nextStep(x: StepInput): { step: Step; then?: Step } {
	const all = stepsFor(x);
	const step = all[0];
	const then = step.kind === 'live' || step.kind === 'soon' ? all.find((s) => s.kind === 'sentBack' || s.kind === 'explain' || s.kind === 'read') : undefined;
	return then ? { step, then } : { step };
}

// ── The week's four steps and the crew goal ─────────────────────────

export interface WeekStep {
	kind: 'learn' | 'build' | 'show' | 'explain';
	done: boolean;
	/** The lesson's title, or the card's key and title. */
	title?: string;
	card?: string;
	/** Who read and approved, for Show. */
	reader?: string;
}

/**
 * This week: learn its lesson, build my card for it, show it, explain it. With no card for this
 * week's lesson, my newest card that is not shipped. Just back from a pause: Learn and Build only.
 */
export function weekSteps(x: { me: string; lessons: LessonLike[]; cards: Card[]; light: boolean }): WeekStep[] {
	const keys = new Set(x.lessons.map((l) => l.key));
	const mine = x.cards.filter((c) => c.ownerId === x.me).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	const card = mine.find((c) => c.lessonId && keys.has(c.lessonId)) ?? mine.find((c) => c.stage !== 'shipped');
	const at = card ? ['next', 'building', 'show', 'explain', 'shipped'].indexOf(card.stage) : -1;
	const label = card ? `${card.key}, ${card.title}` : undefined;
	const steps: WeekStep[] = [
		{ kind: 'learn', done: x.lessons.length > 0 && x.lessons.every((l) => l.done), title: x.lessons[0]?.title },
		{ kind: 'build', done: at >= 2, title: label, card: card?.key },
		{ kind: 'show', done: at >= 3, card: card?.key, reader: card?.pr?.approvedBy ?? card?.review?.by },
		{ kind: 'explain', done: at >= 4, card: card?.key }
	];
	return x.light ? steps.slice(0, 2) : steps;
}

export function crewGoal(crew: Pick<Crew, 'id' | 'sprint'> | undefined, cards: Card[]) {
	const s = crew?.sprint;
	if (!s || s.closedAt) return null;
	const shipped = cards.filter((c) => c.crewId === crew!.id && c.stage === 'shipped' && c.movedAt >= s.startedAt).length;
	return { goal: s.goal, shipped, target: s.target, endsOn: s.endsOn };
}

// ── Who has gone quiet ──────────────────────────────────────────────

/**
 * Members with no step in seven days who are not away. `last` is each one's latest step; with
 * none, the later of when they joined and when the cohort started counts as one.
 */
export function goneQuiet(members: Pick<Member, 'userId' | 'role' | 'active' | 'away'>[], last: Record<string, string | undefined>, since: Record<string, string>, now: string): string[] {
	const limit = Date.parse(now) - PAUSE.quietDays * DAY;
	return members
		.filter((m) => m.role === 'member' && m.active && !m.away)
		.filter((m) => Date.parse(last[m.userId] ?? since[m.userId] ?? now) < limit)
		.map((m) => m.userId);
}

// ── Notices ─────────────────────────────────────────────────────────

export const DEFAULT_PREFS: NoticePrefs = { off: [], quietDays: [] };

/** Whether a notice goes to the phone's screen now: not while away, not turned off, not 23:00 to 07:00, not on a quiet day. */
export function pushAllowed(prefs: NoticePrefs | undefined, kind: NoticeKind, now: string, timeZone: string, away: boolean): boolean {
	const p = prefs ?? DEFAULT_PREFS;
	if (away || p.off.includes(kind)) return false;
	const wall = wallTime(Date.parse(now), timeZone);
	const hour = Number(wall.slice(11, 13));
	if (hour >= 23 || hour < 7) return false;
	const day = new Date(`${wall.slice(0, 10)}T12:00:00Z`).getUTCDay();
	return !p.quietDays.includes(day);
}

/**
 * The notices a command causes, read from what it changed: a session going live (everyone), a
 * card sent back (its owner), questions to answer (its owner), a card to read (its reader),
 * answers to hear (who asked them), a guide's answer (the question's author). Never to the actor.
 */
export function noticesFrom(actor: Actor, before: Docs, after: Record<string, object | null>, now: string, newId: () => string): Record<string, Notice> {
	const out: Record<string, Notice> = {};
	const add = (to: string | { cohort: string }, n: Omit<Notice, 'id' | 'at' | 'by'>) => {
		if (typeof to === 'string' && to === actor.uid) return;
		const id = newId();
		const notice: Notice = { id, at: now, by: actor.uid, ...n };
		out[typeof to === 'string' ? userNoticePath(to, id) : cohortNoticePath(to.cohort, id)] = notice;
	};
	for (const [path, doc] of Object.entries(after)) {
		if (!doc) continue;
		const parts = path.split('/');
		if (parts[0] !== 'cohorts' || parts.length !== 4) continue;
		const c = parts[1];
		const was = before[path] as Record<string, unknown> | null | undefined;
		if (parts[2] === 'live') {
			const s = doc as LiveSession;
			// A workshop's evening is its team's: only they are told.
			if (s.state === 'live' && s.workshopId && (was as LiveSession | null)?.state !== 'live') {
				const crew = (before[`cohorts/${c}`] as Cohort | null)?.crews.find((x) => x.workshopId === s.workshopId);
				for (const u of crew?.memberIds ?? []) add(u, { kind: 'live', cohortId: c, text: 'notice.evening', vars: { title: crew!.name }, href: `/path?c=${c}` });
			}
			if (s.state === 'live' && !s.workshopId && (was as LiveSession | null)?.state !== 'live') add({ cohort: c }, { kind: 'live', cohortId: c, text: 'notice.live', vars: {}, href: `/learn/${s.courseId}/${s.lessonId}?cohort=${c}` });
		} else if (parts[2] === 'cards') {
			const card = doc as Card;
			const old = was as Card | null | undefined;
			const href = `/build?c=${c}&crew=${card.crewId}&card=${card.key}`;
			const vars = { key: card.key };
			// Between two partners: each is sent to the small work's own screens.
			const small = card.small ? `/path/read/${card.key}?c=${c}` : '';
			if (card.ownerId && card.notYet && card.notYet.at !== old?.notYet?.at) add(card.ownerId, { kind: 'sentBack', cohortId: c, text: 'notice.sentBack', vars, href: card.small ? `/path/small/${card.lessonId}?c=${c}` : href });
			const qs = card.explanation?.questions.length ?? 0;
			if (card.ownerId && card.stage === 'explain' && qs && card.explanation?.mode === 'recorded' && qs !== (old?.explanation?.questions.length ?? 0)) add(card.ownerId, { kind: 'waits', cohortId: c, text: 'notice.questions', vars, href: `/path/explain/${card.key}?c=${c}` });
			// Explaining at a table instead: the partner has the page where they say it is clear.
			if (card.small && card.reviewerId && card.explanation?.mode === 'live' && old?.explanation?.mode === 'recorded') add(card.reviewerId, { kind: 'waits', cohortId: c, text: 'notice.smallLive', vars, href: small });
			if (card.stage === 'show' && old?.stage !== 'show' && card.reviewerId) add(card.reviewerId, { kind: 'waits', cohortId: c, text: 'notice.read', vars, href: small || href });
			const n = Object.keys(card.explanation?.answers ?? {}).length;
			if (card.explanation?.by && qs && n === qs && n > Object.keys(old?.explanation?.answers ?? {}).length) add(card.explanation.by, { kind: 'waits', cohortId: c, text: 'notice.hear', vars, href: small || href });
		} else if (parts[2] === 'questions') {
			const q = doc as Question;
			const old = was as Question | null | undefined;
			const added = q.answers.slice(old?.answers.length ?? 0);
			if (added.some((a) => a.guide)) add(q.authorId, { kind: 'answer', cohortId: c, text: 'notice.answer', vars: {}, href: `/learn/${q.courseId}/${q.lessonId}?cohort=${c}#${q.blockId}` });
		}
	}
	return out;
}

// ── Commands ────────────────────────────────────────────────────────

export type TodayCommand =
	/** One tap. `fromDay` backdates it (YYYY-MM-DD, up to 14 days back). `handOver`: my cards to give to the crew. */
	| { type: 'pause'; cohortId: string; fromDay?: string; handOver?: string[] }
	/** Back. `pairId`: my pair now, whose others are offered half an hour with me. */
	| { type: 'back'; cohortId: string; pairId?: string }
	| { type: 'handOver'; cohortId: string; keys: string[] }
	| { type: 'writeMissed'; cohortId: string; liveId: string; text: string }
	| { type: 'setNoticePrefs'; off: NoticeKind[]; quietDays: number[] }
	| { type: 'seeNotices' }
	| { type: 'addPushDevice'; endpoint: string; p256dh: string; auth: string }
	| { type: 'removePushDevice'; endpoint: string };

/** Chrome and Edge (FCM, WNS), Firefox, Safari. */
export const PUSH_HOSTS = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\//;

export const TODAY_TYPES = new Set<string>(['pause', 'back', 'handOver', 'writeMissed', 'setNoticePrefs', 'seeNotices', 'addPushDevice', 'removePushDevice']);

/** A device's id: its endpoint, shortened to letters and digits. */
export const deviceId = (endpoint: string) => {
	let h = 0;
	for (const ch of endpoint) h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
	return `d${(h >>> 0).toString(36)}${endpoint.length.toString(36)}`;
};

export function todayNeeds(cmd: TodayCommand, actor: Actor): string[] {
	switch (cmd.type) {
		case 'pause':
			return [cohortPath(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), privatePath(cmd.cohortId, actor.uid), ...[...new Set(cmd.handOver ?? [])].map((k) => cardPath(cmd.cohortId, k))];
		case 'back':
			return [cohortPath(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), privatePath(cmd.cohortId, actor.uid), ...(cmd.pairId ? [`cohorts/${cmd.cohortId}/pairs/${cmd.pairId}`] : [])];
		case 'handOver':
			return [cohortPath(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), ...[...new Set(cmd.keys)].map((k) => cardPath(cmd.cohortId, k))];
		case 'writeMissed':
			return [memberPath(cmd.cohortId, actor.uid), `cohorts/${cmd.cohortId}/live/${cmd.liveId}`];
		case 'addPushDevice':
		case 'removePushDevice':
			return [`users/${actor.uid}`, `users/${actor.uid}/push/${deviceId(cmd.endpoint)}`];
		default:
			return [`users/${actor.uid}`];
	}
}

export function applyToday(state: Docs, actor: Actor, cmd: TodayCommand, now: string, newId: () => string): Result {
	const nothing: Result = { docs: {}, events: [] };
	const me = 'cohortId' in cmd ? (state[memberPath(cmd.cohortId, actor.uid)] as Member | null | undefined) : null;
	const user = state[`users/${actor.uid}`] as User | null | undefined;

	/** Cards of mine that are not yet shown go back to Next, with nobody on them. */
	const handOver = (cohort: Cohort, keys: string[], docs: Record<string, object | null>): Cohort => {
		let next = cohort;
		for (const key of new Set(keys)) {
			const card = state[cardPath(cohort.id, key)] as Card | null;
			if (!card) throw new Refused('refused.notFound');
			if (card.ownerId !== actor.uid) throw new Refused('refused.notYourCard');
			if (card.stage !== 'next' && card.stage !== 'building') continue; // shown cards stay theirs to explain
			const { ownerId: _o, notYet: _n, ...rest } = card;
			docs[cardPath(cohort.id, key)] = { ...rest, stage: 'next', movedAt: now };
			next = {
				...next,
				crews: next.crews.map((crew) => {
					if (crew.id !== card.crewId || crew.building?.[actor.uid] !== key) return crew;
					const { [actor.uid]: _b, ...building } = crew.building;
					return { ...crew, building };
				})
			};
		}
		return next;
	};

	switch (cmd.type) {
		case 'pause':
		case 'back':
		case 'handOver': {
			const cohort = state[cohortPath(cmd.cohortId)] as Cohort | null;
			if (!cohort) throw new Refused('refused.noCohort');
			if (!me?.active) throw new Refused('refused.notInCohort');
			const docs: Record<string, object | null> = {};
			if (cmd.type === 'handOver') {
				if (cmd.keys.length > PAUSE.cards) throw new Refused('refused.badInput');
				const next = handOver(cohort, cmd.keys, docs);
				if (next !== cohort) docs[cohortPath(cohort.id)] = next;
				return { docs, events: [{ cohortId: cohort.id, event: { id: newId(), actorId: actor.uid, type: 'cards_handed_over', refs: {}, at: now } }] };
			}
			const priv = (state[privatePath(cmd.cohortId, actor.uid)] as MemberPrivate | null) ?? { userId: actor.uid, paid: false, pauses: [] };
			if (cmd.type === 'pause') {
				if (isAway(priv.pauses)) return nothing;
				let from = now;
				if (cmd.fromDay) {
					const today = localDate(now, cohort.timeZone);
					const earliest = new Date(Date.parse(`${today}T00:00:00Z`) - PAUSE.backDays * DAY).toISOString().slice(0, 10);
					if (!/^\d{4}-\d{2}-\d{2}$/.test(cmd.fromDay) || cmd.fromDay < earliest || cmd.fromDay > today) throw new Refused('refused.pauseFrom', { days: PAUSE.backDays });
					from = cmd.fromDay === today ? now : zonedToUtc(`${cmd.fromDay}T00:00`, cohort.timeZone);
				}
				if ((cmd.handOver ?? []).length > PAUSE.cards) throw new Refused('refused.badInput');
				const next = handOver(cohort, cmd.handOver ?? [], docs);
				if (next !== cohort) docs[cohortPath(cohort.id)] = next;
				docs[privatePath(cohort.id, actor.uid)] = { ...priv, pauses: [...priv.pauses, { from }] };
				docs[memberPath(cohort.id, actor.uid)] = { ...me, away: true };
				// No event: what others can read must not say when.
				return { docs, events: [] };
			}
			// back
			if (!isAway(priv.pauses)) return nothing;
			docs[privatePath(cohort.id, actor.uid)] = { ...priv, pauses: priv.pauses.map((p) => (p.to ? p : { ...p, to: now })) };
			docs[memberPath(cohort.id, actor.uid)] = { ...me, away: false };
			if (cmd.pairId) {
				const pair = state[`cohorts/${cmd.cohortId}/pairs/${cmd.pairId}`] as Pair | null;
				if (pair?.memberIds.includes(actor.uid)) {
					for (const other of pair.memberIds.filter((u) => u !== actor.uid)) {
						const id = newId();
						docs[userNoticePath(other, id)] = { id, kind: 'waits', cohortId: cohort.id, text: 'notice.back', vars: { name: me.name }, href: `/hall/pair-${pair.id}?c=${cohort.id}`, at: now, by: actor.uid } satisfies Notice;
					}
				}
			}
			return { docs, events: [] };
		}
		case 'writeMissed': {
			const live = state[`cohorts/${cmd.cohortId}/live/${cmd.liveId}`] as LiveSession | null;
			if (!live) throw new Refused('refused.notFound');
			if (!isGuide(me, actor)) throw new Refused('refused.notGuide');
			const text = cmd.text.trim();
			if (text.length > PAUSE.missed || text.split('\n').length > 2) throw new Refused('refused.missedLong', { max: PAUSE.missed });
			const { missed: _m, ...rest } = live;
			return { docs: { [`cohorts/${cmd.cohortId}/live/${cmd.liveId}`]: text ? { ...rest, missed: { text, by: actor.uid, at: now } } : rest }, events: [] };
		}
		case 'setNoticePrefs':
		case 'seeNotices':
		case 'addPushDevice':
		case 'removePushDevice': {
			if (!user) throw new Refused('refused.noUser');
			if (cmd.type === 'seeNotices') return { docs: { [`users/${actor.uid}`]: { ...user, noticesSeenAt: now } }, events: [] };
			if (cmd.type === 'setNoticePrefs') return { docs: { [`users/${actor.uid}`]: { ...user, notices: { off: [...new Set(cmd.off)], quietDays: [...new Set(cmd.quietDays)].sort() } } }, events: [] };
			const path = `users/${actor.uid}/push/${deviceId(cmd.endpoint)}`;
			if (cmd.type === 'removePushDevice') return { docs: state[path] ? { [path]: null } : {}, events: [] };
			return { docs: { [path]: { id: deviceId(cmd.endpoint), endpoint: cmd.endpoint, keys: { p256dh: cmd.p256dh, auth: cmd.auth }, at: now } satisfies PushDevice }, events: [] };
		}
	}
}

export function parseToday(c: Record<string, unknown>, bad: () => never): TodayCommand | null {
	if (typeof c.type !== 'string' || !TODAY_TYPES.has(c.type)) return null;
	const ID = /^[A-Za-z0-9-]{1,128}$/;
	const id = (v: unknown) => (typeof v === 'string' && ID.test(v) ? v : bad());
	const keys = (v: unknown) => (Array.isArray(v) && v.length <= PAUSE.cards && v.every((k) => typeof k === 'string' && /^[A-Z]{2,5}-\d{1,6}$/.test(k)) ? (v as string[]) : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	switch (c.type) {
		case 'pause':
			return { type: 'pause', cohortId: id(c.cohortId), ...(c.fromDay ? { fromDay: str(c.fromDay, 10) } : {}), ...(c.handOver ? { handOver: keys(c.handOver) } : {}) };
		case 'back':
			return { type: 'back', cohortId: id(c.cohortId), ...(c.pairId ? { pairId: id(c.pairId) } : {}) };
		case 'handOver':
			return { type: 'handOver', cohortId: id(c.cohortId), keys: keys(c.keys) };
		case 'writeMissed':
			return { type: 'writeMissed', cohortId: id(c.cohortId), liveId: id(c.liveId), text: str(c.text, 1000) };
		case 'setNoticePrefs': {
			const off = Array.isArray(c.off) && c.off.every((k) => NOTICE_KINDS.includes(k as NoticeKind)) ? (c.off as NoticeKind[]) : bad();
			const days = Array.isArray(c.quietDays) && c.quietDays.every((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6) ? (c.quietDays as number[]) : bad();
			return { type: 'setNoticePrefs', off, quietDays: days };
		}
		case 'seeNotices':
			return { type: 'seeNotices' };
		case 'addPushDevice': {
			const endpoint = str(c.endpoint, 1000);
			// Only the browsers' own push services: the server must never be sent to any other address.
			if (!PUSH_HOSTS.test(endpoint)) bad();
			return { type: 'addPushDevice', endpoint, p256dh: str(c.p256dh, 200), auth: str(c.auth, 100) };
		}
		case 'removePushDevice':
			return { type: 'removePushDevice', endpoint: str(c.endpoint, 1000) };
	}
	return null;
}
