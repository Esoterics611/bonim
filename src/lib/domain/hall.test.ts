import { describe, expect, it } from 'vitest';
import { applyCommand, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { countHour, eveningPairs, eveningTable, hallRoom, usuallyFrom, makePairs, pairRound, roundOn, roomSafe, swapIn, type PairPerson, type RoomAt } from './hall.ts';
import { Refused, type Cohort, type Pair, type Table, type LiveSession, type Member, type Message, type Report, type Round, type User } from './types.ts';

const people = (n: number, over: (i: number) => Partial<PairPerson> = () => ({})): PairPerson[] =>
	Array.from({ length: n }, (_, i) => ({ id: `p${String(i + 1).padStart(2, '0')}`, away: false, hours: [], ...over(i) }));
const key = (a: string, b: string) => [a, b].sort().join('+');
/** Every two people who were in the same group, once for each round they were. */
function meetings(rounds: string[][][]): string[] {
	return rounds.flatMap((groups) => groups.flatMap((g) => g.flatMap((a, i) => g.slice(i + 1).map((b) => key(a, b)))));
}
const repeats = (rounds: string[][][]) => {
	const all = meetings(rounds);
	return all.length - new Set(all).size;
};

describe('phase 23: at a stop, hands, usual hours', () => {
	const cohort = { id: 'c', courseIds: ['stat'], crews: [], ages: 'adult' } as unknown as Cohort;
	const noam = { userId: 'noam', name: 'Noam', role: 'member', active: true } as Member;
	const at: RoomAt = { cohort, me: noam, pair: null, office: null, inside: [] };
	const run = (docs: Docs, uid: string, cmd: object) => applyCommand(docs, { uid, owner: false }, parseCommand(cmd), '2027-02-01T10:00:00.000Z', () => 'AbCdEfGhIjKl').docs;
	const base: Docs = { 'cohorts/c': cohort, 'cohorts/c/members/noam': noam, 'cohorts/c/members/ronnie': { userId: 'ronnie', name: 'Ronnie', role: 'guide', active: true }, 'cohorts/c/hands/noam': null };
	it('opens a table at a stop of a course the cohort takes, and at no other', () => {
		expect(hallRoom('try-stat.l1.p-mean', at, { uid: 'noam', owner: false }, 'now')).toEqual({ mic: true });
		expect(() => hallRoom('try-econ.l1.p-mean', at, { uid: 'noam', owner: false }, 'now')).toThrow('refused.notFound');
		expect(() => hallRoom('try-stat.l1', at, { uid: 'noam', owner: false }, 'now')).toThrow('refused.badInput');
	});
	it('a hand knows the table to sit at; only a guide comes, and not after an hour', () => {
		const up = run(base, 'noam', { type: 'callGuide', cohortId: 'c', where: '/path/stat/l1/p-mean', text: 'למה?' });
		expect(up['cohorts/c/hands/noam']).toMatchObject({ room: 'try-stat.l1.p-mean', text: 'למה?', name: 'Noam' });
		expect(run(base, 'noam', { type: 'callGuide', cohortId: 'c', where: '/made' })['cohorts/c/hands/noam']).toMatchObject({ room: 'open-abcdefghij' });
		const docs = { ...base, ...up };
		expect(() => run(docs, 'noam', { type: 'comeTo', cohortId: 'c', userId: 'noam' })).toThrow('refused.notGuide');
		expect(run(docs, 'ronnie', { type: 'comeTo', cohortId: 'c', userId: 'noam' })['cohorts/c/hands/noam']).toMatchObject({ coming: { name: 'Ronnie' } });
		const old = { ...docs, 'cohorts/c/hands/noam': { ...up['cohorts/c/hands/noam'], at: '2027-02-01T08:59:00.000Z' } };
		expect(() => run(old, 'ronnie', { type: 'comeTo', cohortId: 'c', userId: 'noam' })).toThrow('refused.handDown');
	});
	it('counts an hour once, and speaks only after two weeks', () => {
		let h = countHour(null, '2027-01-03T20:10:00')!;
		expect(countHour(h, '2027-01-03T20:50:00')).toBeNull();
		for (let d = 4; d <= 16; d++) for (const hour of [20, 21]) h = countHour(h, `2027-01-${String(d).padStart(2, '0')}T${hour}:05:00`)!;
		expect(usuallyFrom(h, '2027-01-16')).toBeNull();
		expect(usuallyFrom(h, '2027-01-17')).toBe(20);
	});
});

describe('partners', () => {
	it('pairs everyone once, with one three when the number is odd', () => {
		const groups = makePairs(people(7), [], { seed: 1 });
		expect(groups.flat().sort()).toEqual(people(7).map((p) => p.id));
		expect(groups.map((g) => g.length).sort()).toEqual([2, 2, 3]);
	});

	it('pairs 13 people over six rounds without anyone meeting the same partner twice', () => {
		const rounds: string[][][] = [];
		for (let n = 1; n <= 6; n++) rounds.push(makePairs(people(13), rounds, { seed: n }));
		expect(rounds.every((r) => r.flat().length === 13)).toBe(true);
		expect(repeats(rounds)).toBe(0);
	});

	it('prefers two people who can meet at the same hours', () => {
		const ps = people(4, (i) => ({ hours: i % 2 ? ['morning'] : ['evening'] }));
		const groups = makePairs(ps, [], { seed: 3 }).map((g) => g.sort());
		expect(groups.sort()).toEqual([
			['p01', 'p03'],
			['p02', 'p04']
		]);
	});

	it('a new partner matters more than the same hours', () => {
		const ps = people(4, (i) => ({ hours: i % 2 ? ['morning'] : ['evening'] }));
		const groups = makePairs(ps, [[['p01', 'p03'], ['p02', 'p04']]], { seed: 3 });
		expect(repeats([[['p01', 'p03'], ['p02', 'p04']], groups])).toBe(0);
	});

	it('puts someone who paused in a three, so a partner can help them back in', () => {
		const ps = people(6, (i) => ({ away: i === 0 }));
		const groups = makePairs(ps, [], { seed: 4 });
		const theirs = groups.find((g) => g.includes('p01'))!;
		expect(theirs).toHaveLength(3);
		// Five here make a pair and a three; the one who paused joins the pair.
		expect(groups.map((g) => g.length).sort()).toEqual([3, 3]);
	});

	it('two people who paused are never each other’s only partner', () => {
		const ps = people(6, (i) => ({ away: i < 2 }));
		const groups = makePairs(ps, [], { seed: 5 });
		for (const g of groups) expect(g.some((id) => !ps.find((p) => p.id === id)!.away)).toBe(true);
	});

	it('never pairs someone with a person they blocked', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const groups = makePairs(people(6), [], { seed, blocked: [['p01', 'p02']] });
			expect(groups.some((g) => g.includes('p01') && g.includes('p02'))).toBe(false);
		}
	});

	it('gives the same answer for the same seed', () => {
		expect(makePairs(people(9), [], { seed: 7 })).toEqual(makePairs(people(9), [], { seed: 7 }));
	});

	it('pairs last two weeks, counted from the cohort’s first day', () => {
		expect(pairRound('2027-01-10', 1)).toEqual({ n: 1, from: '2027-01-10', to: '2027-01-23' });
		expect(pairRound('2027-01-10', 3)).toEqual({ n: 3, from: '2027-02-07', to: '2027-02-20' });
	});
});

// ── Commands ─────────────────────────────────────────────────────────


const NOW = '2027-01-20T18:00:00.000Z';
const guide: Actor = { uid: 'u-guide', owner: false };
const eden: Actor = { uid: 'u-eden', owner: false };
const noam: Actor = { uid: 'u-noam', owner: false };
const cohort = (over: Partial<Cohort> = {}): Cohort => ({ id: 'c1', name: 'Cohort 1', courseIds: ['tz'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON', nextCardNumber: 1, crews: [], status: 'running', ages: 'adult', ...over });
const member = (userId: string, role: Member['role'] = 'member', over: Partial<Member> = {}): Member => ({ userId, name: userId.slice(2), role, level: 'apprentice', away: false, active: true, ...over });
const user = (id: string, over: Partial<User> = {}): User => ({ id, name: id.slice(2), email: `${id}@x.test`, locale: 'en', agreedAt: NOW, voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: ['c1'], createdAt: NOW, ...over });
function world(extra: Docs = {}): Docs {
	return {
		'cohorts/c1': cohort(),
		'cohorts/c1/members/u-guide': member('u-guide', 'guide'),
		'cohorts/c1/members/u-eden': member('u-eden'),
		'cohorts/c1/members/u-noam': member('u-noam'),
		'cohorts/c1/members/u-maya': member('u-maya'),
		'cohorts/c1/members/u-dana': member('u-dana'),
		'cohorts/c1/members/u-gone': member('u-gone', 'member', { active: false }),
		'cohorts/c1/rounds/r1': null,
		'users/u-eden': user('u-eden'),
		'users/u-noam': user('u-noam'),
		'users/u-out': user('u-out', { cohortIds: ['c9'] }),
		...extra
	};
}
let ids = 0;
const run = (state: Docs, actor: Actor, cmd: Record<string, unknown>) => applyCommand(state, actor, parseCommand(cmd as Command), NOW, () => `id${++ids}`);
const refusal = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	return 'allowed';
};

describe('which round it is', () => {
	it('round 1 until the cohort is two weeks in, then one more every two weeks', () => {
		expect(roundOn('2027-01-10', '2026-12-21')).toBe(1);
		expect(roundOn('2027-01-10', '2027-01-23')).toBe(1);
		expect(roundOn('2027-01-10', '2027-01-24')).toBe(2);
		expect(roundOn('2027-01-10', '2027-03-08')).toBe(5);
	});
});

describe('making pairs at the desk', () => {
	const plan = { type: 'planPairs', cohortId: 'c1', n: 1, groups: [['u-eden', 'u-noam'], ['u-maya', 'u-dana']] };

	it('keeps the proposal as a draft for two weeks that the guide can change before announcing', () => {
		const r = run(world(), guide, plan);
		expect(r.docs['cohorts/c1/rounds/r1']).toMatchObject({ n: 1, from: '2027-01-10', to: '2027-01-23', state: 'draft', groups: plan.groups.map((memberIds) => ({ memberIds })) });
		const groups = swapIn(plan.groups, 'u-noam', 'u-maya');
		expect(groups).toEqual([['u-eden', 'u-maya'], ['u-noam', 'u-dana']]);
		const swapped = run(world({ 'cohorts/c1/rounds/r1': r.docs['cohorts/c1/rounds/r1'] }), guide, { ...plan, groups });
		expect((swapped.docs['cohorts/c1/rounds/r1'] as Round).groups).toEqual([{ memberIds: ['u-eden', 'u-maya'] }, { memberIds: ['u-noam', 'u-dana'] }]);
	});

	it('announcing writes one pair for each group, and then the pairs are fixed', () => {
		const draft = run(world(), guide, plan).docs['cohorts/c1/rounds/r1'] as Round;
		const r = run(world({ 'cohorts/c1/rounds/r1': draft }), guide, { type: 'announcePairs', cohortId: 'c1', n: 1 });
		expect(r.docs['cohorts/c1/pairs/r1-0']).toEqual({ id: 'r1-0', n: 1, memberIds: ['u-eden', 'u-noam'], from: '2027-01-10', to: '2027-01-23' });
		expect(r.docs['cohorts/c1/pairs/r1-1']).toMatchObject({ memberIds: ['u-maya', 'u-dana'] });
		const done = world({ 'cohorts/c1/rounds/r1': r.docs['cohorts/c1/rounds/r1'] });
		expect(refusal(() => run(done, guide, plan))).toBe('refused.pairsAnnounced');
	});

	it('partners are members, never a guide, and never two people where one blocked the other', () => {
		expect(refusal(() => run(world(), guide, { ...plan, groups: [['u-eden', 'u-guide']] }))).toBe('refused.onlyMembersPair');
		const blocked = world({ 'users/u-noam': user('u-noam', { blocked: ['u-eden'] }) });
		expect(refusal(() => run(blocked, guide, plan))).toBe('refused.blockedPair');
		expect(run(blocked, guide, { ...plan, groups: [['u-eden', 'u-maya'], ['u-noam', 'u-dana']] }).docs['cohorts/c1/rounds/r1']).toBeTruthy();
	});

	it('only a guide makes pairs, only of active members, each once', () => {
		expect(refusal(() => run(world(), eden, plan))).toBe('refused.notGuide');
		expect(refusal(() => run(world(), guide, { ...plan, groups: [['u-eden', 'u-gone']] }))).toBe('refused.notInCohort');
		expect(refusal(() => run(world(), guide, { ...plan, groups: [['u-eden', 'u-noam'], ['u-eden', 'u-maya']] }))).toBe('refused.badInput');
	});
});

describe('settings for the hall', () => {
	it('says when someone can usually meet', () => {
		const r = run(world(), eden, { type: 'setHours', hours: ['evening', 'night'] });
		expect((r.docs['users/u-eden'] as User).hours).toEqual(['evening', 'night']);
		expect(() => parseCommand({ type: 'setHours', hours: ['dawn'] } as unknown as Command)).toThrow();
	});

	it('a block is kept with the person who blocks, and can be undone', () => {
		const r = run(world(), eden, { type: 'block', userId: 'u-noam' });
		expect((r.docs['users/u-eden'] as User).blocked).toEqual(['u-noam']);
		const again = run(world({ 'users/u-eden': r.docs['users/u-eden'] }), eden, { type: 'unblock', userId: 'u-noam' });
		expect((again.docs['users/u-eden'] as User).blocked).toEqual([]);
		expect(refusal(() => run(world(), eden, { type: 'block', userId: 'u-eden' }))).toBe('refused.badInput');
		// Only someone you share a cohort with, so a block cannot be used to find accounts.
		expect(refusal(() => run(world(), eden, { type: 'block', userId: 'u-out' }))).toBe('refused.notFound');
		expect(refusal(() => run(world({ 'users/u-none': null }), eden, { type: 'block', userId: 'u-none' }))).toBe('refused.notFound');
	});
});

describe('report', () => {
	const said: Message = { id: 'm1', authorId: 'u-noam', body: 'Something unkind', at: NOW };
	const withMessage = world({ 'cohorts/c1/channels/cohort/messages/m1': said });

	it('keeps a reported message as it was, and names who it is about', () => {
		const r = run(withMessage, eden, { type: 'report', cohortId: 'c1', kind: 'message', ref: 'cohort/m1', why: 'Not kind' });
		const report = Object.values(r.docs)[0] as Report;
		expect(report).toMatchObject({ by: 'u-eden', kind: 'message', ref: 'cohort/m1', about: 'u-noam', kept: 'Something unkind', why: 'Not kind', at: NOW, state: 'open' });
	});

	it('anyone in the cohort can report a person or a room; nobody can report what is not there', () => {
		expect(Object.values(run(world(), eden, { type: 'report', cohortId: 'c1', kind: 'person', ref: 'u-noam', why: '' }).docs)[0]).toMatchObject({ about: 'u-noam' });
		expect(Object.values(run(world(), eden, { type: 'report', cohortId: 'c1', kind: 'room', ref: 'quiet', why: 'Noise' }).docs)[0]).toMatchObject({ kind: 'room' });
		// A report about office hours is about the guide who holds them, so it never reaches them.
		expect(Object.values(run(world(), eden, { type: 'report', cohortId: 'c1', kind: 'room', ref: 'office-u-guide', why: 'x' }).docs)[0]).toMatchObject({ about: 'u-guide' });
		expect(refusal(() => run(world({ 'cohorts/c1/channels/cohort/messages/m1': null }), eden, { type: 'report', cohortId: 'c1', kind: 'message', ref: 'cohort/m1', why: '' }))).toBe('refused.notFound');
		expect(refusal(() => run(world(), { uid: 'u-out', owner: false }, { type: 'report', cohortId: 'c1', kind: 'person', ref: 'u-noam', why: '' }))).toBe('refused.notInCohort');
	});

	it('the person it is about cannot answer it; another guide or the owner can, and the reporter hears back', () => {
		const report: Report = { id: 'rp1', by: 'u-eden', kind: 'person', ref: 'u-guide', about: 'u-guide', why: 'x', at: NOW, state: 'open' };
		const s = world({ 'cohorts/c1/reports/rp1': report, 'cohorts/c1/members/u-guide2': member('u-guide2', 'guide') });
		expect(refusal(() => run(s, guide, { type: 'answerReport', cohortId: 'c1', reportId: 'rp1', answer: 'Seen' }))).toBe('refused.aboutYou');
		const r = run(s, { uid: 'u-guide2', owner: false }, { type: 'answerReport', cohortId: 'c1', reportId: 'rp1', answer: 'We spoke with them.' });
		expect(r.docs['cohorts/c1/reports/rp1']).toMatchObject({ state: 'answered', answer: 'We spoke with them.', answeredBy: 'u-guide2', answeredAt: NOW });
		expect(refusal(() => run(s, eden, { type: 'answerReport', cohortId: 'c1', reportId: 'rp1', answer: 'x' }))).toBe('refused.notGuide');
	});
});

describe('a guide hides a message', () => {
	const said: Message = { id: 'm1', authorId: 'u-noam', body: 'Off topic', at: NOW };
	const s = world({ 'cohorts/c1/channels/crew-a/messages/m1': said, 'cohorts/c1/hidden/crew-a_m1': null });

	it('takes the words out of the channel, keeps them for guides, and records who did it', () => {
		const r = run(s, guide, { type: 'hideMessage', cohortId: 'c1', channelId: 'crew-a', messageId: 'm1' });
		expect(r.docs['cohorts/c1/channels/crew-a/messages/m1']).toEqual({ id: 'm1', authorId: 'u-noam', body: '', at: NOW, hiddenBy: 'u-guide', hiddenAt: NOW });
		expect(r.docs['cohorts/c1/hidden/crew-a_m1']).toEqual({ channelId: 'crew-a', message: said, paths: [], by: 'u-guide', at: NOW });
		expect(r.events[0].event).toMatchObject({ type: 'messageHidden', actorId: 'u-guide', refs: { userId: 'u-noam' } });
		expect(refusal(() => run(s, eden, { type: 'hideMessage', cohortId: 'c1', channelId: 'crew-a', messageId: 'm1' }))).toBe('refused.notGuide');
	});
});

describe('office hours and tables', () => {
	it('a guide opens office hours until a time, and closes them', () => {
		const r = run(world({ 'cohorts/c1/tables/office-u-guide': null }), guide, { type: 'openOfficeHours', cohortId: 'c1', until: '2027-01-20T19:30:00.000Z' });
		expect(r.docs['cohorts/c1/tables/office-u-guide']).toEqual({ id: 'office-u-guide', kind: 'office', guideId: 'u-guide', until: '2027-01-20T19:30:00.000Z' });
		expect(refusal(() => run(world(), guide, { type: 'openOfficeHours', cohortId: 'c1', until: '2027-01-20T17:00:00.000Z' }))).toBe('refused.badInput');
		expect(refusal(() => run(world(), eden, { type: 'openOfficeHours', cohortId: 'c1', until: '2027-01-20T19:30:00.000Z' }))).toBe('refused.notGuide');
		const closed = run(world({ 'cohorts/c1/tables/office-u-guide': r.docs['cohorts/c1/tables/office-u-guide'] }), guide, { type: 'closeOfficeHours', cohortId: 'c1' });
		expect(closed.docs['cohorts/c1/tables/office-u-guide']).toBeNull();
	});

	it('“Go to your tables” from a live session, and the call back', () => {
		const live = { id: 'l1', state: 'live', courseId: 'tz', lessonId: 'gates', guideId: 'u-guide', marks: [], hands: [], sharers: [] } as unknown as LiveSession;
		const s = world({ 'cohorts/c1/live/l1': live });
		const out = run(s, guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: true });
		expect((out.docs['cohorts/c1/live/l1'] as LiveSession).tables).toBe(true);
		const back = run(world({ 'cohorts/c1/live/l1': out.docs['cohorts/c1/live/l1'] }), guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: false });
		expect((back.docs['cohorts/c1/live/l1'] as LiveSession).tables).toBe(false);
		expect(refusal(() => run(s, eden, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: true }))).toBe('refused.notGuide');
		expect(refusal(() => run(world({ 'cohorts/c1/live/l1': { ...live, state: 'ended' } }), guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: true }))).toBe('refused.liveNotStarted');
	});

	it('a workshop evening makes its pairs of who came, and only they may sit there', () => {
		expect(eveningPairs(['a', 'b', 'c', 'd', 'e'])).toEqual({ 0: ['a', 'b'], 1: ['c', 'd', 'e'] });
		expect(eveningPairs(['a'])).toEqual({});
		const live = { id: 'l1', state: 'live', workshopId: 'w1', courseId: 'tz', lessonId: 'gates', guideId: 'u-guide', marks: [], hands: [], sharers: [] } as unknown as LiveSession;
		const s = world({ 'cohorts/c1/live/l1': live });
		const c = s['cohorts/c1'] as Cohort;
		s['cohorts/c1'] = { ...c, crews: [...c.crews, { id: 'w-w1', name: 'W', workshopId: 'w1', memberIds: ['u-eden', 'u-sam'] }] };
		// The guide is in the room too, and someone who only listens: neither is given a pair.
		const sent = run(s, guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: true, to: 'pairs', among: ['u-guide', 'u-eden', 'u-other', 'u-sam'] }).docs['cohorts/c1/live/l1'] as LiveSession;
		expect(sent.groups).toEqual({ 0: ['u-eden', 'u-sam'] });
		expect(eveningTable(sent, 'u-eden')).toEqual({ room: 'ev-l1.1-0', partners: ['u-sam'] });
		const enter = (uid: string, evening: LiveSession, room = 'ev-l1.1-0', now = NOW, at = s['cohorts/c1'] as Cohort) => {
			try {
				hallRoom(room, { cohort: at, me: { userId: uid, role: 'member', active: true } as Member, pair: null, office: null, evening, inside: [] }, { uid, owner: false }, now);
				return 'in';
			} catch (e) {
				return (e as Refused).key;
			}
		};
		expect(enter('u-eden', sent)).toBe('in');
		expect(enter('u-other', sent)).toBe('refused.notYourRoom');
		expect(enter('u-eden', { ...sent, tables: false })).toBe('refused.tableClosed');
		// The clock ended, the last round's room, or a seat given up since.
		expect(enter('u-eden', { ...sent, tablesUntil: NOW })).toBe('refused.tableClosed');
		expect(enter('u-eden', { ...sent, pairRound: 2 })).toBe('refused.tableClosed');
		expect(enter('u-eden', sent, 'ev-l1.1-0', NOW, { ...(s['cohorts/c1'] as Cohort), crews: [] })).toBe('refused.notYourRoom');
	});

	it('the pair clock: to pairs for some minutes, and the clock is gone when called back', () => {
		const live = { id: 'l1', state: 'live', courseId: 'tz', lessonId: 'gates', guideId: 'u-guide', marks: [], hands: [], sharers: [] } as unknown as LiveSession;
		const out = run(world({ 'cohorts/c1/live/l1': live }), guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: true, minutes: 6, to: 'pairs' });
		const sent = out.docs['cohorts/c1/live/l1'] as LiveSession;
		expect(sent.tablesTo).toBe('pairs');
		expect(Date.parse(sent.tablesUntil!) - Date.parse(NOW)).toBe(6 * 60_000);
		const back = run(world({ 'cohorts/c1/live/l1': sent }), guide, { type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: false }).docs['cohorts/c1/live/l1'] as LiveSession;
		expect(back.tablesUntil).toBeUndefined();
	});
});

describe('safer rooms', () => {
	const g = { uid: 'u-guide', role: 'guide' as const };
	const g2 = { uid: 'u-guide2', role: 'guide' as const };
	const a = { uid: 'u-a', role: 'member' as const };
	const b = { uid: 'u-b', role: 'member' as const };
	const young = cohort({ ages: 'under18', hallHours: { from: '16:00', to: '21:30' } });
	const at = (local: string) => `2027-01-20T${local}:00.000Z`; // Jerusalem is UTC+2 in January

	it('18 and over: anyone may be in a room with anyone', () => {
		expect(roomSafe(cohort(), [g, a], at('12:00'))).toEqual({ ok: true });
	});

	it('under 18: a guide is never alone with one member', () => {
		expect(roomSafe(young, [g, a], at('16:00'))).toEqual({ ok: false, why: 'refused.aloneWithOne' });
		expect(roomSafe(young, [g, a, b], at('16:00'))).toEqual({ ok: true });
		expect(roomSafe(young, [g, g2, a], at('16:00'))).toEqual({ ok: true });
		expect(roomSafe(young, [a], at('16:00'))).toEqual({ ok: true });
		expect(roomSafe(young, [g], at('16:00'))).toEqual({ ok: true });
	});

	it('under 18: the hall is open only at its hours', () => {
		expect(roomSafe(young, [a, b], at('14:00'))).toEqual({ ok: true }); // 16:00 in Jerusalem
		expect(roomSafe(young, [a, b], at('13:59'))).toEqual({ ok: false, why: 'refused.hallClosed' });
		expect(roomSafe(young, [a, b], at('19:31'))).toEqual({ ok: false, why: 'refused.hallClosed' });
	});
});

describe('entering a table or a pair room', () => {
	const crews = [
		{ id: 'aleph', name: 'Aleph', memberIds: ['u-eden'] },
		{ id: 'bet', name: 'Bet', memberIds: ['u-noam'] }
	];
	const pair: Pair = { id: 'r1-0', n: 1, memberIds: ['u-eden', 'u-maya'], from: '2027-01-10', to: '2027-01-23' };
	const office: Table = { id: 'office-u-guide', kind: 'office', guideId: 'u-guide', until: '2027-01-20T19:00:00.000Z' };
	const at = (over: Partial<RoomAt> = {}): RoomAt => ({ cohort: cohort({ crews }), me: member('u-eden', 'member', { crewId: 'aleph' }), pair, office, inside: [], ...over });
	const as = (me: Member | null) => ({ me });
	const enter = (room: string, over: Partial<RoomAt> = {}, actor: Actor = eden) => refusal(() => hallRoom(room, at(over), actor, NOW));

	it('a member enters their crew, their pair, the quiet table, an open table and open office hours', () => {
		for (const room of ['crew-aleph', 'pair-r1-0', 'quiet', 'open-k3x9', 'office-u-guide']) expect(enter(room)).toBe('allowed');
	});

	it("a member cannot enter another crew's table or another pair's room", () => {
		expect(enter('crew-bet')).toBe('refused.notYourRoom');
		expect(enter('pair-r1-0', as(member('u-noam', 'member', { crewId: 'bet' })), noam)).toBe('refused.notYourRoom');
	});

	it('a guide may enter any crew or pair room of the cohort', () => {
		expect(enter('crew-bet', as(member('u-guide', 'guide')), guide)).toBe('allowed');
		expect(enter('pair-r1-0', as(member('u-guide', 'guide')), guide)).toBe('allowed');
	});

	it('someone outside the cohort, or removed from it, enters nothing', () => {
		expect(enter('quiet', as(null), { uid: 'u-x', owner: false })).toBe('refused.notInCohort');
		expect(enter('quiet', as(member('u-eden', 'member', { active: false })))).toBe('refused.notInCohort');
	});

	it('a crew, pair or office hours that are not there are refused, and so is a bad name', () => {
		expect(enter('crew-gimel')).toBe('refused.notFound');
		expect(enter('pair-r1-0', { pair: null })).toBe('refused.notFound');
		expect(enter('office-u-guide', { office: null })).toBe('refused.tableClosed');
		expect(enter('office-u-guide', { office: { ...office, until: '2027-01-20T17:59:00.000Z' } })).toBe('refused.tableClosed');
		for (const room of ['open-', 'Quiet', 'live_c1_l1', 'crew-aleph/x', 'dm-u-eden']) expect(enter(room)).toBe('refused.badInput');
	});

	it('the quiet table has no microphones; the others do', () => {
		expect(hallRoom('quiet', at(), eden, NOW)).toEqual({ mic: false });
		expect(hallRoom('crew-aleph', at(), eden, NOW)).toEqual({ mic: true });
	});

	it('under 18: a guide cannot join one member, and a member cannot join one guide', () => {
		const young = cohort({ crews, ages: 'under18', hallHours: { from: '16:00', to: '21:30' } });
		const g = member('u-guide', 'guide');
		expect(enter('crew-aleph', { cohort: young, me: g, inside: [{ uid: 'u-eden', role: 'member' }] }, guide)).toBe('refused.aloneWithOne');
		expect(enter('office-u-guide', { cohort: young, inside: [{ uid: 'u-guide', role: 'guide' }] })).toBe('refused.aloneWithOne');
		expect(enter('crew-aleph', { cohort: young, me: g, inside: [{ uid: 'u-eden', role: 'member' }, { uid: 'u-x', role: 'member' }] }, guide)).toBe('allowed');
		expect(enter('crew-aleph', { cohort: young, me: g, inside: [{ uid: 'u-guide2', role: 'guide' }, { uid: 'u-eden', role: 'member' }] }, guide)).toBe('allowed');
	});
});
