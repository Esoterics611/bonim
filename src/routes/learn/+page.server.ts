import type { PageServerLoad } from './$types';
import { isLessonOpen, lessonKey, lessonOpensOn } from '#lib/domain/page.ts';
import type { Course, Reading } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import type { Work } from '#lib/domain/work.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const now = new Date().toISOString();
	const seats = await seatsOf(db, locals.actor, locals.user);
	const groups = [];
	for (const seat of seats) {
		const { cohort } = seat;
		const reading = seat.me ? ((await db.doc(`cohorts/${cohort.id}/reading/${seat.me.userId}`).get()).data() as Reading | undefined) : undefined;
		for (const courseId of cohort.courseIds) {
			const course = (await db.doc(`courses/${courseId}`).get()).data() as Course | undefined;
			if (!course) continue;
			const list = (which: (l: Course['lessons'][number]) => boolean) =>
				course.lessons
					.filter(which)
					.map((l) => {
						const key = l.id ? lessonKey(courseId, l.id) : '';
						return {
							n: l.n,
							title: l.title,
							ship: l.ship,
							href: l.id ? `/learn/${courseId}/${l.id}${seats.length > 1 ? `?cohort=${cohort.id}` : ''}` : null,
							open: !!l.id && isLessonOpen(cohort, courseId, { id: l.id, week: l.week }, now),
							done: !!(key && reading?.done[key]),
							resume: !!(key && reading?.place[key])
						};
					});
			const weeks = Array.from({ length: course.weeks }, (_, i) => ({ n: i + 1, opensOn: lessonOpensOn(cohort, i + 1), lessons: list((l) => l.week === i + 1 && !l.shelf) }));
			// A glossary and the like: after the last week, to look things up in.
			const shelf = list((l) => !!l.shelf);
			if (shelf.length) weeks.push({ n: 0, opensOn: lessonOpensOn(cohort, 1), lessons: shelf });
			// The course's library: חיבורים members published and chose to show here, from every cohort (phase 12).
			const library = (await db.collection('works').where('courseId', '==', courseId).get()).docs
				.map((d) => d.data() as Work)
				.filter((w) => w.on && w.library)
				.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
				.map((w) => ({ link: w.link, title: w.title, author: w.authorName, chapters: w.chapters.length }));
			groups.push({ cohort: { id: cohort.id, name: cohort.name }, guide: seat.guide, member: seat.me?.role === 'member', course: { id: courseId, title: course.title[locals.locale] ?? course.title.en }, weeks, library });
		}
	}
	return { groups };
};
