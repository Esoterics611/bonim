import { describe, expect, it } from 'vitest';
import type { Card, Cohort, Member, MemberPrivate, Question } from './types.ts';
import { applyCommand, type Actor } from './commands.ts';
import { courseWeek, crewGoal, effectiveDue, goneQuiet, isLate, mergedPeriods, nextStep, noticesFrom, pushAllowed, weekCounts, weekSteps, type StepInput } from './today.ts';

const TZ = 'Asia/Jerusalem';
const card = (key: string, more: Partial<Card> = {}): Card => ({ key, crewId: 'aleph', title: key, why: '', stage: 'next', createdAt: '2027-01-10T08:00:00Z', movedAt: '2027-01-10T08:00:00Z', ...more });

describe('the pause clock', () => {
	const due = '2027-01-14T21:59:00.000Z'; // Thursday 23:59 in Jerusalem

	it('no pause, no change', () => {
		expect(effectiveDue(due, [], '2027-01-12T10:00:00Z', TZ)).toBe(due);
	});

	it('a closed pause before the deadline moves it by the whole time away', () => {
		const p = [{ from: '2027-01-11T10:00:00Z', to: '2027-01-13T10:00:00Z' }];
		expect(effectiveDue(due, p, '2027-01-20T00:00:00Z', TZ)).toBe('2027-01-16T21:59:00.000Z');
	});

	it('an open pause keeps the deadline ahead of now: never late', () => {
		const p = [{ from: '2027-01-12T10:00:00Z' }];
		for (const now of ['2027-01-14T22:00:00Z', '2027-01-25T09:00:00Z', '2027-03-01T00:00:00Z']) {
			expect(Date.parse(effectiveDue(due, p, now, TZ))).toBeGreaterThan(Date.parse(now));
			expect(isLate({ dueAt: due, stage: 'building' }, p, now, TZ)).toBe(false);
		}
	});

	it('a pause that starts after the deadline does not rescue it, unless backdated before it', () => {
		const now = '2027-01-18T10:00:00Z';
		expect(isLate({ dueAt: due, stage: 'building' }, [{ from: '2027-01-16T10:00:00Z' }], now, TZ)).toBe(true);
		// Backdated to Tuesday (the member says they were away since then).
		expect(isLate({ dueAt: due, stage: 'building' }, [{ from: '2027-01-12T00:00:00Z' }], now, TZ)).toBe(false);
	});

	it('overlapping periods count once', () => {
		const p = [
			{ from: '2027-01-11T10:00:00Z', to: '2027-01-13T10:00:00Z' },
			{ from: '2027-01-12T10:00:00Z', to: '2027-01-13T10:00:00Z' }
		];
		expect(mergedPeriods(p, '2027-02-01T00:00:00Z')).toHaveLength(1);
		expect(effectiveDue(due, p, '2027-02-01T00:00:00Z', TZ)).toBe('2027-01-16T21:59:00.000Z');
	});

	it('a second pause after the moved deadline started counts too', () => {
		// First pause moves Thursday to Saturday; a pause on Friday (before Saturday) moves it again.
		const p = [
			{ from: '2027-01-11T10:00:00Z', to: '2027-01-13T10:00:00Z' },
			{ from: '2027-01-15T10:00:00Z', to: '2027-01-17T10:00:00Z' }
		];
		expect(effectiveDue(due, p, '2027-02-01T00:00:00Z', TZ)).toBe('2027-01-18T21:59:00.000Z');
	});

	it('a week away across the clock change moves 23:59 to 23:59', () => {
		// Israel moves its clocks on Friday 26 March 2027. Due Sunday 28 March 23:59 (+03:00).
		const d = '2027-03-28T20:59:00.000Z';
		// Away Sunday 21 March 10:00 (+02:00) to Sunday 28 March 10:00 (+03:00): seven days on the wall.
		const p = [{ from: '2027-03-21T08:00:00Z', to: '2027-03-28T07:00:00Z' }];
		expect(effectiveDue(d, p, '2027-04-10T00:00:00Z', TZ)).toBe('2027-04-04T20:59:00.000Z');
	});

	it('weeks with four or more days paused do not count', () => {
		expect(weekCounts([{ from: '2027-01-10T08:00:00Z', to: '2027-01-12T08:00:00Z' }], '2027-01-10', TZ, '2027-02-01T00:00:00Z')).toBe(true);
		expect(weekCounts([{ from: '2027-01-10T08:00:00Z', to: '2027-01-14T08:00:00Z' }], '2027-01-10', TZ, '2027-02-01T00:00:00Z')).toBe(false);
	});
});

describe('the next step', () => {
	const base: StepInput = { me: 'noam', now: '2027-01-17T16:00:00Z', away: false, sessions: [], cards: [], partners: ['eden'], lessons: [] };
	const session = (id: string, state: 'planned' | 'live', startsAt: string) => ({ id, state, startsAt, minutes: 90, courseId: 'c', lessonId: 'l' });
	const page = { key: 'c/l', title: 'Lesson', done: false };

	// Twelve members, twelve situations: each sees the right one thing.
	const cases: [string, Partial<StepInput>, string][] = [
		['paused', { away: true, sessions: [session('s', 'live', '2027-01-17T15:30:00Z')] }, 'away'],
		['a session live now', { sessions: [session('s', 'live', '2027-01-17T15:30:00Z')], lessons: [page] }, 'live'],
		['a session in 40 minutes', { sessions: [session('s', 'planned', '2027-01-17T16:40:00Z')], lessons: [page] }, 'soon'],
		['a session in two hours is not yet', { sessions: [session('s', 'planned', '2027-01-17T18:00:00Z')], lessons: [page] }, 'page'],
		['work sent back', { cards: [card('BON-1', { ownerId: 'noam', stage: 'building', notYet: { why: 'x', by: 'g', at: '2027-01-16T10:00:00Z' } })], lessons: [page] }, 'sentBack'],
		['questions to answer', { cards: [card('BON-2', { ownerId: 'noam', stage: 'explain', explanation: { questions: [{ text: 'q' }], mode: 'recorded', tries: 0 } })], lessons: [page] }, 'explain'],
		['my partner waits for my reading', { cards: [card('BON-3', { ownerId: 'eden', stage: 'show' })], lessons: [page] }, 'read'],
		['I am the chosen reader', { cards: [card('BON-3', { ownerId: 'yael', reviewerId: 'noam', stage: 'show' })] }, 'read'],
		["this week's page", { lessons: [{ ...page, done: true }, { key: 'c/m', title: 'Next', done: false }] }, 'page'],
		['my card in Building', { cards: [card('BON-5', { ownerId: 'noam', stage: 'building' })] }, 'build'],
		['take a card', { cards: [card('BON-7')] }, 'take'],
		['nothing waits: rest', { lessons: [{ ...page, done: true }], cards: [card('BON-8', { ownerId: 'eden', stage: 'building' })] }, 'rest']
	];
	for (const [name, more, kind] of cases) {
		it(name, () => expect(nextStep({ ...base, ...more }).step.kind).toBe(kind));
	}

	it('ties: the earliest session, the oldest card sent back', () => {
		const s = nextStep({ ...base, sessions: [session('b', 'live', '2027-01-17T15:40:00Z'), session('a', 'live', '2027-01-17T15:30:00Z')] }).step;
		expect(s.kind === 'live' && s.session.id).toBe('a');
		const back = (k: string, at: string) => card(k, { ownerId: 'noam', stage: 'building', notYet: { why: '', by: 'g', at } });
		const c = nextStep({ ...base, cards: [back('BON-9', '2027-01-16T10:00:00Z'), back('BON-4', '2027-01-15T10:00:00Z')] }).step;
		expect(c.kind === 'sentBack' && c.card.key).toBe('BON-4');
	});

	it('a session first, then what waits after it', () => {
		const r = nextStep({ ...base, sessions: [session('s', 'planned', '2027-01-17T16:30:00Z')], cards: [card('BON-14', { ownerId: 'noam', stage: 'explain', explanation: { questions: [{ text: 'q' }], mode: 'recorded', tries: 0 } })] });
		expect([r.step.kind, r.then?.kind]).toEqual(['soon', 'explain']);
	});

	it("someone else's card in Show without a reader waits only for the owner's partner", () => {
		expect(nextStep({ ...base, partners: ['dani'], cards: [card('BON-3', { ownerId: 'eden', stage: 'show' })] }).step.kind).toBe('rest');
	});
});

describe('the week and the crew', () => {
	it('four steps, ticked as the card moves; just back, two', () => {
		const lessons = [{ key: 'c/l', title: 'L', done: true }];
		const cards = [card('BON-14', { ownerId: 'noam', lessonId: 'c/l', stage: 'explain', pr: { number: 1, url: '', lines: 1, state: 'open', checks: 'none', approvedBy: 'eden' } })];
		const steps = weekSteps({ me: 'noam', lessons, cards, light: false });
		expect(steps.map((s) => s.done)).toEqual([true, true, true, false]);
		expect(steps[2].reader).toBe('eden');
		expect(weekSteps({ me: 'noam', lessons, cards, light: true })).toHaveLength(2);
	});

	it('the crew goal counts cards shipped in this sprint', () => {
		const crew = { id: 'aleph', sprint: { n: 1, goal: 'g', endsOn: '2027-01-24', target: 6, startedAt: '2027-01-10T00:00:00Z' } };
		const cards = [card('A', { stage: 'shipped', movedAt: '2027-01-12T00:00:00Z' }), card('B', { stage: 'shipped', movedAt: '2027-01-01T00:00:00Z' }), card('C', { stage: 'show' })];
		expect(crewGoal(crew, cards)).toEqual({ goal: 'g', shipped: 1, target: 6, endsOn: '2027-01-24' });
	});

	it('the week of the course', () => {
		const c = { startsOn: '2027-01-10', timeZone: TZ };
		expect([courseWeek(c, '2027-01-09T12:00:00Z'), courseWeek(c, '2027-01-10T12:00:00Z'), courseWeek(c, '2027-01-17T12:00:00Z')]).toEqual([0, 1, 2]);
	});

	it('gone quiet: seven days with no step, and not away', () => {
		const m = (userId: string, away = false): Member => ({ userId, name: userId, role: 'member', level: 'apprentice', away, active: true });
		const now = '2027-01-20T12:00:00Z';
		const quiet = goneQuiet([m('a'), m('b'), m('c', true), m('d')], { a: '2027-01-19T00:00:00Z', b: '2027-01-10T00:00:00Z', c: '2027-01-01T00:00:00Z' }, { d: '2027-01-18T00:00:00Z' }, now);
		expect(quiet).toEqual(['b']);
	});
});

describe('notices', () => {
	it('not at night, not on a quiet day, not turned off, not while away', () => {
		const noon = '2027-01-17T10:00:00Z'; // Sunday 12:00 in Jerusalem
		expect(pushAllowed(undefined, 'live', noon, TZ, false)).toBe(true);
		expect(pushAllowed(undefined, 'live', '2027-01-17T21:30:00Z', TZ, false)).toBe(false); // 23:30
		expect(pushAllowed(undefined, 'live', '2027-01-17T04:30:00Z', TZ, false)).toBe(false); // 06:30
		expect(pushAllowed({ off: [], quietDays: [0] }, 'live', noon, TZ, false)).toBe(false);
		expect(pushAllowed({ off: ['live'], quietDays: [] }, 'live', noon, TZ, false)).toBe(false);
		expect(pushAllowed(undefined, 'live', noon, TZ, true)).toBe(false);
	});

	it('from what a command changed: sent back to the owner, a reading to the reader, never to the actor', () => {
		let n = 0;
		const id = () => `n${n++}`;
		const before = { 'cohorts/c/cards/BON-1': card('BON-1', { ownerId: 'noam', stage: 'building' }) };
		const after = { 'cohorts/c/cards/BON-1': card('BON-1', { ownerId: 'noam', stage: 'show', reviewerId: 'eden' }) };
		expect(Object.keys(noticesFrom({ uid: 'noam', owner: false }, before, after, 'now', id))).toEqual(['users/eden/notices/n0']);
		const sent = { 'cohorts/c/cards/BON-1': card('BON-1', { ownerId: 'noam', stage: 'building', notYet: { why: '', by: 'g', at: 'now' } }) };
		expect(Object.values(noticesFrom({ uid: 'g', owner: false }, before, sent, 'now', id)).map((x) => x.kind)).toEqual(['sentBack']);
		const q = (answers: Question['answers']): Question => ({ id: 'q', courseId: 'c', lessonId: 'l', blockId: 'b', authorId: 'noam', authorName: 'Noam', body: '?', answers, resolved: false, kept: false, nameInPrint: false, at: 'x' });
		const a = { id: 'a', authorId: 'g', authorName: 'G', guide: true, body: '!', at: 'now' };
		expect(Object.keys(noticesFrom({ uid: 'g', owner: false }, { 'cohorts/c/questions/q': q([]) }, { 'cohorts/c/questions/q': q([a]) }, 'now', id))).toEqual(['users/noam/notices/n2']);
	});
});

describe('push devices', () => {
	it('only the browsers\' own push services', async () => {
		const { parseCommand } = await import('./commands.ts');
		const ok = { type: 'addPushDevice', endpoint: 'https://fcm.googleapis.com/fcm/send/abc', p256dh: 'k', auth: 'a' };
		expect(parseCommand(ok)).toMatchObject({ type: 'addPushDevice' });
		for (const endpoint of ['http://fcm.googleapis.com/x', 'https://169.254.169.254/latest', 'https://fcm.googleapis.com.evil.example/x', 'https://localhost:5173/api']) {
			expect(() => parseCommand({ ...ok, endpoint })).toThrow('refused.badInput');
		}
	});
});

describe('pause and back', () => {
	const cohort: Cohort = { id: 'c', name: 'C', courseIds: [], startsOn: '2027-01-10', timeZone: TZ, cardPrefix: 'BON', nextCardNumber: 9, crews: [{ id: 'aleph', name: 'A', memberIds: ['noam', 'eden'], building: { noam: 'BON-5' } }], status: 'running', ages: 'adult' };
	const noam: Member = { userId: 'noam', name: 'Noam', role: 'member', crewId: 'aleph', level: 'apprentice', away: false, active: true };
	const priv: MemberPrivate = { userId: 'noam', paid: true, pauses: [] };
	const actor: Actor = { uid: 'noam', owner: false };
	const state = { 'cohorts/c': cohort, 'cohorts/c/members/noam': noam, 'cohorts/c/private/noam': priv, 'cohorts/c/cards/BON-5': card('BON-5', { ownerId: 'noam', stage: 'building' }) };
	const id = () => 'x';

	it('one tap: away, a period, cards handed to the crew; nothing others read says when', () => {
		const r = applyCommand(state, actor, { type: 'pause', cohortId: 'c', handOver: ['BON-5'] }, '2027-01-17T10:00:00Z', id);
		expect((r.docs['cohorts/c/members/noam'] as Member).away).toBe(true);
		expect((r.docs['cohorts/c/private/noam'] as MemberPrivate).pauses).toEqual([{ from: '2027-01-17T10:00:00Z' }]);
		expect(r.docs['cohorts/c/cards/BON-5']).toMatchObject({ stage: 'next' });
		expect((r.docs['cohorts/c/cards/BON-5'] as Card).ownerId).toBeUndefined();
		expect((r.docs['cohorts/c'] as Cohort).crews[0].building).toEqual({});
		expect(r.events).toEqual([]);
		// The member document (what the crew reads) has no time in it.
		expect(JSON.stringify(r.docs['cohorts/c/members/noam'])).not.toMatch(/2027/);
	});

	it('backdated up to 14 days, not more; back closes it', () => {
		const r = applyCommand(state, actor, { type: 'pause', cohortId: 'c', fromDay: '2027-01-05' }, '2027-01-17T10:00:00Z', id);
		expect((r.docs['cohorts/c/private/noam'] as MemberPrivate).pauses[0].from).toBe('2027-01-04T22:00:00.000Z');
		expect(() => applyCommand(state, actor, { type: 'pause', cohortId: 'c', fromDay: '2027-01-01' }, '2027-01-17T10:00:00Z', id)).toThrow('refused.pauseFrom');
		const away = { ...state, 'cohorts/c/private/noam': r.docs['cohorts/c/private/noam'], 'cohorts/c/members/noam': r.docs['cohorts/c/members/noam'] };
		const b = applyCommand(away, actor, { type: 'back', cohortId: 'c' }, '2027-01-20T10:00:00Z', id);
		expect((b.docs['cohorts/c/private/noam'] as MemberPrivate).pauses).toEqual([{ from: '2027-01-04T22:00:00.000Z', to: '2027-01-20T10:00:00Z' }]);
		expect((b.docs['cohorts/c/members/noam'] as Member).away).toBe(false);
	});
});
