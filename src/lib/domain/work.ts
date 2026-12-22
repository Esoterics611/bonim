// A member's own חיבור (phase 12, VISION_CHECK.md): the course's last phase. Their shipped cards
// become chapters, with a title and an opening; they publish it on the web, print it as a book,
// and may show it in the course's library. One per member per cohort. Pure.

import { Refused } from './types.ts';
import type { Card, Cohort, Member, User } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { cardPath } from './board.ts';

export const WORK = { title: 120, opening: 3000, chapters: 40 };
export const workPath = (cohortId: string, uid: string) => `works/${cohortId}_${uid}`;

/** works/{cohortId}_{uid}. Read by the server only; public at /w/{link} while `on`. */
export interface Work {
	id: string;
	/** A random part of the public address, so it cannot be guessed. */
	link: string;
	userId: string;
	authorName: string;
	cohortId: string;
	courseId: string;
	title: string;
	opening: string;
	/** Card keys, in the member's order. Only their own shipped cards. */
	chapters: string[];
	on: boolean;
	/** Also in the course's library, for this and later cohorts. Only while on. */
	library: boolean;
	/** Also on Bonim's public shelf (/library), for anyone. Its own choice; only while on (phase 17). */
	shelf?: boolean;
	at: string;
	publishedAt?: string;
}

export type WorkCommand = { type: 'saveWork'; cohortId: string; courseId: string; title: string; opening: string; chapters: string[]; on: boolean; library: boolean; shelf?: boolean };
export const WORK_TYPES = new Set<string>(['saveWork']);

export function workNeeds(cmd: WorkCommand, actor: Actor): string[] {
	return [`users/${actor.uid}`, `cohorts/${cmd.cohortId}`, `cohorts/${cmd.cohortId}/members/${actor.uid}`, workPath(cmd.cohortId, actor.uid), ...[...new Set(cmd.chapters)].map((k) => cardPath(cmd.cohortId, k))];
}

export function applyWork(state: Docs, actor: Actor, cmd: WorkCommand, now: string, newId: () => string): Result {
	const user = state[`users/${actor.uid}`] as User | null;
	const cohort = state[`cohorts/${cmd.cohortId}`] as Cohort | null;
	const me = state[`cohorts/${cmd.cohortId}/members/${actor.uid}`] as Member | null;
	if (!user || !cohort || !me?.active) throw new Refused('refused.notInCohort');
	if (!cohort.courseIds.includes(cmd.courseId)) throw new Refused('refused.badInput');
	const chapters = [...new Set(cmd.chapters)];
	for (const k of chapters) {
		const card = state[cardPath(cmd.cohortId, k)] as Card | null;
		if (!card || card.ownerId !== actor.uid || card.stage !== 'shipped') throw new Refused('refused.workChapter', { key: k });
	}
	const title = cmd.title.trim();
	if (cmd.on && (!title || !chapters.length)) throw new Refused('refused.workEmpty');
	const before = state[workPath(cmd.cohortId, actor.uid)] as Work | null;
	const publishedAt = before?.publishedAt ?? (cmd.on ? now : undefined);
	const work: Work = {
		id: `${cmd.cohortId}_${actor.uid}`,
		link: before?.link ?? newId(),
		userId: actor.uid,
		authorName: user.name,
		cohortId: cmd.cohortId,
		courseId: cmd.courseId,
		title,
		opening: cmd.opening.trim(),
		chapters,
		on: cmd.on,
		library: cmd.on && cmd.library,
		shelf: cmd.on && cmd.shelf === true,
		at: now,
		...(publishedAt ? { publishedAt } : {})
	};
	return { docs: { [workPath(cmd.cohortId, actor.uid)]: work }, events: [] };
}

export function parseWork(c: Record<string, unknown>, bad: () => never): WorkCommand | null {
	if (c.type !== 'saveWork') return null;
	const ID = /^[A-Za-z0-9-]{1,128}$/;
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const chapters = Array.isArray(c.chapters) && c.chapters.length <= WORK.chapters && c.chapters.every((k) => typeof k === 'string' && /^[A-Z]{2,5}-\d{1,6}$/.test(k)) ? (c.chapters as string[]) : bad();
	return {
		type: 'saveWork',
		cohortId: typeof c.cohortId === 'string' && ID.test(c.cohortId) ? c.cohortId : bad(),
		courseId: typeof c.courseId === 'string' && /^[a-z0-9-]{1,64}$/.test(c.courseId) ? c.courseId : bad(),
		title: str(c.title ?? '', WORK.title),
		opening: str(c.opening ?? '', WORK.opening),
		chapters,
		on: c.on === true,
		library: c.library === true,
		shelf: c.shelf === true
	};
}
