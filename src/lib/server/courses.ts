// Reads a course from courses/<id>/: course.yaml and one Markdown file per lesson per
// language (`01-name.he.md` in Hebrew; `01-name.md` in English, optional). Used by course:check,
// course:publish and the demo cohort. The desk reads pasted outlines and lessons the same way.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { linkLessons, parseCourse } from '#lib/domain/course.ts';
import { compareLocales, parseLesson, type LessonError } from '#lib/domain/lesson.ts';
import type { Course, Lesson, Locale } from '#lib/domain/types.ts';

export interface FileProblem extends LessonError {
	file: string;
}

export interface ReadCourse {
	course: Course;
	lessons: Lesson[];
	problems: FileProblem[];
	/** Lessons whose status is still draft, as `file`. Publishing them is allowed. */
	drafts: string[];
	/** Each lesson's file as written, by `<id>_<locale>`: kept with the published lesson. */
	sources: Record<string, string>;
	/** course.yaml as written. */
	outline: string;
}

/** Every lesson file of the course, checked, with the listing linked to the pages that exist. */
export function readCourseDir(id: string, root = 'courses'): ReadCourse {
	const dir = join(root, id);
	const yamlFile = join(dir, 'course.yaml');
	const outlineText = readFileSync(yamlFile, 'utf8');
	const outline = parseCourse(outlineText, parse);
	const sources: Record<string, string> = {};
	const problems: FileProblem[] = outline.ok ? [] : outline.errors.map((e) => ({ file: yamlFile, ...e }));
	const raw: Course = outline.ok ? outline.course : { id, title: { he: id, en: id }, weeks: 1, lessons: [] };
	const drafts: string[] = [];
	if (outline.ok && raw.id !== id) problems.push({ file: yamlFile, line: 1, message: `The id is "${raw.id}" but the folder is "${id}".` });

	const lessonDir = join(dir, 'lessons');
	const files = existsSync(lessonDir) ? readdirSync(lessonDir).filter((f) => f.endsWith('.md')).sort() : [];
	const imageExists = (src: string) => existsSync(join(lessonDir, src));
	// Pictures are untrusted too. Only these kinds, and a drawing with no script or link in it.
	if (existsSync(join(lessonDir, 'img'))) {
		for (const name of readdirSync(join(lessonDir, 'img'))) {
			const file = join(lessonDir, 'img', name);
			if (!/\.(png|jpe?g|webp|svg)$/i.test(name)) problems.push({ file, line: 0, message: 'Pictures are png, jpg, webp or svg.' });
			else if (name.endsWith('.svg') && /<script|\son\w+\s*=|href\s*=|<foreignObject|<iframe/i.test(readFileSync(file, 'utf8'))) {
				problems.push({ file, line: 0, message: 'A drawing may not hold scripts, event handlers, links or embedded pages.' });
			}
		}
	}
	const lessons: Lesson[] = [];
	const byId = new Map<string, Partial<Record<Locale, { lesson: Lesson; file: string }>>>();

	for (const name of files) {
		const file = join(lessonDir, name);
		const text = readFileSync(file, 'utf8');
		const result = parseLesson(text, { imageExists, parseYaml: parse });
		if (!result.ok) {
			problems.push(...result.errors.map((e) => ({ file, ...e })));
			continue;
		}
		const { lesson } = result;
		const expected: Locale = name.endsWith('.he.md') ? 'he' : 'en';
		if (lesson.locale !== expected) problems.push({ file, line: 0, message: `The file name says ${expected} but locale is ${lesson.locale}.` });
		if (lesson.courseId !== id) problems.push({ file, line: 0, message: `course is "${lesson.courseId}" but the folder is "${id}".` });
		const listed = raw.lessons.find((l) => l.n === lesson.n);
		if (!listed) problems.push({ file, line: 0, message: `course.yaml lists no lesson ${lesson.n}.` });
		else if (listed.week !== lesson.week) problems.push({ file, line: 0, message: `course.yaml puts lesson ${lesson.n} in week ${listed.week}, the file in week ${lesson.week}.` });
		else if (lesson.locale === 'he' && listed.title !== lesson.title) problems.push({ file, line: 0, message: `The title differs from course.yaml: "${listed.title}".` });
		const pair = byId.get(lesson.id) ?? {};
		if (pair[lesson.locale]) problems.push({ file, line: 0, message: `Lesson "${lesson.id}" in ${lesson.locale} is also in ${pair[lesson.locale]!.file}.` });
		pair[lesson.locale] = { lesson, file };
		byId.set(lesson.id, pair);
		if (result.status === 'draft') drafts.push(file);
		lessons.push(lesson);
		sources[`${lesson.id}_${lesson.locale}`] = text;
	}

	for (const pair of byId.values()) {
		// Hebrew is the language of the network. An English file is optional, and must match the Hebrew one.
		if (pair.en && pair.he) problems.push(...compareLocales(pair.en.lesson, pair.he.lesson).map((message) => ({ file: pair.he!.file, line: 0, message })));
	}

	// The section anyone may read is one that exists.
	const free = raw.face?.open?.split('/');
	if (free && !lessons.some((l) => l.id === free[0] && l.blocks.some((b) => b.kind === 'portion' && b.id === free[1]))) problems.push({ file: yamlFile, line: 1, message: `face.open is "${raw.face!.open}", and no lesson has that section.` });

	return { course: linkLessons(raw, lessons), lessons, problems, drafts, sources, outline: outlineText };
}

/** The courses kept in the repo: a folder in courses/ with a course.yaml. */
export function courseDirs(root = 'courses'): string[] {
	return existsSync(root) ? readdirSync(root).filter((d) => /^[a-z0-9-]+$/.test(d) && existsSync(join(root, d, 'course.yaml'))).sort() : [];
}

/** Where a lesson is stored: one document per language. */
export const lessonPath = (l: Pick<Lesson, 'courseId' | 'id' | 'locale'>) => `courses/${l.courseId}/lessons/${l.id}_${l.locale}`;
