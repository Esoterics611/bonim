// The cohort's summary (phase 17): who finished (published their חיבור), the works, and per
// lesson what members said, so the owner improves each lesson for the next cohort. A plain
// list, no charts (SCOPE.md). Guides of the cohort and the owner.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { feedbackByLesson, finished, type LessonFeedback } from '#lib/domain/finish.ts';
import type { Cohort, Course, Member } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const id = url.searchParams.get('c') ?? '';
	const cohort = /^[A-Za-z0-9-]{1,128}$/.test(id) ? ((await db.doc(`cohorts/${id}`).get()).data() as Cohort | undefined) : undefined;
	if (!cohort) error(404, translate(locals.locale, 'error.notFound'));
	const me = (await db.doc(`cohorts/${cohort.id}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	if (!locals.actor.owner && !(me?.active && me.role !== 'member')) error(403, translate(locals.locale, 'refused.notGuide'));

	const [members, works, said, courses] = await Promise.all([
		db.collection(`cohorts/${cohort.id}/members`).get(),
		db.collection('works').where('cohortId', '==', cohort.id).get(),
		db.collection(`cohorts/${cohort.id}/lessonFeedback`).get(),
		Promise.all(cohort.courseIds.map(async (cid) => (await db.doc(`courses/${cid}`).get()).data() as Course | undefined))
	]);
	const workOf = new Map(works.docs.map((d) => d.data() as Work).map((w) => [w.userId, w]));
	const people = members.docs
		.map((d) => d.data() as Member)
		.filter((m) => m.active && m.role === 'member')
		.map((m) => {
			const w = workOf.get(m.userId);
			return { name: m.name, done: finished(w), work: w && finished(w) ? { title: w.title, link: w.link, chapters: w.chapters.length } : null };
		})
		.sort((a, b) => Number(b.done) - Number(a.done) || a.name.localeCompare(b.name));
	const by = feedbackByLesson(said.docs.map((d) => d.data() as LessonFeedback));
	return {
		owner: locals.actor.owner,
		cohort: { id: cohort.id, name: cohort.name },
		people,
		courses: courses
			.filter((c): c is Course => !!c)
			.map((c) => ({
				id: c.id,
				title: c.title.he ?? c.title.en,
				lessons: c.lessons
					.filter((l) => l.id)
					.map((l) => ({ n: l.n, title: l.title, said: by.get(l.id!) ?? { lines: [], yes: 0, partly: 0, no: 0 } }))
			}))
	};
};
