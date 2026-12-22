import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Cohort, Course, KeptQuestion, Member, PageNote } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { readLesson } from '#lib/server/lessons.ts';
import { renderBlock } from '#lib/server/render.ts';

// The course as pages the cohort holds (phase 10, design/before/Print.png): the text in the middle, the
// guide's notes on one side and kept questions on the other, next to their paragraph. A guide of
// the cohort opens it from the desk and prints it, or saves it as a PDF, from the browser.
// ?lesson=<id> is one lesson as a handout. ?copies=all makes one copy for each member, with their
// name at the foot of every page.
export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const cid = url.searchParams.get('c') ?? '';
	if (!/^[A-Za-z0-9-]{1,128}$/.test(cid)) error(404, 'not found');
	const [co, me, cs] = await Promise.all([db.doc(`cohorts/${cid}`).get(), db.doc(`cohorts/${cid}/members/${locals.actor.uid}`).get(), db.doc(`courses/${params.course}`).get()]);
	const cohort = co.data() as Cohort | undefined;
	const course = cs.data() as Course | undefined;
	const member = me.data() as Member | undefined;
	if (!cohort || !course || !cohort.courseIds.includes(course.id)) error(404, 'not found');
	if (!locals.actor.owner && !(member?.active && member.role !== 'member')) error(403, 'guides only');

	const only = url.searchParams.get('lesson');
	const listed = course.lessons.filter((l) => l.id && (!only || l.id === only)).sort((a, b) => a.n - b.n);
	const [found, notes, kept, people] = await Promise.all([
		Promise.all(listed.map((l) => readLesson(db, course.id, l.id!, 'he'))),
		db.collection(`cohorts/${cid}/pageNotes`).where('courseId', '==', course.id).get(),
		db.collection(`courses/${course.id}/kept`).get(),
		url.searchParams.get('copies') === 'all' ? db.collection(`cohorts/${cid}/members`).get() : null
	]);
	const pageNotes = notes.docs.map((d) => d.data() as PageNote);
	const keptQs = kept.docs.map((d) => d.data() as KeptQuestion).sort((a, b) => a.at.localeCompare(b.at));

	const lessons = found
		.filter((f) => f !== null)
		.map(({ lesson }) => {
			const shown = lesson.blocks.filter((b) => b.kind !== 'guide' && b.kind !== 'part'); // a workshop's pieces are never printed for all
			const first = shown[0]?.id;
			const at = (id: string | undefined) => (id && shown.some((b) => b.id === id) ? id : first);
			const rows = shown.map((b) => ({
				id: b.id,
				kind: b.kind,
				html: renderBlock(b, course.id).replace(' loading="lazy"', ''),
				notes: [
					...lesson.blocks.filter((g) => g.kind === 'guide' && at(g.on) === b.id && !lesson.blocks.some((p) => p.id === g.on && p.kind === 'part')).map((g) => ({ who: null as string | null, body: g.md })),
					...pageNotes.filter((n) => n.lessonId === lesson.id && at(n.blockId) === b.id).map((n) => ({ who: n.authorName as string | null, body: n.body }))
				],
				// Only what a guide kept; the asker's name only if they agreed (KeptQuestion keeps it only then).
				questions: keptQs.filter((q) => q.lessonId === lesson.id && at(q.blockId) === b.id).map((q) => ({ who: q.authorName ?? null, body: q.body, answers: q.answers }))
			}));
			return { id: lesson.id, n: lesson.n, week: lesson.week, title: lesson.title, locale: lesson.locale, ship: lesson.ship, explain: lesson.explain, hasShip: shown.some((b) => b.kind === 'ship'), rows };
		});

	const copies = people
		? people.docs
				.map((d) => d.data() as Member)
				.filter((m) => m.active && m.role === 'member')
				.map((m) => m.name)
				.sort((a, b) => a.localeCompare(b, 'he'))
		: [];
	return {
		course: { id: course.id, title: course.title.he ?? course.title.en },
		cohort: { id: cohort.id, name: cohort.name, startsOn: cohort.startsOn },
		handout: !!only,
		lessons,
		// One unnamed copy, or one for each member.
		copies: copies.length ? copies : [null]
	};
};
