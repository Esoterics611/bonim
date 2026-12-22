import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { groupState, isGroup, nextEvening, seatsLeft, type Group, type GroupCommand } from './groups.ts';
import { Refused, type Cohort, type Course, type Door, type Invite, type LiveSession, type Member, type User } from './types.ts';

const NOW = '2026-12-22T10:00:00.000Z';
const owner: Actor = { uid: 'u-owner', owner: true };
const as = (uid: string): Actor => ({ uid, owner: false });
const user = (id: string, more: Partial<User> = {}): User => ({ id, name: id, email: `${id}@example.test`, locale: 'he', agreedAt: NOW, voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: [], createdAt: NOW, ...more });
const course = { id: 'law', title: { en: 'The Law Book', he: 'משפט' }, weeks: 3, face: { question: '?', about: '.', open: 'l2/p-a' }, lessons: [{ n: 1, week: 1, title: 'a', ship: '', id: 'l1' }, { n: 2, week: 2, title: 'b', ship: '', id: 'l2' }, { n: 3, week: 3, title: 'c', ship: '', id: 'l3' }, { n: 4, week: 1, title: 'g', shelf: true, id: 'g' }] } as unknown as Course;
const base: Docs = { 'users/u-owner': user('u-owner'), 'users/u-guide': user('u-guide'), 'courses/law': course };
const details = { name: 'משפט, רביעי', firstEvening: '2027-03-17', time: '20:00', minutes: 90, seats: 2, door: 'open' as Door };

/** Run it as the server does: read what it needs, twice, then apply. Nothing else is seen. */
function run(all: Docs, actor: Actor, cmd: Command, now = NOW): Docs {
	const seen: Docs = {};
	for (const p of needs(cmd, actor)) seen[p] = all[p] ?? null;
	for (const p of needs(cmd, actor, seen)) seen[p] ??= all[p] ?? null;
	let n = 0;
	const { docs } = applyCommand(seen, actor, cmd, now, () => (cmd.type === 'openGroup' && n++ === 0 ? 'g1' : `id-${cmd.type}-${actor.uid}-${n++}`));
	return { ...all, ...docs };
}
const refusal = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		return e instanceof Refused ? e.key : String(e);
	}
	return 'nothing refused';
};
const open = (more: Partial<typeof details> & { guideId?: string; line?: string } = {}) => run(base, owner, { type: 'openGroup', courseId: 'law', guideId: 'u-owner', ...details, ...more } as Command);
const sit = (more: Partial<Extract<GroupCommand, { type: 'sitDown' }>> = {}): Command => ({ type: 'sitDown', cohortId: 'g1', name: 'תמר', locale: 'he', agree: true, adult: true, letter: false, ...more });
const group = (d: Docs) => d['cohorts/g1'] as Group;

describe('opening a group', () => {
	it('makes a group of one course, with all its evenings, at the same hour when the clocks change', () => {
		const d = open({ guideId: 'u-guide', line: 'קוראים יחד.' });
		expect(group(d)).toMatchObject({ courseIds: ['law'], startsOn: '2027-03-17', evening: { day: 3, time: '20:00', minutes: 90 }, seats: 2, seated: [], guideId: 'u-guide', cardPrefix: 'TLB', line: 'קוראים יחד.' });
		const evenings = [1, 2, 3].map((n) => d[`cohorts/g1/live/evening-${n}`] as LiveSession);
		expect(evenings.map((e) => [e.lessonId, e.startsLocal, e.startsAt])).toEqual([
			['l1', '2027-03-17T20:00', '2027-03-17T18:00:00.000Z'],
			['l2', '2027-03-24T20:00', '2027-03-24T18:00:00.000Z'],
			// Israel's clocks move on 26 March 2027.
			['l3', '2027-03-31T20:00', '2027-03-31T17:00:00.000Z']
		]);
		expect((d['cohorts/g1/members/u-guide'] as Member).role).toBe('guide');
		expect((d['cohorts/g1/members/u-owner'] as Member).role).toBe('owner');
	});
	it('opens the first week and the section anyone may read, from the moment of sitting down', () => {
		expect(group(open()).opened).toEqual(['law/l1', 'law/g', 'law/l2']);
	});
	it('is for the owner, ahead of now, with a sane number of seats', () => {
		const cmd = { type: 'openGroup', courseId: 'law', guideId: 'u-owner', ...details } as Command;
		expect(refusal(() => run(base, as('u-guide'), cmd))).toBe('refused.notOwner');
		expect(refusal(() => open({ firstEvening: '2026-12-22', time: '11:00' }))).toBe('group.past');
		expect(refusal(() => open({ firstEvening: '2027-02-30' }))).toBe('refused.badDate');
		expect(refusal(() => open({ seats: 1 }))).toBe('group.badSeats');
	});
});

describe('sitting down', () => {
	it('gives a seat, an account, and the group first on their list', () => {
		const d = run(open(), as('u-1'), sit({ letter: true, email: 'T@Example.test' }));
		expect(group(d).seated).toEqual(['u-1']);
		expect(d['users/u-1']).toMatchObject({ name: 'תמר', email: 't@example.test', cohortIds: ['g1'], voiceMayBeRecorded: false });
		expect(d['users/u-1']).not.toHaveProperty('voiceSaidAt');
		expect(d['cohorts/g1/members/u-1']).toMatchObject({ role: 'member', active: true, letter: true });
	});
	it('keeps what someone with an account said about their voice', () => {
		const d = run({ ...open(), 'users/u-2': user('u-2', { cohortIds: ['old'] }) }, as('u-2'), sit());
		expect(d['users/u-2']).toMatchObject({ name: 'u-2', voiceMayBeRecorded: true, cohortIds: ['g1', 'old'] });
	});
	it('gives the last seat to one person', () => {
		const one = run(open(), as('u-1'), sit());
		const two = run(one, as('u-2'), sit());
		expect(seatsLeft(group(two))).toBe(0);
		expect(refusal(() => run(two, as('u-3'), sit()))).toBe('group.full');
		// Pressing twice is not two seats.
		expect(group(run(one, as('u-1'), sit())).seated).toEqual(['u-1']);
	});
	it('needs 18 and the rules', () => {
		expect(refusal(() => run(open(), as('u-1'), sit({ adult: false })))).toBe('join.notYet');
		expect(refusal(() => run(open(), as('u-1'), sit({ agree: false })))).toBe('join.mustAgree');
		expect(refusal(() => run({ ...open(), 'users/u-1': user('u-1', { ageBand: 'under18' }) }, as('u-1'), sit()))).toBe('join.notYet');
	});
	it('stays open for two weeks after the first evening', () => {
		const d = open();
		expect(groupState(group(d), '2027-03-30T10:00:00.000Z')).toBe('open');
		expect(groupState(group(d), '2027-03-31T10:00:00.000Z')).toBe('closed');
		expect(refusal(() => run(d, as('u-1'), sit(), '2027-03-31T10:00:00.000Z'))).toBe('group.closed');
	});
	it('frees the seat of whoever gets up, who may sit again; whoever was taken out may not', () => {
		const sat = run(open(), as('u-1'), sit());
		const up = run(sat, as('u-1'), { type: 'getUp', cohortId: 'g1' });
		expect(group(up).seated).toEqual([]);
		expect((up['cohorts/g1/members/u-1'] as Member).active).toBe(false);
		expect(group(run(up, as('u-1'), sit())).seated).toEqual(['u-1']);
		const out = run(sat, owner, { type: 'removeMember', cohortId: 'g1', userId: 'u-1' });
		expect(group(out).seated).toEqual([]);
		expect(refusal(() => run(out, as('u-1'), sit()))).toBe('join.removed');
		// Sat again, then taken out: the earlier leaving does not open the door.
		const again = run(run(up, as('u-1'), sit()), owner, { type: 'removeMember', cohortId: 'g1', userId: 'u-1' });
		expect(refusal(() => run(again, as('u-1'), sit()))).toBe('join.removed');
	});
});

describe('the doors', () => {
	const hash = 'a'.repeat(64);
	const invite = (more: Partial<Invite> = {}): Docs => ({ [`invites/${hash}`]: { id: hash, cohortId: 'g1', role: 'member', many: false, expiresAt: '2027-01-01T00:00:00.000Z', createdBy: 'u-owner', createdAt: NOW, uses: [], revoked: false, ...more } });

	it('ask: a request waits, and the guide says yes once', () => {
		const d = open({ door: 'ask' });
		expect(refusal(() => run(d, as('u-1'), sit()))).toBe('group.needWords');
		const asked = run(d, as('u-1'), sit({ words: 'כי אני רוצה להבין.' }));
		expect(group(asked).seated).toEqual([]);
		expect(asked['cohorts/g1/members/u-1']).toBeUndefined();
		expect(asked['users/u-1']).toMatchObject({ cohortIds: [], asks: ['g1'] });
		expect(Object.keys(asked).some((p) => p.startsWith('users/u-owner/notices/'))).toBe(true);
		const answer = { type: 'answerAsk', cohortId: 'g1', userId: 'u-1', accept: true } as const;
		expect(refusal(() => run(asked, as('u-1'), answer))).toBe('refused.notGuide');
		const yes = run(asked, owner, answer);
		expect(group(yes).seated).toEqual(['u-1']);
		expect(yes['users/u-1']).not.toHaveProperty('asks');
		expect(yes['cohorts/g1/asks/u-1']).toBeNull();
		expect(refusal(() => run(yes, owner, answer))).toBe('group.noAsk');
	});
	it('ask: a no is final for this group, and a request can be taken back', () => {
		const asked = run(open({ door: 'ask' }), as('u-1'), sit({ words: 'x' }));
		const no = run(asked, owner, { type: 'answerAsk', cohortId: 'g1', userId: 'u-1', accept: false });
		expect(refusal(() => run(no, as('u-1'), sit({ words: 'y' })))).toBe('group.saidNo');
		expect(run(asked, as('u-1'), { type: 'takeBackAsk', cohortId: 'g1' })['cohorts/g1/asks/u-1']).toBeNull();
	});
	it('ask: a yes to more people than there are seats is refused', () => {
		let d = open({ door: 'ask' });
		for (const u of ['u-1', 'u-2', 'u-3']) d = run(d, as(u), sit({ words: 'x' }));
		for (const userId of ['u-1', 'u-2']) d = run(d, owner, { type: 'answerAsk', cohortId: 'g1', userId, accept: true });
		expect(refusal(() => run(d, owner, { type: 'answerAsk', cohortId: 'g1', userId: 'u-3', accept: true }))).toBe('group.fullGuide');
	});
	it('link: only with a link that works, and it is used up', () => {
		const d = { ...open({ door: 'link' }), ...invite() };
		expect(refusal(() => run(d, as('u-1'), sit()))).toBe('group.onlyLink');
		expect(refusal(() => run({ ...d, ...invite({ revoked: true }) }, as('u-1'), sit({ codeHash: hash })))).toBe('invite.revoked');
		expect(refusal(() => run({ ...d, ...invite({ cohortId: 'other' }) }, as('u-1'), sit({ codeHash: hash })))).toBe('invite.unknown');
		expect(refusal(() => run({ ...d, ...invite({ email: 'other@example.test' }) }, as('u-1'), sit({ codeHash: hash, email: 'me@example.test' })))).toBe('invite.otherEmail');
		const sat = run(d, as('u-1'), sit({ codeHash: hash }));
		expect((sat[`invites/${hash}`] as Invite).uses).toHaveLength(1);
		expect(refusal(() => run(sat, as('u-2'), sit({ codeHash: hash })))).toBe('invite.used');
	});
	it('a link passes the guide, and never the number of seats', () => {
		const d = { ...open({ door: 'ask' }), ...invite({ many: true }) };
		const two = run(run(d, as('u-1'), sit({ codeHash: hash })), as('u-2'), sit({ codeHash: hash }));
		expect(refusal(() => run(two, as('u-3'), sit({ codeHash: hash })))).toBe('group.full');
	});
	it('the older doors keep to the seats too', () => {
		const full = run(run(open(), as('u-1'), sit()), as('u-2'), sit());
		expect(refusal(() => run({ ...full, 'users/u-3': user('u-3') }, owner, { type: 'addMember', cohortId: 'g1', userId: 'u-3' }))).toBe('group.full');
	});
	it('nobody sends another person in, or a seat of their own making, from a browser', () => {
		expect(refusal(() => parseCommand({ type: 'sitDown', cohortId: 'g1', email: 'x@example.test', agree: true, adult: true }))).toBe('refused.badInput');
	});
});

describe('changing a group', () => {
	const change = (more = {}): Command => ({ type: 'changeGroup', cohortId: 'g1', ...details, ...more });
	it('moves the evenings that are ahead, leaves a cancelled one, and tells whoever sits', () => {
		const sat: Docs = { ...run(open(), as('u-1'), sit()), 'cohorts/g1/live/evening-2': null };
		const d = run(sat, owner, change({ firstEvening: '2027-04-04', time: '19:30' }));
		expect(group(d).evening).toEqual({ day: 0, time: '19:30', minutes: 90 });
		expect((d['cohorts/g1/live/evening-1'] as LiveSession).startsLocal).toBe('2027-04-04T19:30');
		expect(d['cohorts/g1/live/evening-2']).toBeNull();
		expect((d['cohorts/g1/live/evening-3'] as LiveSession).startsLocal).toBe('2027-04-18T19:30');
		expect(Object.keys(d).filter((p) => p.startsWith('cohorts/g1/notices/'))).toHaveLength(1);
	});
	it('keeps to who sits, to the day it began, and to whoever guides it', () => {
		const full = run(run(open({ seats: 3 }), as('u-1'), sit()), as('u-2'), sit());
		expect(refusal(() => run(full, owner, change({ seats: 2 })))).toBe('nothing refused');
		expect(refusal(() => run(run(full, as('u-3'), sit()), owner, change({ seats: 2 })))).toBe('group.fewSeats');
		expect(refusal(() => run(full, owner, change({ firstEvening: '2027-04-07' }), '2027-03-20T10:00:00.000Z'))).toBe('group.stays');
		expect(refusal(() => run(full, as('u-1'), change()))).toBe('refused.notGuide');
	});
	it('a cohort made before groups is not one', () => {
		expect(isGroup({ id: 'c', courseIds: ['a', 'b'] } as unknown as Cohort)).toBe(false);
	});
	it('knows its next evening', () => {
		const g = group(open());
		expect(nextEvening(g, NOW)).toBe('2027-03-17T20:00');
		expect(nextEvening(g, '2027-03-18T10:00:00.000Z')).toBe('2027-03-24T20:00');
	});
});
