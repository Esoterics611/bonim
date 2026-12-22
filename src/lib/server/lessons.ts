// Reading lessons for a member: which cohorts they read with, whether a lesson is open to
// them, and everything the page shows. Lessons are never read by the browser from
// Firestore; this is the only way in, and it checks the reader every time.

import type { Firestore } from 'firebase-admin/firestore';
import type { Actor } from '#lib/domain/commands.ts';
import { isGuide, isLessonOpen, lessonKey, lessonOpensOn, localDate } from '#lib/domain/page.ts';
import { fieldOf, triesOf } from '#lib/domain/path.ts';
import { pairOn } from '#lib/domain/pairs.ts';
import { feedbackPath, type LessonFeedback } from '#lib/domain/finish.ts';
import type { Cohort, Course, KeptQuestion, Lesson, Locale, Member, Pair, PairLine, PageNote, Question, Reading, User } from '#lib/domain/types.ts';
import { splitOf } from './guesses.ts';
import { renderBlock } from './render.ts';
import { lessonReplay } from './recordings.ts';
import type { LessonNote, PageData, PairLineView, Split } from '#lib/app/lesson/types.ts';

export type { LessonNote, PageData };

export interface Seat {
	cohort: Cohort;
	me: Member | null;
	guide: boolean;
}

/** The cohorts this person reads with: active membership, or the owner. */
export async function seatsOf(db: Firestore, actor: Actor | null, user: User | null): Promise<Seat[]> {
	if (!actor || !user) return [];
	const seats: Seat[] = [];
	for (const id of new Set(user.cohortIds ?? [])) {
		const [c, m] = await db.getAll(db.doc(`cohorts/${id}`), db.doc(`cohorts/${id}/members/${actor.uid}`));
		const cohort = c.data() as Cohort | undefined;
		const me = (m.data() as Member | undefined) ?? null;
		if (!cohort || !(me?.active || actor.owner)) continue;
		seats.push({ cohort, me, guide: isGuide(me, actor) });
	}
	return seats;
}

/** The seat for a course: the cohort asked for, or the first that takes it. */
export function seatFor(seats: Seat[], courseId: string, cohortId?: string | null): Seat | null {
	const taking = seats.filter((s) => s.cohort.courseIds.includes(courseId));
	return taking.find((s) => s.cohort.id === cohortId) ?? taking[0] ?? null;
}

/** A lesson in the reader's language, or in the other one when that is all there is. `fallback`: English shown to a Hebrew reader. */
export async function readLesson(db: Firestore, courseId: string, lessonId: string, locale: Locale): Promise<{ lesson: Lesson; fallback: boolean } | null> {
	const own = (await db.doc(`courses/${courseId}/lessons/${lessonId}_${locale}`).get()).data() as Lesson | undefined;
	if (own) return { lesson: own, fallback: false };
	const other = (await db.doc(`courses/${courseId}/lessons/${lessonId}_${locale === 'he' ? 'en' : 'he'}`).get()).data() as Lesson | undefined;
	return other ? { lesson: other, fallback: locale === 'he' } : null;
}

/** The lesson, whoever reads it: for what is the same in both languages (its week, its blocks). */
export const anyLesson = async (db: Firestore, courseId: string, lessonId: string): Promise<Lesson | null> => (await readLesson(db, courseId, lessonId, 'he'))?.lesson ?? null;

/** Everything the lesson page shows, or null when this person may not see it. */
export async function lessonPage(
	db: Firestore,
	seat: Seat,
	course: Course,
	lessonId: string,
	locale: Locale,
	now: string
): Promise<PageData | null> {
	const found = await readLesson(db, course.id, lessonId, locale);
	if (!found) return null;
	const { lesson, fallback } = found;
	const { cohort, guide } = seat;
	const open = isLessonOpen(cohort, course.id, lesson, now);
	const base = {
		cohort: { id: cohort.id, name: cohort.name },
		crew: cohort.crews.filter((c) => c.id === seat.me?.crewId).map(({ id, name }) => ({ id, name }))[0] ?? null,
		course: { id: course.id, title: course.title[locale] ?? course.title.en },
		guide,
		field: fieldOf(course),
		tries: [] as PageData['tries'],
		lesson: { id: lesson.id, n: lesson.n, week: lesson.week, title: lesson.title, minutes: lesson.minutes, version: lesson.version, home: '', explain: [] as string[] },
		fallback,
		notYet: fallback && course.language !== 'en',
		opensOn: lessonOpensOn(cohort, lesson.week),
		open
	};
	// Closed to a member: the title and the date, nothing of the text.
	if (!open && !guide) return { ...base, blocks: [], notes: [], questions: [], kept: [], place: null, replay: null, pair: null, pairLines: [], names: {}, feedback: null };

	const uid = seat.me?.userId ?? null;
	const [questions, pageNotes, kept, reading, replay, pairs, said] = await Promise.all([
		db.collection(`cohorts/${cohort.id}/questions`).where('lessonId', '==', lesson.id).get(),
		db.collection(`cohorts/${cohort.id}/pageNotes`).where('lessonId', '==', lesson.id).get(),
		db.collection(`courses/${course.id}/kept`).where('lessonId', '==', lesson.id).get(),
		seat.me ? db.doc(`cohorts/${cohort.id}/reading/${seat.me.userId}`).get() : null,
		lessonReplay(db, cohort.id, course.id, lesson.id, seat.me?.userId ?? null),
		pairTalk(db, cohort, lesson.id, course.id, uid, guide, now),
		uid && seat.me?.role === 'member' ? db.doc(feedbackPath(cohort.id, lesson.id, uid)).get() : null
	]);
	const mine = said?.data() as LessonFeedback | undefined;

	const notes: LessonNote[] = lesson.blocks
		.filter((b) => b.kind === 'guide' && !lesson.blocks.some((p) => p.id === b.on && p.kind === 'part')) // a note about a piece would tell it
		.map((b) => ({ id: b.id, blockId: b.on!, body: b.md }));
	for (const d of pageNotes.docs) {
		const n = d.data() as PageNote;
		if (n.courseId !== course.id) continue;
		notes.push(pageNoteView(n, guide));
	}

	// A guess tells how the group split, and which was right, only to someone who has answered.
	const splits = new Map<string, Split | null>();
	const asker = uid ?? '';
	await Promise.all(lesson.blocks.map(async (b) => b.play?.tool === 'guess' && splits.set(b.id, await splitOf(db, cohort.id, course.id, lesson.id, b.id, b.play, asker, guide))));
	const tool = (b: Lesson['blocks'][number]) => {
		if (!b.play) return {};
		const split = splits.get(b.id);
		if (b.play.tool !== 'guess') return { play: b.play };
		const { right: _, ...play } = b.play;
		// Its words tell the answer: they come with the split.
		return { play: { ...play, still: '' }, html: '', ...(split ? { split } : {}) };
	};

	const mineRead = reading?.data() as Reading | undefined;
	return {
		...base,
		tries: triesOf(lesson).map((t) => ({ at: t.at, title: t.title, minutes: t.minutes, done: !!mineRead?.tries?.[t.key] || !!mineRead?.done?.[t.lessonKey] })),
		lesson: { ...base.lesson, home: lesson.home, explain: lesson.explain },
		blocks: lesson.blocks.filter((b) => b.kind !== 'guide' && b.kind !== 'part').map((b) => ({ id: b.id, kind: b.kind, html: renderBlock(b, course.id), ...tool(b) })),
		notes,
		questions: questions.docs
			.map((d) => d.data() as Question)
			.filter((q) => q.courseId === course.id)
			.sort((a, b) => a.at.localeCompare(b.at)),
		kept: kept.docs
			.map((d) => d.data() as KeptQuestion)
			.filter((k) => k.cohortId !== cohort.id)
			.sort((a, b) => a.at.localeCompare(b.at)),
		place: ((reading?.data() as Reading | undefined)?.place ?? {})[lessonKey(course.id, lesson.id)] ?? null,
		replay,
		...pairs,
		feedback: mine ? { unclear: mine.unclear, worth: mine.worth } : null
	};
}

/** My pair today and what pairs said on this lesson: my own pairs' lines, or every pair's for a guide. */
export const lineView = ({ blockId, pairId, memberIds, text, by, at }: PairLine): PairLineView => ({ blockId, pairId, memberIds, text, by, at });
async function pairTalk(db: Firestore, cohort: Cohort, lessonId: string, courseId: string, uid: string | null, guide: boolean, now: string): Promise<Pick<PageData, 'pair' | 'pairLines' | 'names'>> {
	const [mine, lines, members] = await Promise.all([
		uid ? db.collection(`cohorts/${cohort.id}/pairs`).where('memberIds', 'array-contains', uid).get() : null,
		guide ? db.collection(`cohorts/${cohort.id}/pairLines`).where('lessonId', '==', lessonId).get() : uid ? db.collection(`cohorts/${cohort.id}/pairLines`).where('memberIds', 'array-contains', uid).get() : null,
		db.collection(`cohorts/${cohort.id}/members`).get()
	]);
	const names = Object.fromEntries(members.docs.map((d) => [d.id, (d.data() as Member).name]));
	const today = pairOn((mine?.docs ?? []).map((d) => d.data() as Pair), uid ?? '', localDate(now, cohort.timeZone));
	return {
		pair: today && uid ? { id: today.id, partners: today.memberIds.filter((m) => m !== uid).map((m) => names[m] ?? '') } : null,
		pairLines: (lines?.docs ?? [])
			.map((d) => d.data() as PairLine)
			.filter((l) => l.lessonId === lessonId && l.courseId === courseId)
			.sort((a, b) => a.at.localeCompare(b.at))
			.map(lineView),
		names
	};
}

/** Notes written on the page, for live updates. */
export function pageNoteView(n: PageNote, guide: boolean): LessonNote {
	return { id: n.id, blockId: n.blockId, body: n.body, authorName: n.authorName, page: true, ...(guide ? { md: `::: guide {on=${n.blockId}}\n${n.body}\n:::` } : {}) };
}
