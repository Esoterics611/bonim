import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { linkLessons, parseCourse } from './course.ts';

const OUTLINE = `id: letters
title: חכמת הצירוף
field: write
weeks: 2
for: מי שרוצה להבין
ends_with: דף באוויר
lessons:
  - { n: 1, week: 1, title: שערים, ship: מאגר }
  - { n: 2, week: 2, title: 'בתים, ומלים', ship: תוכנה }
`;

describe('a course outline', () => {
	it('reads the outline, with one Hebrew title for both languages', () => {
		const r = parseCourse(OUTLINE, parse);
		if (!r.ok) throw new Error(JSON.stringify(r.errors));
		expect(r.course.title).toEqual({ he: 'חכמת הצירוף', en: 'חכמת הצירוף' });
		expect(r.course.lessons.map((l) => l.title)).toEqual(['שערים', 'בתים, ומלים']);
		expect(r.course.endsWith).toBe('דף באוויר');
	});

	it('says what is wrong, with the line', () => {
		const r = parseCourse(OUTLINE.replace('weeks: 2', 'weeks: 1').replace('ship: מאגר', 'ship: ""'), parse);
		expect(r.ok).toBe(false);
		if (r.ok) return;
		expect(r.errors.map((e) => e.message)).toEqual(['Lesson 1: ship is missing: the one thing the member makes and shows.', 'Lesson 2: week must be from 1 to 1.']);
		expect(r.errors[0].line).toBe(8);
	});

	it('links a lesson to its page and takes the Hebrew page title', () => {
		const r = parseCourse(OUTLINE, parse);
		if (!r.ok) throw new Error();
		const linked = linkLessons(r.course, [{ id: 'gates', n: 1, title: 'רל"א שערים', locale: 'he' }]);
		expect(linked.lessons[0]).toMatchObject({ id: 'gates', title: 'רל"א שערים' });
		expect(linked.lessons[1].id).toBeUndefined();
	});

	it('groups lessons into workshops, and says what is wrong with a group', () => {
		const good = parseCourse(`${OUTLINE}workshops:\n  - { id: pages, title: דפים, makes: דף, lessons: [1, 2], opensAfter: 3 }\n`, parse);
		if (!good.ok) throw new Error(JSON.stringify(good.errors));
		expect(good.course).toMatchObject({ field: 'write', workshops: [{ id: 'pages', lessons: [1, 2], opensAfter: 3 }] });
		const wrong = (rows: string) => {
			const r = parseCourse(`${OUTLINE}workshops:\n${rows}`, parse);
			return r.ok ? [] : r.errors.map((e) => `${e.line}: ${e.message}`);
		};
		expect(wrong('  - { id: a, title: א, makes: דף, lessons: [1, 5] }\n')).toEqual(['11: Workshop "a": there is no lesson 5 in this course.']);
		expect(wrong('  - { id: a, title: א, makes: דף, lessons: [1] }\n')).toEqual(['10: No workshop holds lesson 2. Every lesson belongs to one.']);
		expect(wrong('  - { id: a, title: א, makes: דף, lessons: [1, 2] }\n  - { id: b, title: ב, makes: דף, lessons: [2] }\n')).toEqual(['12: Lesson 2 is in two workshops: "a" and "b".']);
	});

	it('refuses a course with no field, or one it does not know', () => {
		const r = parseCourse(OUTLINE.replace('field: write', 'field: magic'), parse);
		expect(r.ok ? [] : r.errors.map((e) => e.message)).toEqual(['field is "magic". It must be one of stat, phys, econ, law, code, hist, write.']);
		expect(parseCourse(OUTLINE.replace('field: write\n', ''), parse).ok).toBe(false);
	});
});
