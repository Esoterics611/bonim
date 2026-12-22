import { describe, expect, it } from 'vitest';
import { applyPair, pairLinePath, pairOn, parsePair } from './pairs.ts';
import type { Pair } from './types.ts';

const pair: Pair = { id: 'p1', n: 1, memberIds: ['a', 'b'], from: '2027-01-03', to: '2027-01-16' };
const state = (extra: Record<string, unknown> = {}) => ({
	'cohorts/c/pairs/p1': pair,
	'cohorts/c/members/a': { uid: 'a', active: true, role: 'member' },
	'cohorts/c/members/x': { uid: 'x', active: true, role: 'member' },
	...extra
});
const line = { type: 'writePairLine' as const, cohortId: 'c', courseId: 'k', lessonId: 'l', blockId: 'd-first', pairId: 'p1', text: '  שנינו חשבנו שהשער אחד  ' };
const at = '2027-01-05T10:00:00.000Z';

describe('the pair', () => {
	it('keeps one line per pair per question, written by either partner', () => {
		const r = applyPair(state(), { uid: 'a', owner: false }, line, at);
		expect(r.docs[pairLinePath('c', 'l', 'd-first', 'p1')]).toMatchObject({ text: 'שנינו חשבנו שהשער אחד', memberIds: ['a', 'b'], by: 'a' });
	});

	it('refuses anyone outside the pair, and clears an emptied line', () => {
		expect(() => applyPair(state(), { uid: 'x', owner: false }, line, at)).toThrow();
		const had = { [pairLinePath('c', 'l', 'd-first', 'p1')]: { text: 'old' } };
		expect(applyPair(state(had), { uid: 'a', owner: false }, { ...line, text: ' ' }, at).docs).toEqual({ [pairLinePath('c', 'l', 'd-first', 'p1')]: null });
	});

	it('sets and clears the weekly time, and finds the pair on a date', () => {
		const set = applyPair(state(), { uid: 'a', owner: false }, { type: 'setPairTime', cohortId: 'c', pairId: 'p1', day: 2, time: '20:30' }, at);
		expect((set.docs['cohorts/c/pairs/p1'] as Pair).weekly).toEqual({ day: 2, time: '20:30' });
		expect(() => parsePair({ type: 'setPairTime', cohortId: 'c', pairId: 'p1', day: 7, time: '20:30' }, () => { throw new Error('bad'); })).toThrow();
		expect(pairOn([pair], 'b', '2027-01-10')?.id).toBe('p1');
		expect(pairOn([pair], 'b', '2027-01-01')?.id).toBe('p1');
		expect(pairOn([pair], 'b', '2027-01-20')).toBeNull();
	});
});
