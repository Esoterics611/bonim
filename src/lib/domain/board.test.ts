import { describe, expect, it } from 'vitest';
import { applyCommand, needs, type Actor, type Command, type Docs } from './commands.ts';
import { keyIn, lessonDueOn, mergePull, parsePullUrl, shipTitle, SYSTEM } from './board.ts';
import { Refused, type Card, type Cohort, type Member } from './types.ts';

const C = 'c1';
const cohort: Cohort = {
	id: C, name: 'C', courseIds: ['k'], startsOn: '2027-01-03', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON', nextCardNumber: 1, status: 'running', ages: 'adult',
	crews: [{ id: 'aleph', name: 'Aleph', memberIds: ['noam', 'eden'] }]
};
const member = (userId: string, role: Member['role'] = 'member'): Member => ({ userId, name: userId, role, crewId: role === 'member' ? 'aleph' : undefined, level: 'apprentice', away: false, active: true });
const as = (uid: string): Actor => ({ uid, owner: false });
const NOW = '2027-01-05T10:00:00.000Z';

/** A tiny store: run commands one after another, as the server would. */
function store() {
	const db: Docs = {
		[`cohorts/${C}`]: cohort,
		[`cohorts/${C}/members/noam`]: member('noam'),
		[`cohorts/${C}/members/eden`]: member('eden'),
		[`cohorts/${C}/members/gal`]: member('gal', 'guide'),
		'courses/k': { id: 'k', title: { he: 'K', en: 'K' }, weeks: 2, lessons: [{ id: 'l1', n: 1, week: 1, title: 'One', ship: '**A page** that lists\nmore' }] }
	};
	let n = 0;
	const run = (who: string, cmd: Command) => {
		const actor = who === SYSTEM ? { uid: SYSTEM, owner: false } : as(who);
		const state: Docs = {};
		for (const p of needs(cmd, actor)) state[p] = db[p] ?? null;
		const r = applyCommand(state, actor, cmd, NOW, () => `id${++n}`);
		Object.assign(db, r.docs);
		return r;
	};
	const card = (key: string) => db[`cohorts/${C}/cards/${key}`] as Card;
	const refusal = (who: string, cmd: Command) => {
		try {
			run(who, cmd);
		} catch (e) {
			return (e as Refused).key;
		}
		return null;
	};
	return { db, run, card, refusal };
}

const add = (title = 'Basket keeps items'): Command => ({ type: 'addCard', cohortId: C, crewId: 'aleph', title, why: '' });
const move = (key: string, to: Card['stage']): Command => ({ type: 'moveCard', cohortId: C, key, to });
const score = (key: string, explained: 1 | 2 | 3 | 4 = 3): Command => ({ type: 'scoreCard', cohortId: C, key, works: 3, clear: 3, tested: 2, explained, note: 'Clear; test the empty basket.' });
const pr = (n = 5, state: 'open' | 'merged' | 'closed' = 'open') => ({ number: n, url: `https://github.com/o/r/pull/${n}`, lines: 40, state });

describe('the board', () => {
	it('numbers cards from the cohort prefix', () => {
		const s = store();
		s.run('noam', add());
		s.run('eden', add('Second'));
		expect(s.card('BON-1').title).toBe('Basket keeps items');
		expect(s.card('BON-2').stage).toBe('next');
	});

	it('keeps one card each in Building, and says which', () => {
		const s = store();
		s.run('noam', add());
		s.run('noam', add());
		s.run('noam', move('BON-1', 'building'));
		expect(s.card('BON-1').ownerId).toBe('noam');
		expect(s.refusal('noam', move('BON-2', 'building'))).toBe('refused.oneInBuilding');
		// Given back, the other can be taken.
		s.run('noam', move('BON-1', 'next'));
		expect(s.card('BON-1').ownerId).toBeUndefined();
		s.run('noam', move('BON-2', 'building'));
	});

	it('needs an open pull request for Show, the reader for Explain, Explain for Shipped', () => {
		const s = store();
		s.run('noam', add());
		s.run('noam', move('BON-1', 'building'));
		expect(s.refusal('noam', move('BON-1', 'show'))).toBe('refused.showNeedsPull');
		s.run('noam', { type: 'linkPullRequest', cohortId: C, key: 'BON-1', url: 'https://github.com/o/r/pull/5' });
		expect(s.card('BON-1').stage).toBe('show');
		expect(s.refusal('noam', move('BON-1', 'explain'))).toBe('refused.readerApproves');
		expect(s.refusal('noam', move('BON-1', 'shipped'))).toBe('refused.shippedFromExplain');
		s.run('eden', move('BON-1', 'explain'));
		expect(s.refusal('gal', move('BON-1', 'shipped'))).toBe('refused.shipByScore');
		s.run('gal', { type: 'setQuestions', cohortId: C, key: 'BON-1', mode: 'live', questions: [{ text: 'Why here?' }] });
		s.run('gal', score('BON-1'));
		expect(s.refusal('gal', move('BON-1', 'building'))).toBe('refused.shippedIsDone');
		// Out of Building when it moved on: noam can take another.
		s.run('noam', add());
		s.run('noam', move('BON-2', 'building'));
	});

	it('keeps outsiders off a crew', () => {
		const s = store();
		s.db[`cohorts/${C}/members/dana`] = { ...member('dana'), crewId: 'bet' };
		expect(s.refusal('dana', add())).toBe('refused.notInCrew');
	});

	it('moves a card forward from GitHub, whatever the order, and twice changes nothing', () => {
		const s = store();
		s.run('noam', add());
		const branch: Command = { type: 'githubBranch', cohortId: C, crewId: 'aleph', key: 'BON-1', branch: 'BON-1-basket', ownerId: 'noam' };
		const approved: Command = { type: 'githubApproved', cohortId: C, crewId: 'aleph', key: 'BON-1', pr: pr(), by: 'eden' };
		const opened: Command = { type: 'githubPullRequest', cohortId: C, crewId: 'aleph', key: 'BON-1', pr: pr() };
		// The approval arrives first.
		s.run(SYSTEM, approved);
		expect(s.card('BON-1').stage).toBe('explain');
		s.run(SYSTEM, opened);
		s.run(SYSTEM, branch);
		expect(s.card('BON-1').stage).toBe('explain');
		expect(s.run(SYSTEM, approved).docs).toEqual({});
		s.run(SYSTEM, { ...opened, pr: pr(5, 'merged') } as Command);
		s.run(SYSTEM, opened);
		expect(s.card('BON-1').pr?.state).toBe('merged');
	});

	it('takes the branch owner when the card has none, and ignores unknown cards and other crews', () => {
		const s = store();
		s.run('noam', add());
		s.run(SYSTEM, { type: 'githubBranch', cohortId: C, crewId: 'aleph', key: 'BON-1', branch: 'BON-1-x', ownerId: 'eden' });
		expect(s.card('BON-1')).toMatchObject({ stage: 'building', ownerId: 'eden' });
		expect(s.run(SYSTEM, { type: 'githubBranch', cohortId: C, crewId: 'aleph', key: 'BON-99', branch: 'BON-99-x' }).docs).toEqual({});
		expect(s.run(SYSTEM, { type: 'githubPullRequest', cohortId: C, crewId: 'bet', key: 'BON-1', pr: pr() }).docs).toEqual({});
	});

	it('refuses GitHub commands from a person', () => {
		const s = store();
		expect(s.refusal('noam', { type: 'githubIssue', cohortId: C, crewId: 'aleph', title: 'x', number: 1, url: 'u' })).toBe('refused.badInput');
	});

	it('makes one card per crew member from a lesson, once', () => {
		const s = store();
		s.run('gal', { type: 'addLessonCards', cohortId: C, crewId: 'all', courseId: 'k', lessonId: 'l1' });
		expect([s.card('BON-1').ownerId, s.card('BON-2').ownerId]).toEqual(['noam', 'eden']);
		expect(s.card('BON-1').title).toBe('A page that lists');
		expect(s.refusal('gal', { type: 'addLessonCards', cohortId: C, crewId: 'aleph', courseId: 'k', lessonId: 'l1' })).toBe('refused.lessonCardsMade');
		expect(s.refusal('noam', { type: 'addLessonCards', cohortId: C, crewId: 'aleph', courseId: 'k', lessonId: 'l1' })).toBe('refused.notGuide');
	});

	it('plans a sprint, takes lines, and returns unfinished cards on closing', () => {
		const s = store();
		s.run('noam', { type: 'planSprint', cohortId: C, crewId: 'aleph', goal: 'Ten neighbours use the shop page', endsOn: '2027-01-19', target: 6 });
		expect(s.refusal('eden', { type: 'planSprint', cohortId: C, crewId: 'aleph', goal: 'x', endsOn: '2027-01-19', target: 6 })).toBe('refused.sprintOpen');
		s.run('noam', add());
		s.run('noam', move('BON-1', 'building'));
		s.run('eden', { type: 'writeSprintLine', cohortId: C, crewId: 'aleph', n: 1, helped: 'Pairing', change: 'Smaller cards' });
		s.run('eden', { type: 'closeSprint', cohortId: C, crewId: 'aleph', n: 1, returned: ['BON-1'] });
		expect(s.card('BON-1')).toMatchObject({ stage: 'next' });
		expect(s.card('BON-1').ownerId).toBeUndefined();
		expect((s.db[`cohorts/${C}`] as Cohort).crews[0].building).toEqual({});
		expect(s.db[`cohorts/${C}/sprints/aleph_1`]).toMatchObject({ returned: ['BON-1'], lines: { eden: { helped: 'Pairing' } } });
		s.run('noam', { type: 'planSprint', cohortId: C, crewId: 'aleph', goal: 'Next', endsOn: '2027-01-19', target: 3 });
		expect((s.db[`cohorts/${C}`] as Cohort).crews[0].sprint?.n).toBe(2);
	});
});

describe('reading, explaining, scoring', () => {
	/** BON-1 of noam, read by eden, in Explain. */
	function inExplain() {
		const s = store();
		s.run('noam', add());
		s.run('noam', move('BON-1', 'building'));
		s.run('noam', { type: 'linkPullRequest', cohortId: C, key: 'BON-1', url: 'https://github.com/o/r/pull/5' });
		s.run('eden', { type: 'writeReview', cohortId: C, key: 'BON-1', works: 'The basket keeps items', question: 'What if empty?', suggestion: '' });
		s.run('eden', move('BON-1', 'explain'));
		return s;
	}
	const tally = (s: ReturnType<typeof store>) => (s.db[`cohorts/${C}/tally/all`] as { users: Record<string, { total: number }> } | undefined)?.users ?? {};

	it('lets only the owner mark the review useful, once, and pays the reader', () => {
		const s = inExplain();
		expect(s.card('BON-1').reviewerId).toBe('eden');
		expect(s.refusal('eden', { type: 'markReview', cohortId: C, key: 'BON-1', useful: true })).toBe('refused.notYourCard');
		s.run('noam', { type: 'markReview', cohortId: C, key: 'BON-1', useful: true });
		expect(s.refusal('noam', { type: 'markReview', cohortId: C, key: 'BON-1', useful: false })).toBe('refused.reviewMarked');
		expect(tally(s).eden.total).toBe(8);
	});

	it('records one answer per question, in one go, by the owner only', () => {
		const s = inExplain();
		s.run('gal', { type: 'setQuestions', cohortId: C, key: 'BON-1', mode: 'recorded', questions: [{ text: 'Why a map?', file: 'basket.ts', lines: '12-30' }] });
		const answer: Command = { type: 'recordAnswer', cohortId: C, key: 'BON-1', q: 0, audioPath: 'a.webm' };
		expect(s.refusal('eden', answer)).toBe('refused.notYourCard');
		s.run('noam', answer);
		expect(s.refusal('noam', answer)).toBe('refused.oneGo');
	});

	it('ships on the score, pays 30 once, and never lets the owner score', () => {
		const s = inExplain();
		s.run('gal', { type: 'setQuestions', cohortId: C, key: 'BON-1', mode: 'live', questions: [{ text: 'Why?' }] });
		expect(s.refusal('noam', score('BON-1'))).toBe('refused.notOwnExplain');
		expect(s.refusal('eden', score('BON-1'))).toBe('refused.notGuide');
		expect(s.refusal('gal', score('BON-1', 1))).toBe('refused.explainedLow');
		s.run('gal', score('BON-1'));
		expect(s.card('BON-1')).toMatchObject({ stage: 'shipped', score: { works: 3, explained: 3 }, explanation: { passed: true } });
		expect(tally(s).noam.total).toBe(30);
		expect(s.refusal('gal', score('BON-1'))).toBe('refused.notInExplain');
	});

	it('sends it back with "not yet", keeping the try', () => {
		const s = inExplain();
		s.run('gal', { type: 'setQuestions', cohortId: C, key: 'BON-1', mode: 'live', questions: [{ text: 'Why?' }] });
		s.run('gal', { type: 'notYet', cohortId: C, key: 'BON-1', why: 'Say why the map, not what it is.' });
		expect(s.card('BON-1')).toMatchObject({ stage: 'building', notYet: { why: 'Say why the map, not what it is.' }, explanation: { tries: 1, questions: [] } });
	});

	it('raises a level only when what it needs is there', () => {
		const s = store();
		expect(s.refusal('gal', { type: 'setLevel', cohortId: C, userId: 'noam', level: 'builder' })).toBe('refused.levelNotOpen');
		s.db[`cohorts/${C}/tally/all`] = { users: { noam: { total: 110, lines: 5, shipped: 1, useful: 0, helpingWeeks: {} } } };
		expect(s.refusal('noam', { type: 'setLevel', cohortId: C, userId: 'noam', level: 'builder' })).toBe('refused.notGuide');
		s.run('gal', { type: 'setLevel', cohortId: C, userId: 'noam', level: 'builder' });
		expect((s.db[`cohorts/${C}/members/noam`] as Member).level).toBe('builder');
		expect(s.refusal('gal', { type: 'setLevel', cohortId: C, userId: 'noam', level: 'lead' })).toBe('refused.levelNotOpen');
	});
});

describe('board helpers', () => {
	it('finds a card key in a branch or title', () => {
		expect(keyIn('BON-14-contact-form', 'BON')).toBe('BON-14');
		expect(keyIn('feature/bon-7 fix', 'BON')).toBe('BON-7');
		expect(keyIn('Fix contact form (BON-140)', 'BON')).toBe('BON-140');
		expect(keyIn('RIBBON-3', 'BON')).toBeNull();
	});
	it('reads a pull request link', () => {
		expect(parsePullUrl('https://github.com/o/r.x/pull/12')).toEqual({ repo: 'o/r.x', number: 12 });
		expect(parsePullUrl('https://evil.com/o/r/pull/1')).toBeNull();
	});
	it('never takes a merged pull request back to open', () => {
		expect(mergePull({ ...pr(), state: 'merged', checks: 'passed' }, pr()).state).toBe('merged');
	});
	it('ends a lesson week on its last day', () => {
		expect(lessonDueOn({ startsOn: '2027-01-03' }, 1)).toBe('2027-01-09');
	});
	it('takes the first line of a ship as a title', () => {
		expect(shipTitle('\n## A [page](https://x.y) _now_\nmore')).toBe('A page now');
	});
});

describe('places to ask about', () => {
	it('suggests added functions, longest first, and skips lock files', async () => {
		const { suggestPlaces } = await import('./board.ts');
		const patch = ['@@ -1,2 +1,9 @@', ' import x', '+export function total(items) {', '+  let s = 0;', '+  for (const i of items) s += i.price;', '+  return s;', '+}', ' ', '+const a = 1;'].join('\n');
		const big = ['@@ -0,0 +10,6 @@', '+def basket(items):', '+    kept = {}', '+    for i in items:', '+        kept[i.id] = i', '+    return kept', '+'].join('\n');
		const places = suggestPlaces([
			{ filename: 'src/total.js', additions: 6, patch },
			{ filename: 'app/basket.py', additions: 6, patch: big },
			{ filename: 'package-lock.json', additions: 900, patch: '@@ -1 +1,40 @@\n+{\n+"a":1,\n+"b":2\n+}' }
		]);
		expect(places.map((p) => `${p.file}:${p.lines}`)).toEqual(['app/basket.py:10-15', 'src/total.js:2-6']);
		expect(places[1].label).toBe('export function total(items) {');
	});
});
