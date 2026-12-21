// Today, for Gate 1: the next live session, and the open lessons not yet read. The rest of
// Today (design/Today.png: build, show, explain, crew goal) comes in phase 9.

import type { PageServerLoad } from './$types';
import { isLessonOpen, lessonKey } from '#lib/domain/page.ts';
import type { Course, LiveSession, Reading } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const now = new Date().toISOString();
	const toRead: { href: string; title: string; course: string; resume: boolean }[] = [];
	let next: { href: string; title: string; startsAt: string; live: boolean } | null = null;
	const many = seats.length > 1;

	for (const { cohort, me } of seats) {
		const q = many ? `?cohort=${cohort.id}` : '';
		const reading = me ? ((await db.doc(`cohorts/${cohort.id}/reading/${me.userId}`).get()).data() as Reading | undefined) : undefined;
		const courses = new Map<string, Course>();
		for (const id of cohort.courseIds) {
			const course = (await db.doc(`courses/${id}`).get()).data() as Course | undefined;
			if (!course) continue;
			courses.set(id, course);
			for (const l of course.lessons) {
				if (!l.id || !isLessonOpen(cohort, id, { id: l.id, week: l.week }, now)) continue;
				const key = lessonKey(id, l.id);
				if (reading?.done[key]) continue;
				const courseName = course.title[locals.locale] ?? course.title.he;
				toRead.push({ href: `/learn/${id}/${l.id}${q}`, title: l.title, course: many ? `${courseName} · ${cohort.name}` : courseName, resume: !!reading?.place[key] });
			}
		}
		// The next session that has not ended: a live one first, then the soonest planned.
		const sessions = (await db.collection(`cohorts/${cohort.id}/live`).where('state', 'in', ['planned', 'live']).get()).docs.map((d) => d.data() as LiveSession);
		for (const s of sessions) {
			const live = s.state === 'live';
			if (!live && Date.parse(s.startsAt) + s.minutes * 60_000 < Date.parse(now)) continue;
			if (next && (next.live || (!live && next.startsAt <= s.startsAt))) continue;
			const title = courses.get(s.courseId)?.lessons.find((l) => l.id === s.lessonId)?.title ?? '';
			next = { href: `/learn/${s.courseId}/${s.lessonId}${q}`, title: many ? `${title} · ${cohort.name}` : title, startsAt: s.startsAt, live };
		}
	}
	return { signedIn: !!locals.actor, toRead: toRead.slice(0, 5), next };
};
