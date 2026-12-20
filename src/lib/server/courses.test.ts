import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readCourseDir } from './courses.ts';

describe('readCourseDir', () => {
	it('finds no problem in the courses in this repository', () => {
		for (const id of ['build-with-ai', 'chochmat-hatzeruf', 'playwright', 'blockchain']) {
			expect(readCourseDir(id).problems, id).toEqual([]);
		}
	});

	it('links the listing to the pages that exist, in both languages', () => {
		const { course, lessons } = readCourseDir('chochmat-hatzeruf');
		expect(readCourseDir('build-with-ai').course.lessons[1].id).toBeUndefined();
		expect(course.lessons[0].id).toBe('the-231-gates');
		expect(course.lessons.every((l) => l.id)).toBe(true);
		expect(lessons.filter((l) => l.locale === 'he')).toHaveLength(course.lessons.length);
	});

	it('refuses a drawing with a script in it, and a lesson course.yaml does not list', () => {
		const root = mkdtempSync(join(tmpdir(), 'courses-'));
		const dir = join(root, 'x');
		mkdirSync(join(dir, 'lessons', 'img'), { recursive: true });
		writeFileSync(join(dir, 'course.yaml'), 'id: x\ntitle: { en: X, he: X }\nweeks: 1\nlessons: []\n');
		writeFileSync(join(dir, 'lessons', 'img', 'a.svg'), '<svg onload="alert(1)"></svg>');
		writeFileSync(
			join(dir, 'lessons', '01-a.md'),
			`---\nid: a\ncourse: x\nn: 1\nweek: 1\ntitle: A\nlocale: en\nminutes: 5\nstatus: draft\nhome: Why?\n---\n\n${'word '.repeat(400)}{#p}\n\n::: ship {#ship}\nIt.\n:::\n\n::: explain\n- Why?\n:::\n`
		);
		const messages = readCourseDir('x', root).problems.map((p) => p.message);
		expect(messages).toContain('A drawing may not hold scripts, event handlers, links or embedded pages.');
		expect(messages).toContain('course.yaml lists no lesson 1.');
	});
});
