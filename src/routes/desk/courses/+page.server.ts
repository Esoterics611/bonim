// The owner's courses: every course, and a new one from an outline (courses/STRUCTURE.md),
// usually written by an AI from the planning prompt (courses/PROMPTS.md).

import { ask, materialOf } from '#lib/server/ai.ts';
import { planCoursePrompt } from '#lib/config/prompts.ts';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Command } from '#lib/domain/commands.ts';
import { Refused, type Course } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { ownerOnly, readOutline } from '#lib/server/authoring.ts';
import { newId, REQUEST_ID, runCommand } from '#lib/server/commands.ts';
import { courseDirs, readCourseDir } from '#lib/server/courses.ts';
import { db } from '#lib/server/firebase.ts';

export const load: PageServerLoad = async ({ locals }) => {
	ownerOnly(locals, '/desk/courses');
	const courses = (await db.collection('courses').get()).docs.map((d) => d.data() as Course);
	// The courses in the code (courses/ in the repo), to publish with the server's own key.
	const fromCode = courseDirs().map((id) => {
		const { course, lessons, problems } = readCourseDir(id);
		return { id, title: course.title.he, pages: new Set(lessons.map((l) => l.id)).size, problems: problems.length };
	});
	return {
		requestId: newId(),
		fromCode,
		courses: courses
			.map((c) => ({ id: c.id, title: c.title.he ?? c.title.en, listed: c.lessons.length, published: c.lessons.filter((l) => l.id).length }))
			.sort((a, b) => a.title.localeCompare(b.title))
	};
};

export const actions: Actions = {
	// Publish a course from the code: its outline, then every lesson file, through the same commands
	// as the desk. What `npm run course:publish` does, without a key on anyone's computer.
	fromCode: async ({ locals, request }) => {
		ownerOnly(locals, '/desk/courses');
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const requestId = String(form.get('requestId') ?? '');
		if (!courseDirs().includes(id) || !REQUEST_ID.test(requestId) || requestId.length > 56) return fail(400, { codeId: id, codeProblems: [translate(locals.locale, 'refused.badInput')] });
		const { course, lessons, problems, sources, outline } = readCourseDir(id);
		if (problems.length) return fail(400, { codeId: id, codeProblems: problems.slice(0, 20).map((p) => `${p.file}:${p.line || 1}  ${p.message}`) });
		// Hebrew first: its title is the one the outline lists.
		const ordered = [...lessons].sort((a, b) => a.n - b.n || (a.locale === 'he' ? -1 : 1));
		const commands: Command[] = [
			{ type: 'saveCourse', course, outline },
			...ordered.map((lesson): Command => ({ type: 'publishLesson', lesson, source: sources[`${lesson.id}_${lesson.locale}`] ?? '' }))
		];
		try {
			// One request id per step, so pressing twice does each step once.
			for (const [i, cmd] of commands.entries()) await runCommand(db, locals.actor!, `${requestId}-${i}`, cmd);
		} catch (e) {
			if (e instanceof Refused) return fail(403, { codeId: id, codeProblems: [translate(locals.locale, e.key, e.vars)] });
			throw e;
		}
		return { codeId: id, codePublished: new Set(lessons.map((l) => l.id)).size };
	},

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
	},

	// The planning prompt runs on the server with the owner's key; the outline comes back checked, not saved.
	plan: async ({ locals, request }) => {
		ownerOnly(locals, '/desk/courses');
		const form = await request.formData();
		const material = await materialOf(form);
		if (typeof material === 'string') return fail(400, { aiFailure: material });
		if (!material.text && !material.pdf) return fail(400, { aiFailure: 'noSource' });
		const answer = await ask(planCoursePrompt(), material);
		if ('failure' in answer) return fail(502, { aiFailure: answer.failure });
		const outline = answer.text;
		const { course, problems } = readOutline(outline);
		if (!course) return { outline, problems, aiWrote: true };
		if ((await db.doc(`courses/${course.id}`).get()).exists) return { outline, problems: [`A course with the id "${course.id}" is already here. Change the id in the first line.`], aiWrote: true };
		return { outline, checked: true, title: course.title.he, lessons: course.lessons.length, aiWrote: true };
	}
};
