// One course at the desk: its outline, and a workbench per lesson: the prompt for the AI,
// paste the answer, check it, see it, publish it. Every write is a Command (domain/authoring.ts).

import { error, fail } from '@sveltejs/kit';
import { stringify } from 'yaml';
import type { Actions, PageServerLoad } from './$types';
import { faceText, readFace } from '#lib/domain/face.ts';
import { sourceDoc, type LessonSource, type StoredCourse } from '#lib/domain/authoring.ts';
import type { Cohort } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { fixLessonPrompt, writeLessonPrompt } from '#lib/config/prompts.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { ask, materialOf } from '#lib/server/ai.ts';
import { fillSources } from '#lib/server/library.ts';
import { checkLesson, ownerOnly, readOutline, type CheckedLesson } from '#lib/server/authoring.ts';
import { triesOf } from '#lib/domain/path.ts';
import { lessonsOf } from '#lib/server/kept-lessons.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';

async function courseOf(id: string, locale: App.Locals['locale']): Promise<StoredCourse> {
	const course = /^[a-z0-9-]{1,64}$/.test(id) ? ((await db.doc(`courses/${id}`).get()).data() as StoredCourse | undefined) : undefined;
	if (!course) error(404, translate(locale, 'error.notFound'));
	return course;
}

/** The outline as text, written from what is stored. */
const outlineOf = (course: StoredCourse) =>
	stringify({ id: course.id, title: course.title.he, ...(course.field ? { field: course.field } : {}), ...(course.language ? { language: course.language } : {}), weeks: course.weeks, for: course.for ?? '', ends_with: course.endsWith ?? '', ...(course.teaches ? { teaches: course.teaches } : {}), ...(course.face ? { face: faceText(course.face) } : {}), lessons: course.lessons.map(({ n, week, title, ship, shelf }) => (shelf ? { n, week, title, shelf } : { n, week, title, ship })), ...(course.workshops ? { workshops: course.workshops } : {}) });

async function sectionsOf(course: StoredCourse) {
	const pages = await lessonsOf(db, course.id);
	const now = course.face?.open?.split('/')[0];
	return course.lessons
		.filter((l) => l.id && !l.shelf && (l.n <= 2 || l.id === now))
		.flatMap((l) => {
			const page = pages.find((p) => p.id === l.id && p.locale === 'he') ?? pages.find((p) => p.id === l.id);
			return page ? triesOf(page).map((t) => ({ key: `${page.id}/${t.at}`, title: t.title, lesson: `${l.n}` })) : [];
		});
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
		// What can be opened to anyone: the first two lessons' sections, and the one that is.
		sections: await sectionsOf(course),
		// A course published from the repo has no pasted outline: write one from what is stored.
		outline: course.outline ?? outlineOf(course),
		working,
		published: published ? { source: published.source, at: published.at } : null,
		cohorts: cohorts.map((c) => ({ id: c.id, name: c.name, has: c.courseIds.includes(course.id) }))
	};
};

/** What the workbench shows after a check. */
const backOf = (n: number, source: string, c: CheckedLesson) => ({ n, source, problems: c.problems, shape: c.shape, preview: c.preview, removed: c.removed });

/** Empty sources filled from the open library first, so their words are checked and stored with the lesson. */
async function checkFilled(text: string, course: StoredCourse, n: number): Promise<{ source: string; checked: CheckedLesson }> {
	const filled = await fillSources(text);
	const checked = await checkLesson(filled.md, course, n);
	return { source: filled.md, checked: { ...checked, problems: [...filled.problems, ...checked.problems.filter((p) => !/has no words/.test(p) || !filled.problems.length)] } };
}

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

	// The field and the workshops, chosen from a form. It writes the same outline the text box holds.
	shape: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const [ids, titles, makes, seats, opens] = ['id', 'title', 'makes', 'seats', 'opensAfter'].map((k) => form.getAll(`w-${k}`).map((v) => String(v).trim()));
		const rows = titles.flatMap((title, i) => {
			const lessons = course.lessons.filter((l) => form.get(`l-${l.n}`) === String(i)).map((l) => l.n);
			if (!title && !lessons.length) return [];
			const was = course.workshops?.find((w) => w.id === ids[i]);
			const after = Number(opens[i]);
			return [{ ...was, id: was?.id ?? `w${lessons[0] ?? i + 1}-${newId().slice(0, 4).toLowerCase()}`, title, makes: makes[i], lessons, ...(Number(seats[i]) ? { seats: Number(seats[i]) } : {}), opensAfter: after > 0 ? after : undefined }];
		});
		const workshops = rows.map(({ opensAfter, ...w }) => (opensAfter ? { ...w, opensAfter } : w));
		const { workshops: _w, ...rest } = course;
		const outline = outlineOf({ ...rest, field: String(form.get('field')) as StoredCourse['field'], ...(workshops.length ? { workshops } : {}) } as StoredCourse);
		const { course: next, problems } = readOutline(outline);
		if (!next) return fail(400, { shapeProblems: problems });
		const ran = await act(locals, form, () => ({ type: 'saveCourse', course: next, outline }));
		if (isFailed(ran)) return fail(ran.status, { shapeProblems: [ran.data.error] });
		return { shaped: true };
	},

	// What it shows before anyone joins. Written into the same outline; its drawing stays as it is.
	face: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const said = (k: string) => String(form.get(k) ?? '').trim();
		const parts = Object.fromEntries((course.workshops ?? []).flatMap((w) => (said(`part-${w.id}`) ? [[w.id, said(`part-${w.id}`)]] : [])));
		const read = readFace({ ...(course.face ? faceText(course.face) : {}), question: said('question'), about: said('about'), hold: said('hold'), hold_line: said('hold_line'), needs: said('needs'), hours: said('hours'), open: said('open'), tone: said('tone') || undefined, parts });
		if ('problems' in read) return fail(400, { faceProblems: read.problems });
		const outline = outlineOf({ ...course, face: read.face });
		const { course: next, problems } = readOutline(outline);
		if (!next) return fail(400, { faceProblems: problems });
		const ran = await act(locals, form, () => ({ type: 'saveCourse', course: next, outline }));
		if (isFailed(ran)) return fail(ran.status, { faceProblems: [ran.data.error] });
		return { faced: true };
	},

	lesson: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const n = Number(form.get('n'));
		const { source, checked } = await checkFilled(String(form.get('source') ?? ''), course, n);
		const { lesson } = checked;
		const back = backOf(n, source, checked);
		if (!lesson) return fail(400, back);
		if (form.get('do') !== 'publish') return { ...back, checked: true };
		const ran = await act(locals, form, () => ({ type: 'publishLesson', lesson, source }));
		if (isFailed(ran)) return fail(ran.status, { ...back, problems: [ran.data.error] });
		return { ...back, publishedId: lesson.id };
	},

	// The lesson prompt runs on the server with the owner's key; the answer is checked, not published.
	write: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const n = Number(form.get('n'));
		if (!course.lessons.some((l) => l.n === n)) return fail(400, { n, aiFailure: 'failed' });
		const material = await materialOf(form);
		if (typeof material === 'string') return fail(400, { n, aiFailure: material });
		if (!material.text && !material.pdf) return fail(400, { n, aiFailure: 'noSource' });
		const answer = await ask(writeLessonPrompt(course, n), material);
		if ('failure' in answer) return fail(502, { n, aiFailure: answer.failure });
		const wrote = await checkFilled(answer.text, course, n);
		return { ...backOf(n, wrote.source, wrote.checked), checked: true, aiWrote: true };
	},

	// One line from the owner, and the checker's problems, sent back with the file.
	change: async ({ locals, request, params }) => {
		ownerOnly(locals, `/desk/courses/${params.id}`);
		const course = await courseOf(params.id, locals.locale);
		const form = await request.formData();
		const n = Number(form.get('n'));
		const source = String(form.get('source') ?? '');
		const change = String(form.get('change') ?? '').trim().slice(0, 500);
		const before = await checkLesson(source, course, n);
		if (!change && !before.problems.length) return fail(400, { ...backOf(n, source, before), aiFailure: 'noChange' });
		const answer = await ask(fixLessonPrompt(source, before.problems, change));
		if ('failure' in answer) return fail(502, { ...backOf(n, source, before), change, aiFailure: answer.failure });
		const changed = await checkFilled(answer.text, course, n);
		return { ...backOf(n, changed.source, changed.checked), checked: true, aiWrote: true };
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
