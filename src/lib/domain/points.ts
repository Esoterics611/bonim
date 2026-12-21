// Points, levels and the course result (atlas/POINTS_AND_SCORES.md). Pure: time comes in.
//
// A point line's id is built from its cause, so the same cause can never pay twice: awarding
// reads the line first and does nothing when it is there. Nothing is deleted; a correction is a
// negative line. Each cohort keeps one small tally (cohorts/{id}/tally/all) with every member's
// total, so a total always equals the sum of that member's lines, and the weekly limit on helping
// is checked in the same transaction.

import type { Level, Mark, PointKind, PointLine, Score } from './types.ts';
import { wallTime } from './live.ts';

// The numbers of atlas/POINTS_AND_SCORES.md. Change them here and there together.
export const POINTS = {
	shipping: 20,
	explaining: 10,
	helping: 8,
	showing_up: 5
} as const;

/** Helping for a useful review pays at most this many times a week. */
export const HELPING_REVIEWS_PER_WEEK = 5;

/** What each level needs. A guide's yes is the guide raising it. */
export const LEVELS = {
	apprentice: { points: 0, shipped: 0, useful: 0, guideYes: false },
	builder: { points: 100, shipped: 1, useful: 0, guideYes: false },
	reviewer: { points: 400, shipped: 0, useful: 8, guideYes: true },
	lead: { points: 800, shipped: 0, useful: 0, guideYes: true }
} as const;

/** Course result weights (accelerator assessment). 50 and over: finished. */
export const RESULT = { takingPart: 20, cards: 30, finalProject: 50, finished: 50, bestShare: 0.8 } as const;

export interface UserTally {
	total: number;
	lines: number;
	shipped: number;
	useful: number;
	/** Useful-review lines paid, by week ("2027-W02"). */
	helpingWeeks: Record<string, number>;
}
export interface Tally {
	users: Record<string, UserTally>;
}

export const tallyPath = (c: string) => `cohorts/${c}/tally/all`;
export const pointPath = (c: string, id: string) => `cohorts/${c}/points/${id}`;
const safe = (s: string) => s.replace(/[^A-Za-z0-9-]/g, '-');
/** One beneficiary per cause, except showing up, which is per person and session. */
export const pointId = (kind: PointKind, cause: PointLine['cause'], userId?: string) => safe(`${kind}_${cause.type}_${cause.id}${kind === 'showing_up' ? `_${userId}` : ''}`);

const blank = (): UserTally => ({ total: 0, lines: 0, shipped: 0, useful: 0, helpingWeeks: {} });

/** ISO week of a moment in a time zone: "2027-W02". */
export function weekOf(iso: string, timeZone: string): string {
	const d = new Date(`${wallTime(Date.parse(iso), timeZone).slice(0, 10)}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); // the Thursday of that week
	const week = Math.ceil(((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000 + 1) / 7);
	return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export interface Award {
	kind: PointKind;
	cause: PointLine['cause'];
	userId: string;
	/** For the weekly limit on useful reviews. */
	timeZone?: string;
	/** What the line says it was for, e.g. "BON-14". */
	about?: string;
}

/** The documents an award must read. */
export const awardNeeds = (c: string, a: Pick<Award, 'kind' | 'cause' | 'userId'>) => [pointPath(c, pointId(a.kind, a.cause, a.userId)), tallyPath(c)];

/**
 * Pay for a cause, once. `state` holds the line and the tally (awardNeeds); `docs` is what the
 * command writes already, so several awards in one command add up. Returns the documents to write.
 */
export function award(state: Record<string, unknown>, docs: Record<string, object | null>, c: string, a: Award, now: string): Record<string, object | null> {
	const id = pointId(a.kind, a.cause, a.userId);
	const path = pointPath(c, id);
	if (state[path] || docs[path]) return docs;
	const tally = structuredClone((docs[tallyPath(c)] ?? state[tallyPath(c)] ?? { users: {} }) as Tally);
	const mine = (tally.users[a.userId] ??= blank());
	if (a.kind === 'helping' && a.cause.type === 'review') {
		const week = weekOf(now, a.timeZone ?? 'Asia/Jerusalem');
		if ((mine.helpingWeeks[week] ?? 0) >= HELPING_REVIEWS_PER_WEEK) return docs;
		mine.helpingWeeks[week] = (mine.helpingWeeks[week] ?? 0) + 1;
		mine.useful++;
	}
	const points = POINTS[a.kind];
	if (a.kind === 'shipping') mine.shipped++;
	mine.total += points;
	mine.lines++;
	const line: PointLine & { about?: string } = { id, userId: a.userId, kind: a.kind, points, cause: a.cause, at: now, ...(a.about ? { about: a.about } : {}) };
	return { ...docs, [path]: line, [tallyPath(c)]: tally };
}

/** A correction: a negative line that names the one it corrects. The first stays. */
export function reverse(state: Record<string, unknown>, docs: Record<string, object | null>, c: string, lineId: string, reason: string, now: string): Record<string, object | null> {
	const line = (docs[pointPath(c, lineId)] ?? state[pointPath(c, lineId)]) as PointLine | undefined;
	const id = `reversal_${lineId}`;
	if (!line || line.reversedBy || state[pointPath(c, id)]) return docs;
	const tally = structuredClone((docs[tallyPath(c)] ?? state[tallyPath(c)] ?? { users: {} }) as Tally);
	const mine = (tally.users[line.userId] ??= blank());
	mine.total -= line.points;
	mine.lines++;
	if (line.kind === 'shipping') mine.shipped--;
	return {
		...docs,
		[pointPath(c, lineId)]: { ...line, reversedBy: id },
		[pointPath(c, id)]: { id, userId: line.userId, kind: line.kind, points: -line.points, cause: line.cause, at: now, about: reason },
		[tallyPath(c)]: tally
	};
}

// ── Levels ───────────────────────────────────────────────────────────

export const LEVEL_ORDER: Level[] = ['apprentice', 'builder', 'reviewer', 'lead'];

export interface LevelNeed {
	what: 'points' | 'shipped' | 'useful' | 'guideYes';
	need: number;
	have: number;
	met: boolean;
}

/** The next level, what it needs and what is there. `open` when only the guide's yes (or nothing) is left. */
export function nextLevel(level: Level, t: UserTally | undefined): { next: Level | null; needs: LevelNeed[]; open: boolean } {
	const i = LEVEL_ORDER.indexOf(level);
	const next = LEVEL_ORDER[i + 1] ?? null;
	if (!next) return { next: null, needs: [], open: false };
	const r = LEVELS[next];
	const have = t ?? blank();
	const needs: LevelNeed[] = [];
	const add = (what: LevelNeed['what'], need: number, got: number) => need > 0 && needs.push({ what, need, have: got, met: got >= need });
	add('points', r.points, have.total);
	add('shipped', r.shipped, have.shipped);
	add('useful', r.useful, have.useful);
	if (r.guideYes) needs.push({ what: 'guideYes', need: 1, have: 0, met: false });
	return { next, needs, open: needs.every((n) => n.met || n.what === 'guideYes') };
}

// ── Scores and the course result ─────────────────────────────────────

export const MARKS: Mark[] = [1, 2, 3, 4];
export const scoreAverage = (s: Pick<Score, 'works' | 'clear' | 'tested' | 'explained'>) => (s.works + s.clear + s.tested + s.explained) / 4;

export interface ResultInput {
	/** Weeks not paused, and of those, weeks with a live session (or caught up) and an act of helping. */
	weeks: number;
	weeksTakingPart: number;
	/** Scores of shipped cards. */
	scores: Pick<Score, 'works' | 'clear' | 'tested' | 'explained'>[];
	/** 0 to 1, when the final project is scored. */
	finalProject?: number;
}

/** Every part with its reason. A number is never shown without them. */
export function courseResult(r: ResultInput) {
	const takingPart = r.weeks ? (RESULT.takingPart * Math.min(r.weeksTakingPart, r.weeks)) / r.weeks : 0;
	const best = [...r.scores].map(scoreAverage).sort((a, b) => b - a);
	const kept = best.slice(0, Math.max(1, Math.ceil(best.length * RESULT.bestShare)));
	const cardAvg = best.length ? kept.reduce((s, x) => s + x, 0) / kept.length : 0;
	const cards = best.length ? (RESULT.cards * (cardAvg - 1)) / 3 : 0;
	const final = r.finalProject === undefined ? null : RESULT.finalProject * Math.max(0, Math.min(1, r.finalProject));
	const sum = takingPart + cards + (final ?? 0);
	const round = (x: number) => Math.round(x * 10) / 10;
	return {
		takingPart: { points: round(takingPart), of: RESULT.takingPart, weeks: r.weeksTakingPart, outOf: r.weeks },
		cards: { points: round(cards), of: RESULT.cards, average: round(cardAvg), counted: kept.length, shipped: best.length },
		finalProject: { points: final === null ? null : round(final), of: RESULT.finalProject },
		sum: round(sum),
		finished: final !== null && sum >= RESULT.finished
	};
}
