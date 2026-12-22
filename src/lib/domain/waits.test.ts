import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import type { Group, GroupCommand } from './groups.ts';
import { oncePer, suits, WAIT } from './waits.ts';
import { Refused, type Course, type MemberPrivate, type Notice, type User, type Wait } from './types.ts';

const NOW = '2026-12-22T10:00:00.000Z';
const owner: Actor = { uid: 'u-owner', owner: true };
const as = (uid: string): Actor => ({ uid, owner: false });
const user = (id: string, more: Partial<User> = {}): User => ({ id, name: id, email: `${id}@example.test`, locale: 'he', agreedAt: NOW, voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: [], createdAt: NOW, ...more });
const course = (id: string) => ({ id, title: { en: 'The Law Book', he: 'משפט' }, weeks: 1, lessons: [{ n: 1, week: 1, title: 'a', ship: '', id: 'l1' }] }) as unknown as Course;
const base: Docs = { 'users/u-owner': user('u-owner'), 'users/u-1': user('u-1'), 'courses/law': course('law'), 'courses/arb': course('arb') };
const key = 'b'.repeat(64);

let n = 0;
function run(all: Docs, actor: Actor, cmd: Command, now = NOW): Docs {
	const seen: Docs = {};
	for (const p of needs(cmd, actor)) seen[p] = all[p] ?? null;
	for (const p of needs(cmd, actor, seen)) seen[p] ??= all[p] ?? null;
	let first = cmd.type === 'openGroup';
	const { docs } = applyCommand(seen, actor, cmd, now, () => (first ? ((first = false), 'g1') : `id-${++n}`));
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
const wait = (more: Partial<Extract<Command, { type: 'waitFor' }>> = {}): Command => ({ type: 'waitFor', courseId: 'law', email: 'Dana@Example.test', days: [3, 2, 3], hours: ['evening'], keyHash: key, ...more });
const waits = (d: Docs) => Object.entries(d).filter(([p, w]) => p.startsWith('waits/') && w).map(([, w]) => w as Wait);
const open = (d: Docs, more: object = {}) => run(d, owner, { type: 'openGroup', courseId: 'law', guideId: 'u-owner', name: 'משפט, רביעי', firstEvening: '2027-03-17', time: '20:00', minutes: 90, seats: 2, door: 'open', ...more } as Command);
const sit = (more: Partial<Extract<GroupCommand, { type: 'sitDown' }>> = {}): Command => ({ type: 'sitDown', cohortId: 'g1', name: 'תמר', locale: 'he', agree: true, adult: true, letter: false, ...more });
const group = (d: Docs) => d['cohorts/g1'] as Group;
const told = (d: Docs, uid: string) => Object.entries(d).filter(([p]) => p.startsWith(`users/${uid}/notices/`)).map(([, x]) => (x as Notice).text);

describe('waiting for a course', () => {
	const visitor = as('visitor-1');
	it('keeps an address and good hours, with no account', () => {
		expect(waits(run(base, visitor, wait()))).toEqual([{ id: expect.any(String), courseId: 'law', email: 'dana@example.test', days: [2, 3], hours: ['evening'], at: NOW, keyHash: key }]);
		expect(refusal(() => run(base, visitor, wait({ email: 'dana' })))).toBe('refused.badEmail');
		expect(refusal(() => run(base, visitor, wait({ courseId: 'none' })))).toBe('refused.unknownCourse');
	});
	it('stops one visitor from filling the list', () => {
		let d = base;
		for (let i = 0; i < WAIT.aDay; i++) d = run(d, visitor, wait());
		expect(refusal(() => run(d, visitor, wait()))).toBe('apply.tooMany');
		expect(waits(run(d, visitor, wait(), '2026-12-24T10:00:00.000Z'))).toHaveLength(WAIT.aDay + 1);
	});
	it('is once for someone with an account, by the address they proved', () => {
		const d = run(run(base, as('u-1'), wait({ email: 'someone@else.test' })), as('u-1'), wait({ hours: ['morning'] }));
		expect(waits(d)).toMatchObject([{ userId: 'u-1', email: 'u-1@example.test', hours: ['morning'] }]);
		expect(waits(d)[0]).not.toHaveProperty('keyHash');
	});
	it('is taken back only by whoever left it', () => {
		const d = run(base, visitor, wait());
		const id = waits(d)[0].id;
		expect(refusal(() => run(d, visitor, { type: 'stopWaiting', waitId: id }))).toBe('wait.notYours');
		expect(refusal(() => run(d, visitor, { type: 'stopWaiting', waitId: id, keyHash: 'c'.repeat(64) }))).toBe('wait.notYours');
		expect(waits(run(d, as('visitor-2'), { type: 'stopWaiting', waitId: id, keyHash: key }))).toEqual([]);
		const mine = run(base, as('u-1'), wait());
		expect(refusal(() => run(mine, as('u-2'), { type: 'stopWaiting', waitId: 'law-u-1', keyHash: key }))).toBe('wait.notYours');
		expect(waits(run(mine, as('u-1'), { type: 'stopWaiting', waitId: 'law-u-1' }))).toEqual([]);
	});
	it('says nothing about who waits to a browser that sends the command itself', () => {
		expect(refusal(() => parseCommand({ type: 'waitFor', courseId: 'law', email: 'x@example.test', days: [], hours: [] }))).toBe('refused.badInput');
	});
	it('finds what suits most, and one of each person', () => {
		const w = (days: number[], hours: Wait['hours']) => ({ days, hours });
		expect(suits([w([2, 3], ['evening']), w([3], ['evening', 'morning']), w([], []), w([5], ['morning'])])).toEqual({ days: [3], hours: ['evening', 'morning'].sort((a) => (a === 'morning' ? -1 : 1)) });
		expect(suits([w([], [])])).toEqual({ days: [], hours: [] });
		expect(oncePer([{ email: 'a', at: '2', id: 'new' }, { email: 'a', at: '1', id: 'old' }] as Wait[]).map((x) => x.id)).toEqual(['new']);
	});
});

describe('opening a group for those who waited', () => {
	const all = run(run(run(base, as('visitor-1'), wait()), as('u-1'), wait()), as('visitor-1'), wait({ courseId: 'arb' }));
	const tell = waits(all).map((w) => w.id);
	it('marks those of its course, tells those with an account, and nobody twice', () => {
		const d = open(all, { tell });
		expect(waits(d).filter((w) => w.told).map((w) => w.courseId)).toEqual(['law', 'law']);
		expect(told(d, 'u-1')).toEqual(['notice.groupOpened']);
		const again = applyCommand(Object.fromEntries(Object.entries(d)), owner, { type: 'openGroup', courseId: 'law', guideId: 'u-owner', name: 'x', firstEvening: '2027-03-17', time: '20:00', minutes: 90, seats: 2, door: 'open', tell }, NOW, () => `z-${++n}`);
		expect(Object.keys(again.docs).filter((p) => p.startsWith('waits/'))).toEqual([]);
	});
	it('says nothing when the group is behind a link', () => {
		expect(waits(open(all, { tell, door: 'link' })).some((w) => w.told)).toBe(false);
	});
	it('erases them once they were written to: only its own, and only by its guide', () => {
		const d = open(all, { tell });
		const forget: Command = { type: 'forgetWaits', cohortId: 'g1', ids: tell };
		expect(refusal(() => run(d, as('u-1'), forget))).toBe('refused.notGuide');
		expect(waits(run(d, owner, forget)).map((w) => w.courseId)).toEqual(['arb']);
	});
});

describe('the line of a full group', () => {
	const full = () => run(run(open(base), as('u-a'), sit()), as('u-b'), sit());
	it('takes whoever asks for it, in order, and only when the group is full', () => {
		expect(refusal(() => run(full(), as('u-c'), sit()))).toBe('group.full');
		const d = run(run(full(), as('u-c'), sit({ line: true })), as('u-1'), sit({ line: true }));
		expect(group(d).waiting).toEqual(['u-c', 'u-1']);
		expect(group(d).seated).toHaveLength(2);
		expect(d['users/u-c']).toMatchObject({ cohortIds: [], asks: ['g1'] });
		expect(d['cohorts/g1/members/u-c']).toBeUndefined();
		// With a free seat, the same press is a seat.
		expect(group(run(open(base), as('u-c'), sit({ line: true }))).seated).toEqual(['u-c']);
	});
	it('needs 18 and the rules, like a seat', () => {
		expect(refusal(() => run(full(), as('u-c'), sit({ line: true, adult: false })))).toBe('join.notYet');
		expect(refusal(() => run(open(base, { door: 'link' }), as('u-c'), sit({ line: true })))).toBe('group.onlyLink');
	});
	it('hears of a seat however it was freed, and once', () => {
		const d = run(full(), as('u-1'), sit({ line: true }));
		const up = run(d, as('u-a'), { type: 'getUp', cohortId: 'g1' });
		expect(told(up, 'u-1')).toEqual(['notice.seatFree']);
		expect(told(run(up, as('u-b'), { type: 'getUp', cohortId: 'g1' }), 'u-1')).toEqual(['notice.seatFree']);
		expect(told(run(d, owner, { type: 'removeMember', cohortId: 'g1', userId: 'u-a' }), 'u-1')).toEqual(['notice.seatFree']);
		const more = { type: 'changeGroup', cohortId: 'g1', name: 'משפט, רביעי', firstEvening: '2027-03-17', time: '20:00', minutes: 90, seats: 3, door: 'open' } as Command;
		expect(told(run(d, owner, more), 'u-1')).toEqual(['notice.seatFree']);
		const sat = run(up, as('u-1'), sit());
		expect(group(sat).seated).toEqual(['u-b', 'u-1']);
		expect(group(sat)).not.toHaveProperty('waiting');
		expect(sat['users/u-1']).not.toHaveProperty('asks');
	});
	it('can be left, and the guide can give someone in it the free seat', () => {
		const d = run(full(), as('u-1'), sit({ line: true }));
		expect(group(run(d, as('u-1'), { type: 'takeBackAsk', cohortId: 'g1' }))).not.toHaveProperty('waiting');
		const give = { type: 'answerAsk', cohortId: 'g1', userId: 'u-1', accept: true } as const;
		expect(refusal(() => run(d, owner, give))).toBe('group.fullGuide');
		const given = run(run(d, as('u-a'), { type: 'getUp', cohortId: 'g1' }), owner, give);
		expect(group(given).seated).toEqual(['u-b', 'u-1']);
		expect(group(given)).not.toHaveProperty('waiting');
	});
});

it('whoever sits, and whoever guides, has an address of their own for their calendar; sitting again makes a new one', () => {
	const d = run(open(base), as('u-1'), sit());
	const code = (x: Docs, uid: string) => (x[`cohorts/g1/private/${uid}`] as MemberPrivate).calendar;
	expect(code(d, 'u-owner')).toBeTruthy();
	expect(code(d, 'u-1')).toBeTruthy();
	expect(code(d, 'u-1')).not.toBe(code(d, 'u-owner'));
	expect(code(run(run(d, as('u-1'), { type: 'getUp', cohortId: 'g1' }), as('u-1'), sit()), 'u-1')).not.toBe(code(d, 'u-1'));
});
