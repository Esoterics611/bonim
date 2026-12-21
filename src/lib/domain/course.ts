// A course outline: course.yaml in the repo, or the same text pasted at the desk.
// Pure: the YAML parser is passed in. The shape is in courses/STRUCTURE.md.

import type { Course, CourseLesson, Locale } from './types.ts';
import type { LessonError } from './lesson.ts';

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type CourseResult = { ok: true; course: Course } | { ok: false; errors: LessonError[] };

export function parseCourse(source: string, parseYaml: (s: string) => unknown): CourseResult {
	const errors: LessonError[] = [];
	const lines = source.replace(/\r\n?/g, '\n').split('\n');
	const lineOf = (key: string) => Math.max(1, lines.findIndex((l) => l.startsWith(`${key}:`)) + 1);
	const fail = (line: number, message: string) => errors.push({ line, message });

	let raw: Record<string, unknown>;
	try {
		raw = (parseYaml(source) ?? {}) as Record<string, unknown>;
	} catch (e) {
		return { ok: false, errors: [{ line: 1, message: `This is not valid YAML: ${(e as Error).message}` }] };
	}
	if (typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, errors: [{ line: 1, message: 'The outline is a list of keys: id, title, weeks, for, ends_with, lessons.' }] };

	const text = (key: string, need = true) => {
		const v = raw[key];
		if (typeof v === 'string' && v.trim()) return v.trim();
		if (need) fail(lineOf(key), `${key} is missing.`);
		return undefined;
	};
	const id = text('id') ?? '';
	if (id && !ID.test(id)) fail(lineOf('id'), `The id "${id}" must be small letters, digits and hyphens.`);

	// One title (Hebrew), or one per language.
	let title: Record<Locale, string> = { he: '', en: '' };
	const t = raw.title;
	if (typeof t === 'string' && t.trim()) title = { he: t.trim(), en: t.trim() };
	else if (t && typeof t === 'object' && typeof (t as Record<string, unknown>).he === 'string') {
		const he = String((t as Record<string, unknown>).he).trim();
		const en = typeof (t as Record<string, unknown>).en === 'string' ? String((t as Record<string, unknown>).en).trim() : he;
		title = { he, en: en || he };
	} else fail(lineOf('title'), 'title is missing.');

	const weeks = raw.weeks;
	if (!Number.isInteger(weeks) || (weeks as number) < 1 || (weeks as number) > 52) fail(lineOf('weeks'), 'weeks must be a whole number from 1 to 52.');
	const forWhom = text('for');
	const endsWith = text('ends_with');
	const teaches = text('teaches', false);

	const lessons: CourseLesson[] = [];
	const list = raw.lessons;
	if (!Array.isArray(list) || !list.length) fail(lineOf('lessons'), 'lessons is missing: one line per lesson, with n, week, title and ship.');
	else {
		const seen = new Set<number>();
		list.forEach((item, i) => {
			const l = (item ?? {}) as Record<string, unknown>;
			const at = lineOf('lessons') + 1 + i;
			const n = l.n;
			const week = l.week;
			const where = `Lesson ${i + 1} in the list`;
			if (!Number.isInteger(n) || (n as number) < 1) return fail(at, `${where}: n must be a whole number above 0.`);
			if (seen.has(n as number)) return fail(at, `Lesson ${n} is listed twice.`);
			seen.add(n as number);
			if (!Number.isInteger(week) || (week as number) < 1 || (Number.isInteger(weeks) && (week as number) > (weeks as number))) {
				return fail(at, `Lesson ${n}: week must be from 1 to ${Number.isInteger(weeks) ? weeks : 'weeks'}.`);
			}
			if (typeof l.title !== 'string' || !l.title.trim()) return fail(at, `Lesson ${n}: title is missing.`);
			if (typeof l.ship !== 'string' || !l.ship.trim()) return fail(at, `Lesson ${n}: ship is missing: the one thing the member makes and shows.`);
			lessons.push({ n: n as number, week: week as number, title: l.title.trim(), ship: l.ship.trim() });
		});
		lessons.sort((a, b) => a.n - b.n);
	}

	if (errors.length) return { ok: false, errors: errors.sort((a, b) => a.line - b.line) };
	return {
		ok: true,
		course: { id, title, weeks: weeks as number, lessons, for: forWhom, endsWith, ...(teaches ? { teaches } : {}) }
	};
}

/** Link the outline to the lesson pages that exist, and keep each listed title in step with its page. */
export function linkLessons(course: Course, pages: { id: string; n: number; title: string; locale: Locale }[]): Course {
	return {
		...course,
		lessons: course.lessons.map((l) => {
			const mine = pages.filter((p) => p.n === l.n);
			const page = mine.find((p) => p.locale === 'he') ?? mine[0];
			return page ? { ...l, id: page.id, title: page.locale === 'he' ? page.title : l.title } : l;
		})
	};
}
