// My small work in a lesson: what I already said on the way, my words, and whose hands it is in.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { cardPath } from '#lib/domain/board.ts';
import { fieldOf, pathPath, smallLessons, isReading, triesOf } from '#lib/domain/path.ts';
import { SKIPPED } from '#lib/domain/small.ts';
import type { Card, Course, PathChoice, Reading } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { anyLesson, seatsOf } from '#lib/server/lessons.ts';
import { readPath } from '#lib/server/path.ts';
import { renderMarkdown } from '#lib/server/render.ts';

const SLUG = /^[a-z0-9-]{1,64}$/;

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (!SLUG.test(params.course) || !SLUG.test(params.lesson)) return missing();
	const uid = locals.actor.uid;
	const seats = (await seatsOf(db, locals.actor, locals.user)).filter((s) => s.me?.role === 'member' && s.cohort.courseIds.includes(params.course));
	const seat = seats.find((s) => s.cohort.id === url.searchParams.get('c')) ?? seats[0];
	const course = seat && ((await db.doc(`courses/${params.course}`).get()).data() as Course | undefined);
	if (!seat || !course || !smallLessons(course).includes(params.lesson)) return missing();
	const c = seat.cohort.id;
	const at = `${params.course}/${params.lesson}`;
	const [lesson, choice, reading, read] = await Promise.all([anyLesson(db, params.course, params.lesson), db.doc(pathPath(c, uid)).get(), db.doc(`cohorts/${c}/reading/${uid}`).get(), readPath(db, seat.cohort, uid, new Date().toISOString())]);
	if (!lesson) return missing();
	const key = (choice.data() as PathChoice | undefined)?.small?.[at];
	const card = key && key !== SKIPPED ? ((await db.doc(cardPath(c, key)).get()).data() as Card | undefined) : undefined;
	const tries = (reading.data() as Reading | undefined)?.tries ?? {};
	const partner = read.input.partners[0];
	const name = (u?: string) => (u ? (read.names[u] ?? '') : '');
	const listed = course.lessons.find((l) => l.id === params.lesson)!;
	return {
		// A chapter of a book asks for more than a few lines: its words in full, and the way back to the exercise.
		book: isReading(lesson.blocks) ? { brief: renderMarkdown(lesson.ship), href: `/path/${at}/${(triesOf(lesson).find((t) => /^(practice|capstone)/i.test(t.title)) ?? triesOf(lesson)[0]).at}` } : null,
		cohortId: c, courseId: course.id, lessonId: params.lesson, field: fieldOf(course), lesson: listed.title, ship: renderMarkdown(listed.ship),
		said: triesOf(lesson).flatMap((t) => (tries[t.key]?.said ? [tries[t.key].said!] : [])),
		partner: partner ? { uid: partner, name: name(partner) } : null,
		card: card ? { key: card.key, stage: card.stage, md: card.piece?.md ?? '', html: card.piece?.md ? renderMarkdown(card.piece.md) : '', reader: name(card.reviewerId), back: card.notYet?.why ?? '', works: card.review?.works ?? '', question: card.explanation?.questions[0]?.text ?? '', answered: !!card.explanation?.answers?.[0] } : null
	};
};
