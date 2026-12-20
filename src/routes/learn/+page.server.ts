import type { PageServerLoad } from './$types';
import { isLessonOpen, lessonKey, lessonOpensOn } from '#lib/domain/page.ts';
import type { Course, Reading } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';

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
			const weeks = Array.from({ length: course.weeks }, (_, i) => ({
				n: i + 1,
				opensOn: lessonOpensOn(cohort, i + 1),
				lessons: course.lessons
					.filter((l) => l.week === i + 1)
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
					})
			}));
			groups.push({ cohort: { id: cohort.id, name: cohort.name }, guide: seat.guide, course: { id: courseId, title: course.title[locals.locale] ?? course.title.en }, weeks });
		}
	}
	return { groups };
};
