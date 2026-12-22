// Phase 3, the page: questions on a paragraph, answers, kept questions, the guide's notes
// on the page, opening a lesson early, and where a member is reading.
// Pure, like the rest of the domain: `now` and `newId` are passed in.

import { award, awardNeeds, pointId, reverse } from './points.ts';
import { Refused } from './types.ts';
import type { Cohort, KeptQuestion, Lesson, Member, PageNote, Question, Reading, Locale } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';

export type PageCommand =
	| { type: 'askQuestion'; cohortId: string; courseId: string; lessonId: string; blockId: string; body: string; picture?: string }
	| { type: 'answerQuestion'; cohortId: string; questionId: string; body: string }
	| { type: 'setResolved'; cohortId: string; questionId: string; resolved: boolean }
	| { type: 'keepQuestion'; cohortId: string; courseId: string; questionId: string; kept: boolean }
	| { type: 'setNameInPrint'; cohortId: string; courseId: string; questionId: string; nameInPrint: boolean }
	| { type: 'savePageNote'; cohortId: string; courseId: string; lessonId: string; blockId: string; noteId?: string; body: string }
	| { type: 'openLesson'; cohortId: string; courseId: string; lessonId: string }
	| { type: 'saveReadingPlace'; cohortId: string; courseId: string; lessonId: string; blockId: string; done: boolean };

type Of<T extends PageCommand['type']> = Extract<PageCommand, { type: T }>;

export const PAGE_LIMITS = { body: 2000, answers: 100 };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DAY_MS = 24 * 60 * 60 * 1000;

const cohortPath = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const questionPath = (c: string, q: string) => `cohorts/${c}/questions/${q}`;
const notePath = (c: string, n: string) => `cohorts/${c}/pageNotes/${n}`;
const readingPath = (c: string, uid: string) => `cohorts/${c}/reading/${uid}`;
/** A lesson's documents, the Hebrew one first. It may have only one; both languages share block ids. */
export const lessonDocPath = (courseId: string, lessonId: string, locale: Locale = 'he') => `courses/${courseId}/lessons/${lessonId}_${locale}`;
export const lessonDocs = (courseId: string, lessonId: string) => [lessonDocPath(courseId, lessonId, 'he'), lessonDocPath(courseId, lessonId, 'en')];
/** The lesson from what a command read: the Hebrew copy, or the English one when there is no other. */
export const lessonIn = (state: Docs, courseId: string, lessonId: string): Lesson | null =>
	(lessonDocs(courseId, lessonId).map((path) => state[path]).find(Boolean) as Lesson | undefined) ?? null;
export const keptPath = (courseId: string, cohortId: string, questionId: string) => `courses/${courseId}/kept/${cohortId}_${questionId}`;
export const lessonKey = (courseId: string, lessonId: string) => `${courseId}/${lessonId}`;

// ── When a lesson opens ─────────────────────────────────────────────

/** The calendar date of `now` in a time zone, YYYY-MM-DD. */
export function localDate(now: string, timeZone: string): string {
	return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
}

/** A lesson opens on the first day of its week: week 1 on the day the cohort starts. */
export function lessonOpensOn(cohort: Pick<Cohort, 'startsOn'>, week: number): string {
	return new Date(Date.parse(`${cohort.startsOn}T00:00:00Z`) + (week - 1) * 7 * DAY_MS).toISOString().slice(0, 10);
}

/** Whether a member may read a lesson today. Guides always may. */
export function isLessonOpen(cohort: Cohort, courseId: string, lesson: Pick<Lesson, 'id' | 'week'>, now: string): boolean {
	if (cohort.opened?.includes(lessonKey(courseId, lesson.id))) return true;
	return localDate(now, cohort.timeZone) >= lessonOpensOn(cohort, lesson.week);
}

export const isGuide = (m: Member | null | undefined, actor: Actor) => actor.owner || (!!m?.active && m.role !== 'member');

// ── Commands ────────────────────────────────────────────────────────

export function pageNeeds(cmd: PageCommand, actor: Actor): string[] {
	const me = memberPath(cmd.cohortId, actor.uid);
	switch (cmd.type) {
		case 'askQuestion':
			return [cohortPath(cmd.cohortId), me, ...lessonDocs(cmd.courseId, cmd.lessonId)];
		case 'answerQuestion':
		case 'setResolved':
			return [me, questionPath(cmd.cohortId, cmd.questionId)];
		case 'keepQuestion':
			return [cohortPath(cmd.cohortId), me, questionPath(cmd.cohortId, cmd.questionId), keptPath(cmd.courseId, cmd.cohortId, cmd.questionId), ...awardNeeds(cmd.cohortId, keptPays(cmd.questionId))];
		case 'setNameInPrint':
			return [cohortPath(cmd.cohortId), me, questionPath(cmd.cohortId, cmd.questionId), keptPath(cmd.courseId, cmd.cohortId, cmd.questionId)];
		case 'savePageNote':
			return [cohortPath(cmd.cohortId), me, ...lessonDocs(cmd.courseId, cmd.lessonId), ...(cmd.noteId ? [notePath(cmd.cohortId, cmd.noteId)] : [])];
		case 'openLesson':
			return [cohortPath(cmd.cohortId), me, ...lessonDocs(cmd.courseId, cmd.lessonId)];
		case 'saveReadingPlace':
			return [me, readingPath(cmd.cohortId, actor.uid)];
	}
}

export function applyPage(state: Docs, actor: Actor, cmd: PageCommand, now: string, newId: () => string): Result {
	switch (cmd.type) {
		case 'askQuestion':
			return askQuestion(state, actor, cmd, now, newId);
		case 'answerQuestion':
			return answerQuestion(state, actor, cmd, now, newId);
		case 'setResolved':
			return setResolved(state, actor, cmd);
		case 'keepQuestion':
			return keepQuestion(state, actor, cmd, now);
		case 'setNameInPrint':
			return setNameInPrint(state, actor, cmd);
		case 'savePageNote':
			return savePageNote(state, actor, cmd, now, newId);
		case 'openLesson':
			return openLesson(state, actor, cmd);
		case 'saveReadingPlace':
			return saveReadingPlace(state, actor, cmd, now);
	}
}

const none: Result = { docs: {}, events: [] };

function read<T>(state: Docs, path: string): T | null {
	return (state[path] as T | null | undefined) ?? null;
}

/** An active member of the cohort (or the owner). Returns their member document. */
function mustBelong(state: Docs, actor: Actor, cohortId: string): Member {
	const me = read<Member>(state, memberPath(cohortId, actor.uid));
	if (me?.active) return me;
	throw new Refused('refused.notInCohort');
}

function mustGuide(state: Docs, actor: Actor, cohortId: string): Member | null {
	const me = read<Member>(state, memberPath(cohortId, actor.uid));
	if (isGuide(me, actor)) return me;
	throw new Refused('refused.notGuide');
}

function text(body: string): string {
	const t = body.trim();
	if (!t) throw new Refused('refused.emptyText');
	if (t.length > PAGE_LIMITS.body) throw new Refused('refused.tooLong', { max: PAGE_LIMITS.body });
	return t;
}

/** The lesson, taken by this cohort, with this block. */
function mustBlock(state: Docs, cohort: Cohort | null, courseId: string, lessonId: string, blockId: string): Lesson {
	if (!cohort) throw new Refused('refused.noCohort');
	const lesson = lessonIn(state, courseId, lessonId);
	if (!lesson || !cohort.courseIds.includes(courseId)) throw new Refused('refused.noLesson');
	if (!lesson.blocks.some((b) => b.id === blockId && b.kind !== 'guide')) throw new Refused('refused.noBlock');
	return lesson;
}

function askQuestion(state: Docs, actor: Actor, cmd: Of<'askQuestion'>, now: string, newId: () => string): Result {
	const me = mustBelong(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, cohortPath(cmd.cohortId));
	const lesson = mustBlock(state, cohort, cmd.courseId, cmd.lessonId, cmd.blockId);
	if (!isGuide(me, actor) && !isLessonOpen(cohort!, cmd.courseId, lesson, now)) throw new Refused('refused.lessonClosed');
	if (cmd.picture !== undefined && !/^[A-Za-z0-9]{20}$/.test(cmd.picture)) throw new Refused('refused.badInput');
	const id = newId();
	const question: Question = {
		id,
		courseId: cmd.courseId,
		lessonId: cmd.lessonId,
		blockId: cmd.blockId,
		authorId: actor.uid,
		authorName: me.name,
		body: text(cmd.body),
		...(cmd.picture ? { picture: cmd.picture } : {}),
		answers: [],
		resolved: false,
		kept: false,
		nameInPrint: false,
		at: now
	};
	return { docs: { [questionPath(cmd.cohortId, id)]: question }, events: [] };
}

function mustQuestion(state: Docs, cohortId: string, questionId: string, courseId?: string): Question {
	const q = read<Question>(state, questionPath(cohortId, questionId));
	if (!q || (courseId !== undefined && q.courseId !== courseId)) throw new Refused('refused.noQuestion');
	return q;
}

function answerQuestion(state: Docs, actor: Actor, cmd: Of<'answerQuestion'>, now: string, newId: () => string): Result {
	const me = mustBelong(state, actor, cmd.cohortId);
	const q = mustQuestion(state, cmd.cohortId, cmd.questionId);
	if (q.answers.length >= PAGE_LIMITS.answers) throw new Refused('refused.tooManyAnswers', { max: PAGE_LIMITS.answers });
	const answer = { id: newId(), authorId: actor.uid, authorName: me.name, guide: isGuide(me, actor), body: text(cmd.body), at: now };
	return { docs: { [questionPath(cmd.cohortId, q.id)]: { ...q, answers: [...q.answers, answer] } }, events: [] };
}

function setResolved(state: Docs, actor: Actor, cmd: Of<'setResolved'>): Result {
	const me = mustBelong(state, actor, cmd.cohortId);
	const q = mustQuestion(state, cmd.cohortId, cmd.questionId);
	if (q.authorId !== actor.uid && !isGuide(me, actor)) throw new Refused('refused.notYours');
	if (q.resolved === cmd.resolved) return none;
	return { docs: { [questionPath(cmd.cohortId, q.id)]: { ...q, resolved: cmd.resolved } }, events: [] };
}

/** What later cohorts see of a kept question. */
export function keptCopy(q: Question, cohort: Cohort): KeptQuestion {
	return {
		id: `${cohort.id}_${q.id}`,
		cohortId: cohort.id,
		cohortName: cohort.name,
		lessonId: q.lessonId,
		blockId: q.blockId,
		body: q.body,
		// Under 18 a name needs both yeses (phase 9b). Until then it is never printed.
		...(q.nameInPrint && cohort.ages === 'adult' ? { authorName: q.authorName } : {}),
		answers: q.answers.map((a) => ({ guide: a.guide, body: a.body })),
		at: q.at
	};
}

/** The kept copy is written whenever a kept question changes, so it never goes stale. */
function withKept(cohort: Cohort, q: Question): Result['docs'] {
	return {
		[questionPath(cohort.id, q.id)]: q,
		[keptPath(q.courseId, cohort.id, q.id)]: q.kept ? keptCopy(q, cohort) : null
	};
}

function keepQuestion(state: Docs, actor: Actor, cmd: Of<'keepQuestion'>, now: string): Result {
	mustGuide(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, cohortPath(cmd.cohortId));
	if (!cohort) throw new Refused('refused.noCohort');
	const q = mustQuestion(state, cmd.cohortId, cmd.questionId, cmd.courseId);
	if (q.kept === cmd.kept) return none;
	const docs = withKept(cohort, { ...q, kept: cmd.kept });
	// Kept for the next cohort: 8 points to its author for helping. Unkept: the line is corrected.
	const line = keptPays(q.id, q.authorId);
	const paid = cmd.kept ? award(state, docs, cohort.id, { ...line, about: q.body.slice(0, 60) }, now) : reverse(state, docs, cohort.id, pointId(line.kind, line.cause), 'unkept', now);
	return { docs: paid, events: [] };
}

const keptPays = (questionId: string, userId = '') => ({ kind: 'helping' as const, cause: { type: 'question' as const, id: questionId }, userId });

function setNameInPrint(state: Docs, actor: Actor, cmd: Of<'setNameInPrint'>): Result {
	mustBelong(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, cohortPath(cmd.cohortId));
	if (!cohort) throw new Refused('refused.noCohort');
	const q = mustQuestion(state, cmd.cohortId, cmd.questionId, cmd.courseId);
	if (q.authorId !== actor.uid) throw new Refused('refused.notYours');
	if (cmd.nameInPrint && cohort.ages !== 'adult') throw new Refused('refused.needsBothYeses');
	if (q.nameInPrint === cmd.nameInPrint) return none;
	const next = { ...q, nameInPrint: cmd.nameInPrint };
	return { docs: q.kept ? withKept(cohort, next) : { [questionPath(cohort.id, q.id)]: next }, events: [] };
}

function savePageNote(state: Docs, actor: Actor, cmd: Of<'savePageNote'>, now: string, newId: () => string): Result {
	const me = mustGuide(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, cohortPath(cmd.cohortId));
	mustBlock(state, cohort, cmd.courseId, cmd.lessonId, cmd.blockId);
	if (cmd.noteId) {
		const note = read<PageNote>(state, notePath(cmd.cohortId, cmd.noteId));
		if (!note || note.lessonId !== cmd.lessonId || note.courseId !== cmd.courseId) throw new Refused('refused.noNote');
		if (!cmd.body.trim()) return { docs: { [notePath(cmd.cohortId, note.id)]: null }, events: [] };
		return { docs: { [notePath(cmd.cohortId, note.id)]: { ...note, blockId: cmd.blockId, body: text(cmd.body), at: now } }, events: [] };
	}
	const id = newId();
	const note: PageNote = {
		id,
		courseId: cmd.courseId,
		lessonId: cmd.lessonId,
		blockId: cmd.blockId,
		authorId: actor.uid,
		authorName: me?.name ?? '',
		body: text(cmd.body),
		at: now
	};
	return { docs: { [notePath(cmd.cohortId, id)]: note }, events: [] };
}

function openLesson(state: Docs, actor: Actor, cmd: Of<'openLesson'>): Result {
	mustGuide(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, cohortPath(cmd.cohortId));
	if (!cohort) throw new Refused('refused.noCohort');
	if (!lessonIn(state, cmd.courseId, cmd.lessonId) || !cohort.courseIds.includes(cmd.courseId)) {
		throw new Refused('refused.noLesson');
	}
	const key = lessonKey(cmd.courseId, cmd.lessonId);
	if (cohort.opened?.includes(key)) return none;
	return { docs: { [cohortPath(cohort.id)]: { ...cohort, opened: [...(cohort.opened ?? []), key] } }, events: [] };
}

function saveReadingPlace(state: Docs, actor: Actor, cmd: Of<'saveReadingPlace'>, now: string): Result {
	mustBelong(state, actor, cmd.cohortId);
	const before = read<Reading>(state, readingPath(cmd.cohortId, actor.uid)) ?? { userId: actor.uid, place: {}, done: {} };
	const key = lessonKey(cmd.courseId, cmd.lessonId);
	const next: Reading = {
		...before,
		place: { ...before.place, [key]: cmd.blockId },
		done: cmd.done && !before.done[key] ? { ...before.done, [key]: now } : before.done
	};
	return { docs: { [readingPath(cmd.cohortId, actor.uid)]: next }, events: [] };
}

// ── Untrusted input ─────────────────────────────────────────────────

export function parsePage(c: Record<string, unknown>, bad: () => never): PageCommand | null {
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
	const body = (v: unknown) => str(v, PAGE_LIMITS.body * 2);
	switch (c.type) {
		case 'askQuestion':
			return {
				type: 'askQuestion',
				cohortId: id(c.cohortId),
				courseId: slug(c.courseId),
				lessonId: slug(c.lessonId),
				blockId: slug(c.blockId),
				body: body(c.body),
				...(c.picture === undefined ? {} : { picture: str(c.picture, 20) })
			};
		case 'answerQuestion':
			return { type: 'answerQuestion', cohortId: id(c.cohortId), questionId: id(c.questionId), body: body(c.body) };
		case 'setResolved':
			return { type: 'setResolved', cohortId: id(c.cohortId), questionId: id(c.questionId), resolved: bool(c.resolved) };
		case 'keepQuestion':
			return { type: 'keepQuestion', cohortId: id(c.cohortId), courseId: slug(c.courseId), questionId: id(c.questionId), kept: bool(c.kept) };
		case 'setNameInPrint':
			return { type: 'setNameInPrint', cohortId: id(c.cohortId), courseId: slug(c.courseId), questionId: id(c.questionId), nameInPrint: bool(c.nameInPrint) };
		case 'savePageNote':
			return {
				type: 'savePageNote',
				cohortId: id(c.cohortId),
				courseId: slug(c.courseId),
				lessonId: slug(c.lessonId),
				blockId: slug(c.blockId),
				...(c.noteId === undefined ? {} : { noteId: id(c.noteId) }),
				body: body(c.body)
			};
		case 'openLesson':
			return { type: 'openLesson', cohortId: id(c.cohortId), courseId: slug(c.courseId), lessonId: slug(c.lessonId) };
		case 'saveReadingPlace':
			return {
				type: 'saveReadingPlace',
				cohortId: id(c.cohortId),
				courseId: slug(c.courseId),
				lessonId: slug(c.lessonId),
				blockId: slug(c.blockId),
				done: bool(c.done)
			};
	}
	return null;
}
