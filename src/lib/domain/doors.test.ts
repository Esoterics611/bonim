import { describe, expect, it } from 'vitest';
import { applyCommand, type Actor, type Command, type Docs } from './commands.ts';
import { APPLY_LIMIT, wordCount } from './doors.ts';
import {
	Refused,
	type Application,
	type Cohort,
	type Invite,
	type Member,
	type MemberPrivate,
	type User
} from './types.ts';

const NOW = '2026-12-20T10:00:00.000Z';
const HASH = 'a'.repeat(64);
const owner: Actor = { uid: 'u-owner', owner: true };
const guide: Actor = { uid: 'u-guide', owner: false };
const noam: Actor = { uid: 'u-noam', owner: false };
const dana: Actor = { uid: 'u-dana', owner: false };
const visitor: Actor = { uid: 'visitor-1', owner: false };

function member(userId: string, name: string, role: Member['role'], active = true): Member {
	return { userId, name, role, level: 'apprentice', away: false, active };
}

const cohort: Cohort = {
	id: 'c1',
	name: 'Cohort 1',
	courseIds: ['build-with-ai'],
	startsOn: '2027-01-10',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON',
	nextCardNumber: 1,
	crews: [],
	status: 'forming',
	ages: 'adult'
};

function invite(over: Partial<Invite> = {}): Invite {
	return {
		id: HASH,
		cohortId: 'c1',
		role: 'member',
		many: false,
		expiresAt: '2026-12-27T10:00:00.000Z',
		createdBy: 'u-guide',
		createdAt: '2026-12-19T10:00:00.000Z',
		uses: [],
		revoked: false,
		...over
	};
}

function state(extra: Docs = {}): Docs {
	return {
		'cohorts/c1': cohort,
		'cohorts/c1/members/u-owner': member('u-owner', 'Ronnie', 'owner'),
		'cohorts/c1/members/u-guide': member('u-guide', 'Tal', 'guide'),
		'cohorts/c1/members/u-noam': member('u-noam', 'Noam', 'member'),
		...extra
	};
}

function ids(...list: string[]) {
	let i = 0;
	return () => list[i++] ?? `id-${i}`;
}

function refusal(fn: () => unknown): string {
	try {
		fn();
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	throw new Error('expected a refusal, but the command was applied');
}

const run = (s: Docs, actor: Actor, cmd: Command) => applyCommand(s, actor, cmd, NOW, ids('e1', 'e2', 'e3'));

const makeInvite = {
	type: 'createInvite',
	cohortId: 'c1',
	role: 'member',
	many: false,
	days: 7,
	codeHash: HASH
} as const;

describe('createInvite', () => {
	it('lets a guide make a link that ends after the days given, storing only the hash', () => {
		const result = run(state(), guide, makeInvite);
		expect(result.docs[`invites/${HASH}`]).toEqual(invite({ createdAt: NOW, expiresAt: '2026-12-27T10:00:00.000Z' }));
	});

	it('refuses a member', () => {
		expect(refusal(() => run(state(), noam, makeInvite))).toBe('refused.notGuide');
	});

	it('lets only the owner invite a guide', () => {
		expect(refusal(() => run(state(), guide, { ...makeInvite, role: 'guide' }))).toBe('refused.notOwner');
		expect(run(state(), owner, { ...makeInvite, role: 'guide' }).docs[`invites/${HASH}`]).toMatchObject({
			role: 'guide'
		});
	});

	it('refuses a link that lasts no days or more than 60', () => {
		expect(refusal(() => run(state(), guide, { ...makeInvite, days: 0 }))).toBe('refused.badDays');
		expect(refusal(() => run(state(), guide, { ...makeInvite, days: 61 }))).toBe('refused.badDays');
	});

	it('keeps an email in lower case, and refuses one that is not an email', () => {
		const result = run(state(), guide, { ...makeInvite, email: ' Dana@Example.TEST ' });
		expect(result.docs[`invites/${HASH}`]).toMatchObject({ email: 'dana@example.test' });
		expect(refusal(() => run(state(), guide, { ...makeInvite, email: 'dana' }))).toBe('refused.badEmail');
	});
});

describe('revokeInvite', () => {
	it('marks the invite revoked', () => {
		const result = run(state({ [`invites/${HASH}`]: invite() }), guide, {
			type: 'revokeInvite',
			cohortId: 'c1',
			inviteId: HASH
		});
		expect(result.docs[`invites/${HASH}`]).toMatchObject({ revoked: true });
	});

	it('lets only the owner take back a guide invite', () => {
		const s = state({ [`invites/${HASH}`]: invite({ role: 'guide' }) });
		const revoke = { type: 'revokeInvite', cohortId: 'c1', inviteId: HASH } as const;
		expect(refusal(() => run(s, guide, revoke))).toBe('refused.notOwner');
		expect(run(s, owner, revoke).docs[`invites/${HASH}`]).toMatchObject({ revoked: true });
	});

	it('refuses an invite of another cohort', () => {
		const other = state({ [`invites/${HASH}`]: invite({ cohortId: 'c2' }) });
		expect(refusal(() => run(other, guide, { type: 'revokeInvite', cohortId: 'c1', inviteId: HASH }))).toBe(
			'invite.unknown'
		);
	});
});

describe('joinCohort', () => {
	const join = {
		type: 'joinCohort',
		cohortId: 'c1',
		codeHash: HASH,
		name: 'Dana',
		locale: 'he',
		agree: true,
		adult: true,
		voiceMayBeRecorded: false,
		email: 'dana@example.test'
	} as const;
	const open = () => state({ [`invites/${HASH}`]: invite() });

	it('makes the person a member, with their own private record, and shows who used the invite', () => {
		const result = run(open(), dana, join);
		expect(result.docs['users/u-dana']).toEqual({
			id: 'u-dana',
			name: 'Dana',
			email: 'dana@example.test',
			locale: 'he',
			agreedAt: NOW,
			voiceMayBeRecorded: false,
			voiceSaidAt: NOW,
			ageBand: 'adult',
			cohortIds: ['c1'],
			createdAt: NOW
		} satisfies User);
		expect(result.docs['cohorts/c1/members/u-dana']).toEqual(member('u-dana', 'Dana', 'member'));
		expect(result.docs['cohorts/c1/private/u-dana']).toEqual({
			userId: 'u-dana',
			paid: false,
			pauses: []
		} satisfies MemberPrivate);
		expect((result.docs[`invites/${HASH}`] as Invite).uses).toEqual([{ userId: 'u-dana', name: 'Dana', at: NOW }]);
		expect(result.events[0].event).toMatchObject({ type: 'member_joined', refs: { userId: 'u-dana' } });
	});

	it('refuses someone under 18 before anything else, so nothing about them is written', () => {
		expect(refusal(() => run({}, dana, { ...join, adult: false }))).toBe('join.notYet');
	});

	it('refuses without agreement to the network rules', () => {
		expect(refusal(() => run(open(), dana, { ...join, agree: false }))).toBe('join.mustAgree');
	});

	it('explains an invite that is unknown, revoked, expired or already used', () => {
		expect(refusal(() => run(state(), dana, join))).toBe('invite.unknown');
		const with_ = (over: Partial<Invite>) => state({ [`invites/${HASH}`]: invite(over) });
		expect(refusal(() => run(with_({ revoked: true }), dana, join))).toBe('invite.revoked');
		expect(refusal(() => run(with_({ expiresAt: NOW }), dana, join))).toBe('invite.expired');
		const used = { uses: [{ userId: 'u-noam', name: 'Noam', at: NOW }] };
		expect(refusal(() => run(with_(used), dana, join))).toBe('invite.used');
		expect(run(with_({ ...used, many: true }), dana, join).docs['cohorts/c1/members/u-dana']).toBeTruthy();
	});

	it('lets only the person an invite names use it', () => {
		const named = state({ [`invites/${HASH}`]: invite({ email: 'tal@example.test' }) });
		expect(refusal(() => run(named, dana, join))).toBe('invite.otherEmail');
		expect(refusal(() => run(named, dana, { ...join, email: undefined }))).toBe('invite.otherEmail');
	});

	it('does not bring back someone the guide removed', () => {
		const removed = state({
			[`invites/${HASH}`]: invite({ many: true }),
			'cohorts/c1/members/u-dana': member('u-dana', 'Dana', 'member', false)
		});
		expect(refusal(() => run(removed, dana, join))).toBe('join.removed');
	});

	it('changes nothing for someone already in', () => {
		const result = run(state({ [`invites/${HASH}`]: invite({ many: true }) }), noam, join);
		expect(result).toEqual({ docs: {}, events: [] });
	});

	it('adds the cohort to someone who already has an account, keeping their name and language', () => {
		const tal: User = { ...joinedUser('u-dana', 'Dana Tal'), cohortIds: ['c0'] };
		const result = run({ ...open(), 'users/u-dana': tal }, dana, join);
		expect(result.docs['users/u-dana']).toMatchObject({ name: 'Dana Tal', locale: 'en', cohortIds: ['c0', 'c1'] });
	});

	it('keeps the GitHub login the server read, and sets it later for someone who came by email', () => {
		const result = run(open(), dana, { ...join, githubLogin: 'dana-builds' });
		expect(result.docs['users/u-dana']).toMatchObject({ githubLogin: 'dana-builds' });
		const later = run({ 'users/u-dana': joinedUser('u-dana', 'Dana') }, dana, { type: 'setGithubLogin', githubLogin: 'dana-b' });
		expect(later.docs['users/u-dana']).toMatchObject({ githubLogin: 'dana-b' });
	});

	it('keeps a cohort for under 18 closed while UNDER_18_OPEN is off', () => {
		const young = { ...open(), 'cohorts/c1': { ...cohort, ages: 'under18' } };
		expect(refusal(() => run(young, dana, join))).toBe('join.notYet');
	});
});

function joinedUser(id: string, name: string): User {
	return {
		id,
		name,
		email: `${id}@example.test`,
		locale: 'en',
		agreedAt: '2026-12-01T00:00:00.000Z',
		voiceMayBeRecorded: true,
		ageBand: 'adult',
		cohortIds: [],
		createdAt: '2026-12-01T00:00:00.000Z'
	};
}

describe('setUpOwner', () => {
	const setUp = { type: 'setUpOwner', name: 'Ronnie', email: 'Ronnie@Example.test', locale: 'he' } as const;

	it('gives the owner an account record once, and refuses anyone else', () => {
		expect(run({}, owner, setUp).docs['users/u-owner']).toMatchObject({ name: 'Ronnie', email: 'ronnie@example.test', cohortIds: [] });
		expect(run({ 'users/u-owner': joinedUser('u-owner', 'R') }, owner, setUp)).toEqual({ docs: {}, events: [] });
		expect(refusal(() => run({}, noam, setUp))).toBe('refused.notOwner');
	});
});

describe('the guide desk', () => {
	it('removes a member: their member document says inactive, and they are on no crew', () => {
		const crewed = state({
			'cohorts/c1': { ...cohort, crews: [{ id: 'k1', name: 'Aleph', memberIds: ['u-noam', 'u-dana'] }] },
			'cohorts/c1/members/u-noam': { ...member('u-noam', 'Noam', 'member'), crewId: 'k1' }
		});
		const result = run(crewed, guide, { type: 'removeMember', cohortId: 'c1', userId: 'u-noam' });
		expect(result.docs['cohorts/c1/members/u-noam']).toEqual(member('u-noam', 'Noam', 'member', false));
		expect((result.docs['cohorts/c1'] as Cohort).crews[0].memberIds).toEqual(['u-dana']);
	});

	it('does not let a member remove anyone, or a guide remove the owner or another guide', () => {
		expect(refusal(() => run(state(), noam, { type: 'removeMember', cohortId: 'c1', userId: 'u-guide' }))).toBe(
			'refused.notGuide'
		);
		expect(refusal(() => run(state(), guide, { type: 'removeMember', cohortId: 'c1', userId: 'u-owner' }))).toBe(
			'refused.notOwner'
		);
		expect(refusal(() => run(state(), guide, { type: 'removeMember', cohortId: 'c1', userId: 'u-guide' }))).toBe(
			'refused.notOwner'
		);
	});

	it('marks paid by hand', () => {
		const s = state({ 'cohorts/c1/private/u-noam': { userId: 'u-noam', paid: false, pauses: [] } });
		const result = run(s, guide, { type: 'setPaid', cohortId: 'c1', userId: 'u-noam', paid: true });
		expect(result.docs['cohorts/c1/private/u-noam']).toMatchObject({ paid: true });
	});

	it('makes a crew and moves a member into it', () => {
		const made = applyCommand(state(), guide, { type: 'createCrew', cohortId: 'c1', name: 'Aleph' }, NOW, ids('k1'));
		const withCrew = made.docs['cohorts/c1'] as Cohort;
		expect(withCrew.crews).toEqual([{ id: 'k1', name: 'Aleph', memberIds: [] }]);

		const moved = run(state({ 'cohorts/c1': withCrew }), guide, {
			type: 'assignCrew',
			cohortId: 'c1',
			userId: 'u-noam',
			crewId: 'k1'
		});
		expect((moved.docs['cohorts/c1'] as Cohort).crews[0].memberIds).toEqual(['u-noam']);
		expect(moved.docs['cohorts/c1/members/u-noam']).toMatchObject({ crewId: 'k1' });
	});
});

describe('applications', () => {
	const application = {
		type: 'applyToJoin',
		name: 'Dana',
		contact: 'dana@example.test',
		words: 'A tool that reads bus times aloud.',
		locale: 'en'
	} as const;

	it('keeps the application and counts it against the visitor', () => {
		const result = applyCommand({}, visitor, application, NOW, ids('a1'));
		expect(result.docs['applications/a1']).toEqual({
			id: 'a1',
			name: 'Dana',
			contact: 'dana@example.test',
			words: 'A tool that reads bus times aloud.',
			locale: 'en',
			at: NOW,
			status: 'new'
		} satisfies Application);
		expect(result.docs['rates/visitor-1']).toEqual({ windowStart: NOW, count: 1 });
	});

	it('keeps the course they chose before asking', () => {
		expect(applyCommand({}, visitor, { ...application, courseId: 'stat-arb' }, NOW, ids('a1')).docs['applications/a1']).toMatchObject({ courseId: 'stat-arb' });
	});

	it(`refuses more than ${APPLY_LIMIT} a day from one visitor`, () => {
		const full = { 'rates/visitor-1': { windowStart: '2026-12-20T01:00:00.000Z', count: APPLY_LIMIT } };
		expect(refusal(() => run(full, visitor, application))).toBe('apply.tooMany');
		const yesterday = { 'rates/visitor-1': { windowStart: '2026-12-19T09:00:00.000Z', count: APPLY_LIMIT } };
		expect(run(yesterday, visitor, application).docs['rates/visitor-1']).toEqual({ windowStart: NOW, count: 1 });
	});

	it('needs a link or some words, and no more than 200 words', () => {
		expect(refusal(() => run({}, visitor, { ...application, words: undefined }))).toBe('apply.needWork');
		expect(refusal(() => run({}, visitor, { ...application, words: 'word '.repeat(201) }))).toBe('apply.tooLong');
		expect(refusal(() => run({}, visitor, { ...application, words: undefined, link: 'javascript:alert(1)' }))).toBe(
			'apply.badLink'
		);
		expect(wordCount('  two   words ')).toBe(2);
	});

	it('lets a guide accept: an invite for one person is made and the application points to it', () => {
		const s = state({ 'applications/a1': { ...application, id: 'a1', at: NOW, status: 'new' } });
		const result = run(s, guide, {
			type: 'decideApplication',
			cohortId: 'c1',
			applicationId: 'a1',
			accept: true,
			codeHash: HASH
		});
		expect(result.docs['applications/a1']).toMatchObject({ status: 'accepted', decidedBy: 'u-guide', inviteId: HASH });
		expect(result.docs[`invites/${HASH}`]).toMatchObject({ cohortId: 'c1', role: 'member', many: false, applicationId: 'a1' });
	});

	it('lets a guide decline, and refuses a member', () => {
		const s = state({ 'applications/a1': { ...application, id: 'a1', at: NOW, status: 'new' } });
		const decline = { type: 'decideApplication', cohortId: 'c1', applicationId: 'a1', accept: false, codeHash: '' } as const;
		expect(run(s, guide, decline).docs['applications/a1']).toMatchObject({ status: 'declined' });
		expect(refusal(() => run(s, noam, decline))).toBe('refused.notGuide');
	});
});

describe('addMember: the owner adds someone already in the network', () => {
	const add = { type: 'addMember', cohortId: 'c1', userId: 'u-dana' } as const;
	const dana = joinedUser('u-dana', 'Dana');

	it('adds an adult who agreed to the rules, as a member', () => {
		const r = run(state({ 'users/u-dana': { ...dana, cohortIds: ['c0'] }, 'cohorts/c1/members/u-dana': null, 'cohorts/c1/private/u-dana': null }), owner, add);
		expect(r.docs['cohorts/c1/members/u-dana']).toMatchObject({ role: 'member', active: true, name: 'Dana' });
		expect((r.docs['users/u-dana'] as User).cohortIds).toEqual(['c0', 'c1']);
	});

	it('is for the owner only, and never for someone who has not agreed', () => {
		const s = state({ 'users/u-dana': dana, 'cohorts/c1/members/u-dana': null, 'cohorts/c1/private/u-dana': null });
		expect(refusal(() => run(s, guide, add))).toBe('refused.notOwner');
		expect(refusal(() => run({ ...s, 'users/u-dana': { ...dana, agreedAt: '' } }, owner, add))).toBe('join.mustAgree');
	});
});
