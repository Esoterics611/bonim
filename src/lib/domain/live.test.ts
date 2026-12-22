import { describe, expect, it } from 'vitest';
import { applyCommand, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { attend, chatBody, LIVE_TIME_ZONE, liveGrant, livePath, roomName, zonedToUtc } from './live.ts';
import { lessonDocPaths } from './page.ts';
import { Refused, type Attendance, type Cohort, type Lesson, type LiveSession, type Member } from './types.ts';

const NOW = '2027-01-14T17:50:00.000Z'; // 19:50 in Jerusalem
const guide: Actor = { uid: 'u-guide', owner: false };
const eden: Actor = { uid: 'u-eden', owner: false };
const gone: Actor = { uid: 'u-gone', owner: false };
const outsider: Actor = { uid: 'u-out', owner: false };

const cohort: Cohort = {
	id: 'c1',
	name: 'Cohort 1',
	courseIds: ['tz'],
	startsOn: '2027-01-10',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON',
	nextCardNumber: 1,
	crews: [],
	status: 'running',
	ages: 'adult'
};
const member = (userId: string, role: Member['role'], active = true): Member => ({ userId, name: userId, role, level: 'apprentice', away: false, active });
const lesson: Lesson = {
	id: 'gates',
	courseId: 'tz',
	n: 1,
	week: 1,
	title: 'Gates',
	locale: 'en',
	minutes: 20,
	version: 1,
	ship: 'Ship it.',
	explain: ['Why?'],
	home: 'Why?',
	blocks: [
		{ id: 'rows', kind: 'text', md: 'Rows.' },
		{ id: 'pairs', kind: 'text', md: 'Pairs.' },
		{ id: 'guide-rows', kind: 'guide', on: 'rows', md: 'Note.' }
	]
};
const planned: LiveSession = {
	id: 'l1',
	courseId: 'tz',
	lessonId: 'gates',
	guideId: 'u-guide',
	startsLocal: '2027-01-14T20:00',
	timeZone: LIVE_TIME_ZONE,
	startsAt: '2027-01-14T18:00:00.000Z',
	minutes: 90,
	state: 'planned',
	marks: [],
	hands: [],
	sharers: []
};

function world(live: LiveSession | null = planned): Docs {
	return {
		'cohorts/c1': cohort,
		'cohorts/c1/members/u-guide': member('u-guide', 'guide'),
		'cohorts/c1/members/u-eden': member('u-eden', 'member'),
		'cohorts/c1/members/u-gone': member('u-gone', 'member', false),
		'cohorts/c1/members/u-out': null,
		[lessonDocPaths('tz', 'gates')[0]]: lesson,
		[livePath('c1', 'l1')]: live
	};
}

function run(state: Docs, actor: Actor, cmd: Command, now = NOW) {
	let n = 0;
	return applyCommand(state, actor, parseCommand(cmd), now, () => `id${++n}`);
}
const refusal = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	return 'allowed';
};
const liveAfter = (r: { docs: Record<string, object | null> }) => r.docs[livePath('c1', 'l1')] as LiveSession;

describe('a lesson in one language', () => {
	const plan: Command = { type: 'planLive', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', startsLocal: '2027-01-14T20:00', minutes: 90 };
	const paths = lessonDocPaths('tz', 'gates');
	const rest = Object.fromEntries(Object.entries(world(null)).filter(([path]) => !paths.includes(path)));
	it('can have an evening, whichever language it is in, and a lesson with no page cannot', () => {
		for (const path of paths) expect(refusal(() => run({ ...rest, [path]: lesson }, { uid: 'u-guide', owner: false }, plan))).toBe('allowed');
		expect(refusal(() => run(rest, { uid: 'u-guide', owner: false }, plan))).toBe('refused.noLesson');
	});
});

describe('Jerusalem time', () => {
	it('turns a wall time into the instant, in winter and in summer', () => {
		expect(zonedToUtc('2027-01-14T20:00', LIVE_TIME_ZONE)).toBe('2027-01-14T18:00:00.000Z');
		expect(zonedToUtc('2027-07-14T20:00', LIVE_TIME_ZONE)).toBe('2027-07-14T17:00:00.000Z');
	});

	it('is right on both sides of the clock change', () => {
		// Israel moves its clocks forward at 02:00 on Friday 26 March 2027.
		expect(zonedToUtc('2027-03-25T20:00', LIVE_TIME_ZONE)).toBe('2027-03-25T18:00:00.000Z');
		expect(zonedToUtc('2027-03-26T20:00', LIVE_TIME_ZONE)).toBe('2027-03-26T17:00:00.000Z');
	});

	it('refuses an hour the clock skips', () => {
		expect(refusal(() => zonedToUtc('2027-03-26T02:30', LIVE_TIME_ZONE))).toBe('refused.noSuchTime');
	});
});

describe('planning a live session', () => {
	const plan: Command = { type: 'planLive', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', startsLocal: '2027-03-26T20:00', minutes: 90 };

	it('is refused to a member', () => {
		expect(refusal(() => run(world(null), eden, plan))).toBe('refused.notGuide');
	});

	it('stores the wall time in Jerusalem and the instant', () => {
		const r = run(world(null), guide, plan);
		const live = r.docs['cohorts/c1/live/id1'] as LiveSession;
		expect(live).toMatchObject({ startsLocal: '2027-03-26T20:00', timeZone: 'Asia/Jerusalem', startsAt: '2027-03-26T17:00:00.000Z', state: 'planned', guideId: 'u-guide' });
	});

	it('refuses a lesson the cohort does not take, and an odd length', () => {
		expect(refusal(() => run(world(null), guide, { ...plan, courseId: 'other' } as Command))).toBe('refused.noLesson');
		expect(refusal(() => run(world(null), guide, { ...plan, minutes: 5 } as Command))).toBe('refused.badMinutes');
	});

	it('changes a planned session in place, but not one already live', () => {
		const moved = run(world(), guide, { ...plan, liveId: 'l1', startsLocal: '2027-01-15T19:00' } as Command);
		expect(liveAfter(moved).startsAt).toBe('2027-01-15T17:00:00.000Z');
		expect(refusal(() => run(world({ ...planned, state: 'live' }), guide, { ...plan, liveId: 'l1' } as Command))).toBe('refused.liveStarted');
	});
});

describe('room tokens', () => {
	const grant = (actor: Actor, live: LiveSession = planned, now = NOW, m = world(live)[`cohorts/c1/members/${actor.uid}`] as Member | null, l: Lesson = lesson) => liveGrant({ cohort, member: m, live, lesson: l }, actor, now);

	it('lets a member in from 15 minutes before, to speak and show a camera only', () => {
		expect(refusal(() => grant(eden, planned, '2027-01-14T17:40:00.000Z'))).toBe('refused.liveNotOpen');
		const g = grant(eden);
		expect(g).toMatchObject({ room: roomName('c1', 'l1'), identity: 'u-eden', sources: ['camera', 'microphone'], admin: false });
	});

	it('gives the guide the screen and the room', () => {
		expect(grant(guide, planned, '2027-01-14T10:00:00.000Z')).toMatchObject({ sources: ['camera', 'microphone', 'screen_share', 'screen_share_audio'], admin: true });
	});

	it('lets a member share a screen once the guide allows it', () => {
		expect(grant(eden, { ...planned, sharers: ['u-eden'] }).sources).toContain('screen_share');
	});

	it('keeps out someone removed, someone from another cohort, and everyone once it ended', () => {
		expect(refusal(() => grant(gone))).toBe('refused.notInCohort');
		expect(refusal(() => grant(outsider))).toBe('refused.notInCohort');
		expect(refusal(() => grant(eden, { ...planned, state: 'ended' }))).toBe('refused.liveEnded');
	});

	it('keeps a member out while the lesson is still closed to them', () => {
		const later = { ...lesson, week: 3 };
		expect(refusal(() => grant(eden, planned, NOW, undefined, later))).toBe('refused.lessonClosed');
		expect(grant(guide, planned, NOW, undefined, later).admin).toBe(true);
	});
});

describe('during the session', () => {
	const live = { ...planned, state: 'live' as const, startedAt: '2027-01-14T18:00:00.000Z' };

	it('only the guide goes live, and the clock starts then', () => {
		expect(refusal(() => run(world(), eden, { type: 'goLive', cohortId: 'c1', liveId: 'l1' }))).toBe('refused.notGuide');
		expect(liveAfter(run(world(), guide, { type: 'goLive', cohortId: 'c1', liveId: 'l1' }))).toMatchObject({ state: 'live', startedAt: NOW });
	});

	it('"now" moves the page and keeps a mark in seconds from the start', () => {
		const now: Command = { type: 'setNow', cohortId: 'c1', liveId: 'l1', courseId: 'tz', lessonId: 'gates', blockId: 'pairs' };
		expect(refusal(() => run(world(), guide, now))).toBe('refused.liveNotStarted');
		expect(refusal(() => run(world(live), eden, now))).toBe('refused.notGuide');
		expect(refusal(() => run(world(live), guide, { ...now, blockId: 'guide-rows' } as Command))).toBe('refused.noBlock');
		const r = liveAfter(run(world(live), guide, now, '2027-01-14T18:12:30.000Z'));
		expect(r.liveBlockId).toBe('pairs');
		expect(r.marks).toEqual([{ blockId: 'pairs', at: 750 }]);
	});

	it('a raised hand joins the queue once; the floor takes it out', () => {
		const hand: Command = { type: 'raiseHand', cohortId: 'c1', liveId: 'l1', raised: true };
		const once = liveAfter(run(world(live), eden, hand));
		expect(once.hands).toEqual([{ userId: 'u-eden', at: NOW }]);
		expect(run(world(once), eden, hand).docs).toEqual({});
		expect(refusal(() => run(world(once), eden, { type: 'giveFloor', cohortId: 'c1', liveId: 'l1', userId: 'u-eden' }))).toBe('refused.notGuide');
		const floor = liveAfter(run(world(once), guide, { type: 'giveFloor', cohortId: 'c1', liveId: 'l1', userId: 'u-eden' }));
		expect(floor).toMatchObject({ floor: 'u-eden', hands: [] });
	});

	it('the guide allows a member to share, and takes it back', () => {
		const allow: Command = { type: 'allowShare', cohortId: 'c1', liveId: 'l1', userId: 'u-eden', allowed: true };
		expect(refusal(() => run(world(live), eden, allow))).toBe('refused.notGuide');
		const on = liveAfter(run(world(live), guide, allow));
		expect(on.sharers).toEqual(['u-eden']);
		expect(liveAfter(run(world(on), guide, { ...allow, allowed: false } as Command)).sharers).toEqual([]);
	});

	it('ending closes the room and lowers every hand', () => {
		const r = liveAfter(run(world({ ...live, hands: [{ userId: 'u-eden', at: NOW }] }), guide, { type: 'endLive', cohortId: 'c1', liveId: 'l1' }));
		expect(r).toMatchObject({ state: 'ended', endedAt: NOW, hands: [] });
	});
});

describe('attendance', () => {
	const none: Attendance = { userId: 'u-eden', liveSeconds: 0 };

	it('adds the time between joining and leaving, across a rejoin', () => {
		let a = attend(none, 'joined', '2027-01-14T18:00:00.000Z');
		a = attend(a, 'left', '2027-01-14T18:05:00.000Z');
		a = attend(a, 'joined', '2027-01-14T18:06:00.000Z');
		a = attend(a, 'left', '2027-01-14T18:07:30.000Z');
		expect(a).toEqual({ userId: 'u-eden', liveSeconds: 390 });
	});

	it('ignores a leaving with no joining, and a second joining', () => {
		expect(attend(none, 'left', NOW)).toEqual(none);
		const once = attend(none, 'joined', '2027-01-14T18:00:00.000Z');
		expect(attend(once, 'joined', '2027-01-14T18:01:00.000Z')).toEqual(once);
	});
});

describe('chat', () => {
	it('keeps the words and refuses nothing at all or too much', () => {
		expect(chatBody('  Mine is up: maya.pages  ')).toBe('Mine is up: maya.pages');
		expect(refusal(() => chatBody('   '))).toBe('refused.emptyText');
		expect(refusal(() => chatBody('x'.repeat(1001)))).toBe('refused.tooLong');
	});
});

describe('a session on a lesson in one language', () => {
	const [he, en] = lessonDocPaths('tz', 'gates');
	it.each([['Hebrew', he], ['English', en]])('is planned with only a %s copy', (_name, path) => {
		const state: Docs = { ...world(null), [he]: null, [en]: null, [path]: lesson };
		const r = run(state, { uid: 'u-guide', owner: false }, { type: 'planLive', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', startsLocal: '2027-01-14T20:00', minutes: 90 });
		expect(Object.values(r.docs)[0]).toMatchObject({ lessonId: 'gates', state: 'planned' });
	});
});
