import { describe, expect, it } from 'vitest';
import { applyAuthoring } from './authoring.ts';
import { Refused, type Course, type Lesson } from './types.ts';

const owner = { uid: 'o', owner: true };
const NOW = '2026-12-21T10:00:00.000Z';
const course: Course = { id: 'c', title: { he: 'ק', en: 'ק' }, weeks: 1, lessons: [{ n: 1, week: 1, title: 'א', ship: 'ש', id: 'gates' }, { n: 2, week: 1, title: 'ב', ship: 'ש' }] };
const lesson = (over: Partial<Lesson> = {}): Lesson => ({ id: 'houses', courseId: 'c', n: 2, week: 1, title: 'בתים', locale: 'he', minutes: 25, version: 1, ship: 's', explain: ['?'], home: '?', blocks: [{ id: 'p', kind: 'text', md: 'x' }], ...over });
const refusal = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		return e instanceof Refused ? e.key : String(e);
	}
	return 'none';
};

describe('making courses at the desk', () => {
	it('is for the owner only', () => {
		expect(refusal(() => applyAuthoring({ 'courses/c': course }, { uid: 'g', owner: false }, { type: 'publishLesson', lesson: lesson(), source: '' }, NOW))).toBe('refused.notOwner');
	});

	it('publishes a lesson, links it in the outline with its Hebrew title, and keeps the text', () => {
		const r = applyAuthoring({ 'courses/c': course, 'courses/c/lessons/houses_he': null, 'courses/c/sources/houses_he': null }, owner, { type: 'publishLesson', lesson: lesson(), source: 'text' }, NOW);
		expect((r.docs['courses/c'] as Course).lessons[1]).toMatchObject({ id: 'houses', title: 'בתים' });
		expect(r.docs['courses/c/lessons/houses_he']).toMatchObject({ version: 1 });
		expect(r.docs['courses/c/sources/houses_he']).toMatchObject({ source: 'text', by: 'o' });
	});

	it('keeps a published lesson\'s id, and its place in the outline', () => {
		expect(refusal(() => applyAuthoring({ 'courses/c': course }, owner, { type: 'publishLesson', lesson: lesson({ id: 'other', n: 1 }), source: '' }, NOW))).toBe('refused.lessonIdKept');
		const shorter = { ...course, lessons: [course.lessons[1]] };
		expect(refusal(() => applyAuthoring({ 'courses/c': course }, owner, { type: 'saveCourse', course: shorter, outline: '' }, NOW))).toBe('refused.lessonPublished');
		const renamed = { ...course, lessons: course.lessons.map((l) => ({ ...l, title: `${l.title}!`, id: undefined })) };
		const r = applyAuthoring({ 'courses/c': course }, owner, { type: 'saveCourse', course: renamed, outline: 'yaml' }, NOW);
		expect((r.docs['courses/c'] as Course).lessons[0].id).toBe('gates');
	});
});
