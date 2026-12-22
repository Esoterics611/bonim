import { describe, expect, it } from 'vitest';
import { hearOf } from '#lib/server/try.ts';
import { applyPath, bend, courseBegun, firstTries, isFirstDay, offersOf, orderOf, orderWith, pressField, pathOf, triesOf, workshopsOf, type PathInput, type Stop } from './path.ts';
import { theirsFor } from '#lib/server/path.ts';
import type { Block, Card, Course, PathChoice, Reading } from './types.ts';

const NOW = '2027-01-12T18:00:00.000Z';
const ago = (h: number) => new Date(Date.parse(NOW) - h * 3_600_000).toISOString();
const b = (id: string, kind: Block['kind'], md = 'one two three'): Block => ({ id, kind, md });
const lesson = (courseId: string, id: string, ...portions: string[]) => ({
	id, courseId, title: id, minutes: 20,
	blocks: [b('open', 'text'), ...portions.flatMap((p) => [b(p, 'portion', p), b(`${p}-t`, 'text'), b(`${p}-q`, 'discuss')]), b('ship', 'ship')]
});
const course = (id: string, field: Course['field'], ns: number[], workshops?: Course['workshops']): Course => ({
	id, field, title: { he: id, en: id }, weeks: 1, workshops, lessons: ns.map((n) => ({ id: `l${n}`, n, week: 1, title: `${id} ${n}`, ship: 'a page' }))
});
/** Statistics: one workshop of two lessons, two tries each. Economics: two workshops of one lesson. */
const stat = course('stat', 'stat', [1, 2], [{ id: 'lies', title: 'Data that lies', makes: 'a page', lessons: [1, 2], opensAfter: 3 }]);
const econ = course('econ', 'econ', [1, 2]);
const tries = (c: Course) => Object.fromEntries(c.lessons.map((l) => [l.id!, triesOf(lesson(c.id, l.id!, 'a', 'b'))]));
const both = [stat, econ].map((c) => ({ course: c, tries: tries(c), open: ['l1', 'l2'] }));
const input = (more: Partial<PathInput> = {}): PathInput => ({ me: 'noam', now: NOW, away: false, courses: both, pairLines: [], cards: [], sessions: [], partners: [], ...more });
const did = (...keys: string[]) => ({ done: {}, tries: Object.fromEntries(keys.map((k, i) => [k, { at: ago(50 - i) }])) });
const card = (key: string, more: Partial<Card>): Card => ({ key, crewId: 'aleph', title: key, why: '', stage: 'building', ownerId: 'noam', createdAt: ago(90), movedAt: ago(10), ...more });
const now = (s: Stop[]) => {
	const all = s.filter((x) => x.state === 'now');
	expect(all).toHaveLength(1);
	return all[0];
};
const keys = (s: Stop[], state: Stop['state']) => s.filter((x) => x.state === state).map((x) => x.key);

describe('a lesson as tries', () => {
	it('is one for each portion, with its question and a share of the minutes', () => {
		const t = triesOf(lesson('stat', 'l1', 'a', 'b'));
		expect(t.map((x) => [x.key, x.ask])).toEqual([['stat/l1/a', 'a-q'], ['stat/l1/b', 'b-q']]);
		expect(t[0].minutes + t[1].minutes).toBe(20);
		expect(t[0].minutes).toBeGreaterThan(t[1].minutes); // the opening belongs to the first
	});
	it('is one try when it has no portions, and a course with no groups has a workshop for each lesson', () => {
		// A chapter of a book: its questions stand where they come up, and none closes the section.
		expect(triesOf({ ...lesson('stat', 'l1', 'a'), book: true })[0].ask).toBeUndefined();
		expect(triesOf(lesson('stat', 'l1'))).toMatchObject([{ key: 'stat/l1/open', title: 'l1', minutes: 20 }]);
		expect(workshopsOf(econ).map((w) => [w.id, w.lessons])).toEqual([['l1', [1]], ['l2', [2]]]);
	});
});

describe('the path', () => {
	it('first day: one try, and the workshop it leads to', () => {
		const p = pathOf(input());
		expect(p.map((s) => [s.state, s.key])).toEqual([['now', 'stat/l1/a'], ['next', 'stat/lies']]);
		expect(isFirstDay(p)).toBe(true);
	});

	it('mid-workshop: tries behind, one now, the rest and the workshop, then the other field', () => {
		const p = pathOf(input({ reading: did('stat/l1/a', 'stat/l1/b') }));
		expect(keys(p, 'past')).toEqual(['stat/l1/a', 'stat/l1/b']);
		expect(now(p)).toMatchObject({ key: 'stat/l2/a', act: 'try', field: 'stat' });
		expect(keys(p, 'next')).toEqual(['stat/l2/b', 'stat/lies', 'econ/l1/a', 'econ/l1/b', 'econ/l1', 'econ/l2/a', 'econ/l2/b', 'econ/l2']);
		expect(p.find((s) => s.key === 'stat/lies')).toMatchObject({ missing: 1, open: false });
		expect(isFirstDay(p)).toBe(false);
	});

	it('a line I wrote closes a try, and a finished lesson closes all of its tries', () => {
		const p = pathOf(input({ reading: { done: { 'stat/l1': ago(9) } }, pairLines: [{ courseId: 'stat', lessonId: 'l2', blockId: 'a-q', at: ago(1), by: 'noam' }] }));
		expect(keys(p, 'past')).toEqual(['stat/l1/a', 'stat/l1/b', 'stat/l2/a']);
		expect(now(p).key).toBe('stat/l2/b');
	});

	it('an evening on now comes before everything, and work sent back before a try', () => {
		const back = card('BON-1', { lessonId: 'econ/l1', notYet: { why: 'x', by: 'g', at: ago(1) } });
		const live = { id: 'v', state: 'live' as const, startsAt: ago(0.1), minutes: 60, courseId: 'stat', lessonId: 'l1' };
		expect(now(pathOf(input({ cards: [back], sessions: [live] })))).toMatchObject({ act: 'live', field: 'stat', title: 'Data that lies' });
		expect(now(pathOf(input({ cards: [back] })))).toMatchObject({ act: 'sentBack', field: 'econ', cardKey: 'BON-1' });
		const theirs = card('BON-2', { ownerId: 'gal', stage: 'show', reviewerId: 'noam', lessonId: 'stat/l2' });
		expect(now(pathOf(input({ cards: [theirs] })))).toMatchObject({ act: 'read', who: 'gal' });
	});

	it('all its tries done: the thing I make, then the next workshop once others have it', () => {
		const reading = { done: { 'stat/l1': ago(9), 'stat/l2': ago(8) } };
		expect(now(pathOf(input({ reading })))).toMatchObject({ act: 'make', of: 'stat/lies', lessonKey: 'stat/l2' });
		expect(now(pathOf(input({ reading, cards: [card('BON-3', { lessonId: 'stat/l2', stage: 'explain' })] })))).toMatchObject({ act: 'try', key: 'econ/l1/a' });
	});

	it('away: the path waits, with no dates', () => {
		const evening = { id: 'v', state: 'planned' as const, startsAt: new Date(Date.parse(NOW) + 5e8).toISOString(), minutes: 60, courseId: 'stat', lessonId: 'l1' };
		const reading = did('stat/l1/a');
		expect(pathOf(input({ reading, sessions: [evening] })).find((s) => s.key === 'stat/lies')!.evening).toBe(evening.startsAt);
		const p = pathOf(input({ reading, sessions: [evening], away: true }));
		expect(now(p).act).toBe('away');
		expect(p.some((s) => s.evening)).toBe(false);
		expect(keys(p, 'next')).toContain('stat/l1/b');
	});

	it('one course: its own order, and a lesson not open yet does not stand at now', () => {
		const one = [{ ...both[1], open: ['l2'] }];
		const p = pathOf(input({ courses: one, reading: did('econ/l2/a') }));
		expect(now(p).key).toBe('econ/l2/b');
		expect(p.find((s) => s.key === 'econ/l1/a')).toMatchObject({ state: 'next', open: false });
	});

	it('leaving keeps the workshop behind me, half filled, until I bring it back', () => {
		const left = { 'stat/lies': ago(2) };
		const reading = did('stat/l1/a');
		const p = pathOf(input({ reading, choice: { order: ['econ/l1'], left } }));
		expect(p.map((s) => s.key)).toEqual(['stat/l1/a', 'stat/lies', 'econ/l1/a', 'econ/l1/b', 'econ/l1']);
		expect(p[1]).toMatchObject({ state: 'past', left: true });
		expect(keys(pathOf(input({ reading, choice: { order: ['stat/lies'], left } })), 'next')).toContain('stat/lies');
	});

	it('everything finished: it all stands behind me, and nothing waits', () => {
		const ship = (key: string, lessonId: string, h: number) => card(key, { lessonId, stage: 'shipped', movedAt: ago(h) });
		const p = pathOf(input({
			reading: { done: { 'stat/l1': ago(40), 'stat/l2': ago(39), 'econ/l1': ago(20), 'econ/l2': ago(10) } },
			cards: [ship('BON-1', 'stat/l2', 30), ship('BON-2', 'econ/l1', 15), ship('BON-3', 'econ/l2', 5), ship('BON-4', 'stat/l1', 35)]
		}));
		expect(now(p).act).toBe('rest');
		expect(keys(p, 'next')).toEqual([]);
		expect(p.filter((s) => s.kind === 'workshop').map((s) => s.key)).toEqual(['card/BON-4', 'stat/lies', 'econ/l1', 'econ/l2']);
	});
});

describe('beginning', () => {
	it('offers the first open try of each workshop, a different field first', () => {
		expect(firstTries(input()).map((t) => [t.workshop, t.key])).toEqual([['stat/lies', 'stat/l1/a'], ['econ/l1', 'econ/l1/a'], ['econ/l2', 'econ/l2/a']]);
		// What is not open yet is not offered.
		expect(firstTries(input({ courses: both.map((c) => ({ ...c, open: ['l2'] })) })).map((t) => t.key)).toEqual(['stat/l2/a', 'econ/l2/a']);
	});
	it('a try hears the recording from where the guide came to it, and nothing when they did not', () => {
		const replay = { live: { id: 'v', marks: [{ blockId: 'x', at: 0 }, { blockId: 'b-t', at: 90 }, { blockId: 'b', at: 60 }], recording: { state: 'ready', sound: 's.m4a', seconds: 300, pieces: [{ start: 0, seconds: 300 }] } } } as never;
		expect(hearOf(replay, ['b', 'b-t'])).toEqual({ liveId: 'v', at: 60 });
		expect(hearOf(replay, ['c'])).toBeNull();
	});
});

describe('one sentence closes a try', () => {
	const page = { ...lesson('stat', 'l1', 'a', 'b'), n: 1, week: 1, locale: 'he', version: 1, ship: '', explain: [], home: '' };
	const world = (more: object = {}) => ({
		'cohorts/c': { id: 'c', courseIds: ['stat'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem' }, 'cohorts/c/members/noam': { active: true, role: 'member' }, 'courses/stat/lessons/l1_he': page,
		...more
	});
	const say = (state: object, portionId: string, said = 'הממוצע הולך אחרי מי שרחוק', now = NOW) =>
		applyPath(state as never, { uid: 'noam', owner: false }, { type: 'finishTry', cohortId: 'c', courseId: 'stat', lessonId: 'l1', portionId, said }, now).docs;
	const reading = 'cohorts/c/reading/noam';
	it('keeps the sentence, finishes the lesson with its last try, and keeps the first day when changed', () => {
		const first = say(world(), 'a')[reading] as Reading;
		expect(first.tries).toEqual({ 'stat/l1/a': { at: NOW, said: 'הממוצע הולך אחרי מי שרחוק' } });
		expect(first.done).toEqual({});
		const later = '2027-01-13T18:00:00.000Z';
		const second = say(world({ [reading]: first }), 'b', 'עוד', later)[reading] as Reading;
		expect(second.done).toEqual({ 'stat/l1': later });
		expect((say(world({ [reading]: second }), 'a', 'אחרת', later)[reading] as Reading).tries!['stat/l1/a']).toEqual({ at: NOW, said: 'אחרת' });
	});
	it('is kept with my reading only: nothing my partner could read before writing theirs', () => {
		expect(Object.keys(say(world(), 'a'))).toEqual([reading]);
	});
	it('is refused when empty, for a portion that is not there, and before the lesson opens', () => {
		expect(() => say(world(), 'a', '  ')).toThrow('refused.emptyText');
		expect(() => say(world(), 'z')).toThrow('refused.noBlock');
		expect(() => say(world(), 'a', 'x', '2027-01-01T10:00:00.000Z')).toThrow('refused.lessonClosed');
	});
});

describe('a guess', () => {
	const page = { ...lesson('stat', 'l1', 'a'), n: 1, week: 1 };
	page.blocks.push({ id: 'who', kind: 'play', md: 'both', play: { tool: 'guess', ask: 'Who?', choices: ['x', 'y'], right: 2, still: 'both' } });
	const state = (more: object = {}) => ({ 'cohorts/c': { id: 'c', courseIds: ['stat'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem' }, 'cohorts/c/members/noam': { active: true }, 'courses/stat/lessons/l1_he': page, ...more });
	const say = (s: object, choice: number, blockId = 'who') => applyPath(s as never, { uid: 'noam', owner: false }, { type: 'guess', cohortId: 'c', courseId: 'stat', lessonId: 'l1', blockId, choice }, NOW).docs;
	const at = 'cohorts/c/guesses/stat_l1_who';
	it('counts once for each person, and only where there is one', () => {
		expect(say(state({ [at]: { answers: { gal: 2 } } }), 1)[at]).toEqual({ answers: { gal: 2, noam: 1 } });
		expect(say(state({ [at]: { answers: { noam: 2 } } }), 1)).toEqual({});
		expect(() => say(state(), 3)).toThrow('refused.badInput');
		expect(() => say(state(), 1, 'a-t')).toThrow('refused.noBlock');
	});
});

describe("a partner's line", () => {
	it('does not tell that work was sent back or an explanation waits', () => {
		const mine = pathOf(input({ me: 'gal' }), true);
		const line = (more: Partial<Card>) => theirsFor(input({ reading: did('stat/l1/a'), cards: [card('BON-1', { lessonId: 'econ/l1', ...more })] }), mine);
		expect(line({ notYet: { why: 'x', by: 'g', at: ago(1) } })).toEqual(line({}));
		const asked = { questions: [{ text: 'why?' }], mode: 'recorded' as const, tries: 0, by: 'g', at: ago(1) };
		expect(line({ stage: 'explain', explanation: asked })).toEqual(line({ stage: 'explain' }));
		expect(line({}).find((s) => s.state === 'now')).toMatchObject({ field: 'stat', shared: 'stat/l1/b' });
	});
});

describe('bending', () => {
	const order = ['a/1', 'b/1', 'c/1'];
	it('brings in first, takes off, moves, and says what now comes later', () => {
		expect(bend(order, { kind: 'in', key: 'd/1' })).toEqual({ order: ['d/1', ...order], moved: order });
		expect(bend(order, { kind: 'off', key: 'a/1' })).toEqual({ order: ['b/1', 'c/1'], moved: [] });
		expect(bend(order, { kind: 'earlier', key: 'b/1' })).toEqual({ order: ['b/1', 'a/1', 'c/1'], moved: ['a/1'] });
		expect(bend(order, { kind: 'later', key: 'c/1' })).toEqual({ order, moved: [] });
		expect(bend(['a/1'], { kind: 'off', key: 'a/1' }).order).toEqual(['a/1']);
	});
	it('a field takes its workshops off, or brings its next one in first', () => {
		const offers = offersOf(input());
		expect(pressField(['stat/lies', 'econ/l1', 'econ/l2'], offers, 'econ')).toEqual({ kind: 'off', key: ['econ/l1', 'econ/l2'] });
		expect(pressField(['stat/lies'], offers, 'econ')).toEqual({ kind: 'in', key: 'econ/l1' });
		expect(pressField(['stat/lies'], offers, 'hist')).toBeNull();
	});
	it('starts from the order the path had', () => {
		expect(orderOf(input())).toEqual(['stat/lies', 'econ/l1', 'econ/l2']);
	});
	it('is saved for the one who chose it, only with workshops of the cohort, and keeps what they left', () => {
		const state = { 'cohorts/c': { courseIds: ['stat', 'econ'] }, 'cohorts/c/members/noam': { active: true }, 'cohorts/c/paths/noam': { left: { 'econ/l2': NOW } }, 'courses/stat': stat, 'courses/econ': econ };
		const set = (order: string[], uid = 'noam') => applyPath(state, { uid, owner: false }, { type: 'setPath', cohortId: 'c', order }, NOW);
		expect(set(['econ/l1', 'stat/lies']).docs['cohorts/c/paths/noam'] as PathChoice).toEqual({ userId: 'noam', order: ['econ/l1', 'stat/lies'], left: { 'econ/l2': NOW }, changedAt: NOW });
		expect(() => set(['econ/nothing'])).toThrow('refused.notFound');
		expect(() => set(['econ/l1'], 'eden')).toThrow('refused.notInCohort');
	});
});

describe('choosing a course', () => {
	const [stat, econ, law] = [course('stat', 'stat', [1, 2]), course('econ', 'econ', [1]), course('law', 'law', [1])];
	const x = (more: Partial<PathInput> = {}): PathInput => ({ me: 'noam', now: NOW, away: false, courses: [stat, econ, law].map((c) => ({ course: c, tries: tries(c), open: c.lessons.map((l) => l.id!) })), pairLines: [], cards: [], sessions: [], partners: [], ...more });
	it('makes the path its own, whole and in order, and drops what was never begun', () => {
		expect(orderWith(x(), 'stat')).toEqual(['stat/l1', 'stat/l2']);
		expect(courseBegun(x(), 'stat')).toBe(false);
	});
	it('goes before what I had chosen or begun, and takes nothing off', () => {
		expect(orderWith(x({ reading: { done: { 'econ/l1': ago(5) }, tries: {} } }), 'law')).toEqual(['law/l1', 'econ/l1']);
		const chosen = x({ choice: { order: ['stat/l2', 'econ/l1'] } });
		expect(orderWith(chosen, 'econ')).toEqual(['econ/l1', 'stat/l2']);
		expect(courseBegun(chosen, 'stat')).toBe(true);
	});
});
