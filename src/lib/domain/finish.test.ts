import { describe, expect, it } from 'vitest';
import { applyFinish, feedbackByLesson, feedbackPath, finished, type LessonFeedback } from './finish.ts';

const state = { 'cohorts/c/members/m': { active: true, role: 'member' }, 'cohorts/c/members/g': { active: true, role: 'guide' } };
const cmd = { type: 'giveLessonFeedback' as const, cohortId: 'c', courseId: 'k', lessonId: 'l1', unclear: ' למה 231 ולא 462 ', worth: 'partly' as const };

describe('the finish line', () => {
	it('keeps one line per member per lesson, from members only, and clears an empty one', () => {
		const r = applyFinish(state, { uid: 'm', owner: false }, cmd, '2027-02-01T10:00:00.000Z');
		expect(r.docs[feedbackPath('c', 'l1', 'm')]).toMatchObject({ unclear: 'למה 231 ולא 462', worth: 'partly' });
		expect(() => applyFinish(state, { uid: 'g', owner: false }, cmd, '2027-02-01T10:00:00.000Z')).toThrow();
		const had = { ...state, [feedbackPath('c', 'l1', 'm')]: { unclear: 'x' } };
		expect(applyFinish(had, { uid: 'm', owner: false }, { ...cmd, unclear: '', worth: null }, '2027-02-01T10:00:00.000Z').docs).toEqual({ [feedbackPath('c', 'l1', 'm')]: null });
	});

	it('counts what members said per lesson, and says who finished', () => {
		const f = (lessonId: string, unclear: string, worth: LessonFeedback['worth'], at: string) => ({ id: '', cohortId: 'c', courseId: 'k', lessonId, userId: at, unclear, worth, at }) as LessonFeedback;
		const by = feedbackByLesson([f('l1', 'א', 'yes', '2'), f('l1', '', 'no', '1'), f('l2', 'ב', null, '3')]);
		expect(by.get('l1')).toEqual({ lines: ['א'], yes: 1, partly: 0, no: 1 });
		expect(finished({ on: true, title: 'שערים' })).toBe(true);
		expect(finished({ on: false, title: 'שערים' })).toBe(false);
	});
});
