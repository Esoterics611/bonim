// The finish line (phase 17): what each member says about each lesson, so the material is
// better for the next cohort; and whether a member finished (their חיבור is published). Pure.

import { Refused } from './types.ts';
import type { Member } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import type { Work } from './work.ts';

export const FEEDBACK = { unclear: 300 };
export type Worth = 'yes' | 'partly' | 'no';
export const feedbackPath = (c: string, lessonId: string, uid: string) => `cohorts/${c}/lessonFeedback/${lessonId}_${uid}`;

/** cohorts/{id}/lessonFeedback/{lessonId}_{uid}. Read by the server only: guides and the owner see it. */
export interface LessonFeedback {
	id: string;
	cohortId: string;
	courseId: string;
	lessonId: string;
	userId: string;
	unclear: string;
	worth: Worth | null;
	at: string;
}

export type FinishCommand = { type: 'giveLessonFeedback'; cohortId: string; courseId: string; lessonId: string; unclear: string; worth: Worth | null };
export const FINISH_TYPES = new Set<string>(['giveLessonFeedback']);

export const finishNeeds = (cmd: FinishCommand, actor: Actor) => [`cohorts/${cmd.cohortId}/members/${actor.uid}`, feedbackPath(cmd.cohortId, cmd.lessonId, actor.uid)];

export function applyFinish(state: Docs, actor: Actor, cmd: FinishCommand, now: string): Result {
	const me = state[`cohorts/${cmd.cohortId}/members/${actor.uid}`] as Member | null;
	if (!me?.active || me.role !== 'member') throw new Refused('refused.notInCohort');
	const path = feedbackPath(cmd.cohortId, cmd.lessonId, actor.uid);
	const unclear = cmd.unclear.trim();
	if (unclear.length > FEEDBACK.unclear) throw new Refused('refused.tooLong');
	const had = state[path] as LessonFeedback | null;
	if (!unclear && !cmd.worth) return { docs: had ? { [path]: null } : {}, events: [] };
	const said: LessonFeedback = { id: `${cmd.lessonId}_${actor.uid}`, cohortId: cmd.cohortId, courseId: cmd.courseId, lessonId: cmd.lessonId, userId: actor.uid, unclear, worth: cmd.worth, at: now };
	return { docs: { [path]: said }, events: [] };
}

export function parseFinish(c: Record<string, unknown>, bad: () => never): FinishCommand | null {
	if (c.type !== 'giveLessonFeedback') return null;
	const slug = (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 64 ? v : bad());
	return {
		type: 'giveLessonFeedback',
		cohortId: typeof c.cohortId === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(c.cohortId) ? c.cohortId : bad(),
		courseId: slug(c.courseId),
		lessonId: slug(c.lessonId),
		unclear: typeof c.unclear === 'string' && c.unclear.length <= FEEDBACK.unclear * 2 ? c.unclear : bad(),
		worth: c.worth === null || c.worth === undefined ? null : c.worth === 'yes' || c.worth === 'partly' || c.worth === 'no' ? c.worth : bad()
	};
}

/** Finished: the member's חיבור for this cohort is published. */
export const finished = (work: Pick<Work, 'on' | 'title'> | null | undefined) => !!work?.on && !!work.title.trim();

/** Per lesson, what members said: the lines and the count of each answer. */
export function feedbackByLesson(all: LessonFeedback[]): Map<string, { lines: string[]; yes: number; partly: number; no: number }> {
	const out = new Map<string, { lines: string[]; yes: number; partly: number; no: number }>();
	for (const f of [...all].sort((a, b) => a.at.localeCompare(b.at))) {
		const row = out.get(f.lessonId) ?? { lines: [], yes: 0, partly: 0, no: 0 };
		if (f.unclear) row.lines.push(f.unclear);
		if (f.worth) row[f.worth]++;
		out.set(f.lessonId, row);
	}
	return out;
}
