// The owner's courses: every course, and a new one from an outline (courses/STRUCTURE.md),
// usually written by an AI from the planning prompt (courses/PROMPTS.md).

import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Course } from '#lib/domain/types.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { ownerOnly, readOutline } from '#lib/server/authoring.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';

export const load: PageServerLoad = async ({ locals }) => {
	ownerOnly(locals, '/desk/courses');
	const courses = (await db.collection('courses').get()).docs.map((d) => d.data() as Course);
	return {
		requestId: newId(),
		courses: courses
			.map((c) => ({ id: c.id, title: c.title.he ?? c.title.en, listed: c.lessons.length, published: c.lessons.filter((l) => l.id).length }))
			.sort((a, b) => a.title.localeCompare(b.title))
	};
};

export const actions: Actions = {
	outline: async ({ locals, request }) => {
		ownerOnly(locals, '/desk/courses');
		const form = await request.formData();
		const outline = String(form.get('outline') ?? '');
		const { course, problems } = readOutline(outline);
		if (!course) return fail(400, { outline, problems });
		if ((await db.doc(`courses/${course.id}`).get()).exists) {
			return fail(400, { outline, problems: [`A course with the id "${course.id}" is already here. Open it to change its outline, or choose another id.`] });
		}
		if (form.get('do') !== 'save') return { outline, checked: true, title: course.title.he, lessons: course.lessons.length };
		const ran = await act(locals, form, () => ({ type: 'saveCourse', course, outline }));
		if (isFailed(ran)) return fail(ran.status, { outline, problems: [ran.data.error] });
		redirect(303, `/desk/courses/${course.id}`);
	}
};
