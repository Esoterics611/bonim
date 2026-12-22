// The desk's course workshop: read pasted outlines and lessons the same way course:check reads
// the repo, and show the owner what is wrong, the shape, and the page before it is published.

import { error, redirect } from '@sveltejs/kit';
import { parse } from 'yaml';
import { lessonDoc } from '#lib/domain/authoring.ts';
import { parseCourse } from '#lib/domain/course.ts';
import type { Play } from '#lib/domain/play.ts';
import { lessonShape, parseLesson, planPublish, type LessonShape } from '#lib/domain/lesson.ts';
import type { Course, Lesson } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from './firebase.ts';
import { renderBlock } from './render.ts';

/** Pasted text is capped: a lesson is a few thousand words. */
export const MAX_TEXT = 100_000;

export function ownerOnly(locals: App.Locals, back: string): void {
	if (!locals.actor) redirect(303, `/sign-in?next=${back}`);
	if (!locals.actor.owner) error(403, translate(locals.locale, 'refused.notOwner'));
}

export const problemsOf = (errors: { line: number; message: string }[]) => errors.map((e) => (e.line ? `Line ${e.line}: ${e.message}` : e.message));

export function readOutline(text: string): { course: Course; problems: [] } | { course: null; problems: string[] } {
	if (text.length > MAX_TEXT) return { course: null, problems: ['The outline is too long.'] };
	const r = parseCourse(text, parse);
	return r.ok ? { course: r.course, problems: [] } : { course: null, problems: problemsOf(r.errors) };
}

export interface PreviewBlock {
	id: string;
	kind: string;
	html: string;
	on?: string;
	/** A tool, to try in the preview. */
	play?: Play;
}

export interface CheckedLesson {
	lesson: Lesson | null;
	problems: string[];
	shape: LessonShape | null;
	preview: PreviewBlock[];
	/** Blocks in the published version that this one drops. */
	removed: string[];
}

/** Check a pasted lesson for one course and lesson number, as the members' page will need it. */
export async function checkLesson(source: string, course: Course, n: number): Promise<CheckedLesson> {
	const none = (problems: string[]): CheckedLesson => ({ lesson: null, problems, shape: null, preview: [], removed: [] });
	if (!source.trim()) return none(['Paste the lesson file first.']);
	if (source.length > MAX_TEXT) return none(['The lesson is too long.']);
	const r = parseLesson(source, { imageExists: () => false, parseYaml: parse });
	if (!r.ok) {
		const problems = problemsOf(r.errors);
		if (/!\[[^\]]*\]\(/.test(source)) problems.push('Pictures cannot be added at the desk yet: take the picture lines out, or publish this lesson from the repo.');
		return none(problems);
	}
	const { lesson } = r;
	if (lesson.courseId !== course.id || lesson.n !== n) {
		return none([`The file says course: ${lesson.courseId} and n: ${lesson.n}. This is lesson ${n} of ${course.id}.`]);
	}
	if (lesson.locale !== 'he') return none(['locale must be he: lessons are written in Hebrew.']);
	const previous = (await db.doc(lessonDoc(lesson)).get()).data() as Lesson | undefined;
	return {
		lesson,
		problems: [],
		shape: lessonShape(lesson),
		preview: lesson.blocks.map((b) => ({ id: b.id, kind: b.kind, html: renderBlock(b, course.id), ...(b.play ? { play: b.play } : {}), ...(b.on ? { on: b.on } : {}) })),
		removed: planPublish(previous, lesson, []).removed
	};
}
