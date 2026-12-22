import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Command, type Docs } from './commands.ts';
import { nightOn, type GuestCommand } from './night.ts';
import { Refused, type NightLine, type OpenNight } from './types.ts';

const NOW = '2027-03-01T18:30:00.000Z';
const member = (userId: string, role = 'member') => ({ userId, name: userId, role, active: true });
function world(ages = 'adult') {
	const docs: Docs = {
		'cohorts/c': { id: 'c', courseIds: ['s'], crews: [], timeZone: 'UTC', ages },
		'cohorts/c/members/ronnie': member('ronnie', 'guide'),
		'cohorts/c/members/noam': member('noam'),
		'cohorts/c/members/gal': member('gal'),
		'cohorts/c/cards/BON-1': { key: 'BON-1', title: 'A', stage: 'shipped', ownerId: 'noam', explanation: { questions: [{ text: 'Why?' }], answers: { 0: { audioPath: 'p', at: NOW } } } },
		'cohorts/c/cards/BON-2': { key: 'BON-2', title: 'B', stage: 'building', ownerId: 'gal' }
	};
	let n = 0;
	const send = (uid: string, cmd: Command, now = NOW) => {
		const actor = { uid, owner: false };
		const read: Docs = Object.fromEntries(needs(cmd, actor).map((p) => [p, docs[p] ?? null]));
		for (const p of needs(cmd, actor, read)) read[p] ??= docs[p] ?? null;
		try {
			Object.assign(docs, applyCommand(read, actor, cmd, now, () => `id${++n}`).docs);
			return 'done';
		} catch (e) {
			if (e instanceof Refused) return e.key;
			throw e;
		}
	};
	const run = (uid: string, x: object, now?: string) => send(uid, parseCommand({ cohortId: 'c', ...x }), now);
	const plan = (keys = ['BON-1'], uid = 'ronnie') => run(uid, { type: 'planNight', title: 'Open night', startsLocal: '2027-03-01T18:00', endsLocal: '2027-03-01T21:00', keys });
	const night = () => docs['cohorts/c/nights/id1'] as OpenNight;
	const guest = (more: Partial<GuestCommand> = {}, now?: string, who = 'guest-1') => send(who, { type: 'leaveLine', cohortId: 'c', nightId: 'id1', key: 'BON-1', name: 'Dana', text: 'Lovely', ask: false, address: 'a', ...more }, now);
	const lines = () => Object.entries(docs).filter(([k]) => k.includes('/lines/')).map(([, v]) => v as NightLine);
	const yes = (uid = 'noam', q: number | null = 0) => run(uid, { type: 'answerNight', nightId: 'id1', key: 'BON-1', yes: true, q });
	const to = (x: string, uid = 'ronnie') => run(uid, { type: 'setNight', nightId: 'id1', to: x });
	return { docs, run, plan, night, guest, lines, yes, to };
}

describe('an open night', () => {
	it('is planned by a guide, with finished works only, and never with members under 18', () => {
		expect(world().plan(['BON-1'], 'noam')).toBe('refused.notGuide');
		expect(world().plan(['BON-2'])).toBe('refused.nightWorks');
		expect(world('under18').plan()).toBe('refused.nightAdults');
		const x = world();
		expect(x.plan()).toBe('done');
		expect(Object.keys(x.docs).some((k) => k.startsWith('users/noam/notices/'))).toBe(true);
	});
	it("holds a work only by its maker's yes, and opens only with one", () => {
		const x = world();
		x.plan();
		expect(x.to('open')).toBe('refused.nightNoYes');
		expect(x.yes('gal')).toBe('refused.notYourCard');
		expect(x.yes('noam', 3)).toBe('refused.noAnswer');
		expect([x.yes(), x.to('open', 'noam'), x.to('open')]).toEqual(['done', 'refused.notGuide', 'done']);
		expect(nightOn(x.night(), NOW)).toBe(true);
		expect(nightOn(x.night(), '2027-03-01T21:00:00.000Z')).toBe(false);
	});
	it('takes lines while it is on, at a person’s pace, and tells the maker of a question', () => {
		const x = world();
		x.plan();
		x.yes();
		expect(x.guest()).toBe('refused.nightClosed');
		x.to('open');
		expect(x.guest()).toBe('done');
		expect(x.guest({ text: 'Again' })).toBe('refused.nightSlow');
		expect(x.guest({ ask: true, text: 'How?' }, '2027-03-01T18:31:00.000Z')).toBe('done');
		expect(x.guest({ key: 'BON-2' }, '2027-03-01T18:32:00.000Z')).toBe('refused.nightClosed');
		expect(Object.entries(x.docs).filter(([k, v]) => k.startsWith('users/noam/') && (v as { text: string }).text === 'notice.nightAsk')).toHaveLength(1);
		expect(x.guest({}, '2027-03-01T21:00:00.000Z')).toBe('refused.nightClosed');
	});
	it('one guest cannot fill the night for the others, and a phone does not ring for each question', () => {
		const x = world();
		x.plan();
		x.yes();
		x.to('open');
		const at = (s: number) => new Date(Date.parse(NOW) + s * 1000).toISOString();
		const mine = Array.from({ length: 16 }, (_, i) => x.guest({ ask: true }, at(i * 2)));
		expect(mine.filter((r) => r === 'done')).toHaveLength(15);
		expect(mine.at(-1)).toBe('refused.nightFull');
		// Someone else in the same room, at the same moment.
		expect(x.guest({}, at(30), 'guest-2')).toBe('done');
		expect(Object.values(x.docs).filter((d) => (d as { text?: string })?.text === 'notice.nightAsk')).toHaveLength(1);
		const before = x.night().lines!['BON-1'];
		x.run('ronnie', { type: 'hideLine', nightId: 'id1', lineId: x.lines()[0].id });
		expect(x.night().lines!['BON-1']).toBe(before - 1);
	});
	it('takes no line for a maker who left the cohort', () => {
		const x = world();
		x.plan();
		x.yes();
		x.to('open');
		x.docs['cohorts/c/members/noam'] = { ...member('noam'), active: false };
		expect(x.guest()).toBe('refused.nightClosed');
	});
	it('is answered by the maker, and a line is hidden by the maker or a guide', () => {
		const x = world();
		x.plan();
		x.yes();
		x.to('open');
		x.guest();
		const at = { nightId: 'id1', lineId: x.lines()[0].id };
		expect(x.run('gal', { type: 'hideLine', ...at })).toBe('refused.notYourCard');
		expect(x.run('ronnie', { type: 'answerLine', ...at, text: 'Hi' })).toBe('refused.notYourCard');
		expect(x.run('noam', { type: 'answerLine', ...at, text: 'Thanks' })).toBe('done');
		expect(x.run('ronnie', { type: 'hideLine', ...at })).toBe('done');
		expect(x.lines()[0]).toMatchObject({ hidden: true, answer: { text: 'Thanks' } });
	});
	it('a guest’s line is never taken from a browser’s command', () => {
		expect(() => parseCommand({ type: 'leaveLine', cohortId: 'c', nightId: 'id1', key: 'BON-1', name: 'x', text: 'y', ask: false, address: 'a' })).toThrow('refused.badInput');
	});
});
