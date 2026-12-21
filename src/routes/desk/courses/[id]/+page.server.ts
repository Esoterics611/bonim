// One course at the desk: its outline, and a workbench per lesson: the prompt for the AI,
// paste the answer, check it, see it, publish it. Every write is a Command (domain/authoring.ts).

import { error, fail } from '@sveltejs/kit';
import { stringify } from 'yaml';
import type { Actions, PageServerLoad } from './$types';
import { sourceDoc, type LessonSource, type StoredCourse } from '#lib/domain/authoring.ts';
import type { Cohort } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { checkLesson, ownerOnly, readOutline } from '#lib/server/authoring.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';

async function courseOf(id: string, locale: App.Locals['locale']): Promise<StoredCourse> {
	const course = /^[a-z0-9-]{1,64}$/.test(id) ? ((await db.doc(`courses/${id}`).get()).data() as StoredCourse | undefined) : undefined;
	if (!course) error(404, translate(locale, 'error.notFound'));
	return course;
}

export const load: PageServerLoad = async ({ locals, params, url }) => {
	ownerOnly(locals, `/desk/courses/${params.id}`);
	const course = await courseOf(params.id, locals.locale);
	const n = Number(url.searchParams.get('n')) || null;
	const working = n ? course.lessons.find((l) => l.n === n) ?? null : null;
	// The text it was published from, to start again from it.
	const published = working?.id ? (((await db.doc(sourceDoc({ courseId: course.id, id: working.id, locale: 'he' })).get()).data() as LessonSource | undefined) ?? null) : null;
	const cohorts = (await db.collection('cohorts').get()).docs.map((d) => d.data() as Cohort);
	return {
		requestId: newId(),
		course,
		// A course published from the repo has no pasted outline: write one from what is stored.
		outline: course.outline ?? stringify({ id: course.id, title: course.title.he, weeks: course.weeks, for: course.for ?? '', ends_with: course.endsWith ?? '', ...(course.teaches ? { teaches: course.teaches } : {}), lessons: course.lessons.map(({ n, week, title, ship }) => ({ n, week, title, ship })) }),
		working,
		published: published ? { source: published.source, at: published.at } : null,
		cohorts: cohorts.map((c) => ({ id: c.id, name: c.name, has: c.courseIds.includes(course.id) }))
	};
};

export const actions: Actions = {
	outline: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const form = await request.formData();
		const outline = String(form.get('outline') ?? '');
		const { course, problems } = readOutline(outline);
		if (!course) return fail(400, { outline, problems });
		if (course.id !== params.id) return fail(400, { outline, problems: [`The id is "${course.id}". This course's id is "${params.id}" and never changes.`] });
		const ran = await act(locals, form, () => ({ type: 'saveCourse', course, outline }));
		if (isFailed(ran)) return fail(ran.status, { outline, problems: [ran.data.error] });
		return { outlineSaved: true };
	},

	lesson: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const n = Number(form.get('n'));
		const source = String(form.get('source') ?? '');
		const checked = await checkLesson(source, course, n);
		const { lesson } = checked;
		const back = { n, source, problems: checked.problems, shape: checked.shape, preview: checked.preview, removed: checked.removed };
		if (!lesson) return fail(400, back);
		if (form.get('do') !== 'publish') return { ...back, checked: true };
		const ran = await act(locals, form, () => ({ type: 'publishLesson', lesson, source }));
		if (isFailed(ran)) return fail(ran.status, { ...back, problems: [ran.data.error] });
		return { ...back, publishedId: lesson.id };
	},

	addToCohort: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const form = await request.formData();
		const cohortId = String(form.get('cohortId') ?? '');
		if (!/^[A-Za-z0-9-]{1,64}$/.test(cohortId)) return fail(400, { cohortError: translate(locals.locale, 'refused.badInput') });
		const ran = await act(locals, form, () => ({ type: 'addCourseToCohort', cohortId, courseId: params.id }));
		if (isFailed(ran)) return fail(ran.status, { cohortError: ran.data.error });
		return { added: true };
	}
};
