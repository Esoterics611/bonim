import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Docs, type Result } from './commands.ts';
import { applyWorkshop, mayRead, workshopNeeds, type WorkshopCommand } from './workshop.ts';
import { liveGrant } from './live.ts';
import { Refused } from './types.ts';
import type { Block, Card, Cohort, Course, LiveSession, Member, PathChoice, Workshop } from './types.ts';

const NOW = '2027-01-12T18:00:00.000Z';
const KEY = 'stat/lies';
const b = (id: string, kind: Block['kind'], more: Partial<Block> = {}): Block => ({ id, kind, md: 'words here', ...more });
const course: Course = { id: 'stat', field: 'stat', title: { he: 's', en: 's' }, weeks: 1, lessons: [{ id: 'l1', n: 1, week: 1, title: 'one', ship: 'a page' }], workshops: [{ id: 'lies', title: 'Data that lies', makes: 'a page', lessons: [1] }] };
const parts = ['p1', 'p2', 'p3'];
const lesson = { id: 'l1', courseId: 'stat', n: 1, week: 1, title: 'one', locale: 'he', minutes: 10, version: 1, ship: '', explain: [], home: '', blocks: [b('a', 'portion'), b('t', 'text'), ...parts.map((p) => b(p, 'part', { ref: `Piece ${p}` })), b('ship', 'ship')] };
const member = (userId: string, role: Member['role'] = 'member', more: Partial<Member> = {}): Member => ({ userId, name: userId, role, level: 'apprentice', away: false, active: true, ...more });
const cohort: Cohort = { id: 'c', name: 'C', courseIds: ['stat'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON', nextCardNumber: 5, crews: [], status: 'running', ages: 'adult' };
const G = { uid: 'ronnie', owner: false };
const people = ['noam', 'eden', 'tal', 'gal'];

/** A small world that keeps what each command writes. */
function world(seats = 2) {
	const docs: Docs = { 'cohorts/c': cohort, 'courses/stat': course, 'courses/stat/lessons/l1_he': lesson, 'cohorts/c/members/ronnie': member('ronnie', 'guide') };
	for (const p of people) {
		docs[`cohorts/c/members/${p}`] = member(p);
		docs[`cohorts/c/reading/${p}`] = { userId: p, place: {}, done: { 'stat/l1': NOW } };
	}
	let n = 0;
	const run = (uid: string, cmd: WorkshopCommand): Result => {
		const actor = { uid, owner: false };
		const parsed = parseCommand(cmd) as WorkshopCommand;
		const first = needs(parsed, actor);
		const read: Docs = Object.fromEntries(first.map((p) => [p, docs[p] ?? null]));
		for (const p of workshopNeeds(parsed, actor, read)) read[p] ??= docs[p] ?? null;
		const r = applyWorkshop(read, actor, parsed, NOW, () => `id${++n}`);
		for (const [p, d] of Object.entries(r.docs)) docs[p] = d;
		return r;
	};
	run('ronnie', { type: 'openWorkshop', cohortId: 'c', key: KEY, seats, evenings: ['2027-01-17T20:00', '2027-01-20T20:00'], minutes: 60 });
	const id = Object.keys(docs).find((k) => k.includes('/workshops/'))!.split('/').pop()!;
	const w = () => docs[`cohorts/c/workshops/${id}`] as Workshop;
	const at = { cohortId: 'c', workshopId: id };
	const sit = (uid: string) => run(uid, { type: 'takeSeat', ...at, key: KEY });
	return { docs, run, w, at, sit, evening: () => w().evenings[0], live: () => docs[`cohorts/c/live/${w().evenings[0]}`] as LiveSession, crew: () => (docs['cohorts/c'] as Cohort).crews[0] };
}
const why = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	return 'allowed';
};

describe('opening and seats', () => {
	it('makes two evenings with a ready order, and its own crew beside the home crews', () => {
		const x = world();
		expect(x.w()).toMatchObject({ key: KEY, seats: 2, memberIds: [], state: 'open' });
		expect(x.w().evenings).toHaveLength(2);
		expect(x.live()).toMatchObject({ workshopId: x.w().id, planAt: 0 });
		expect(x.live().plan!.reduce((n, p) => n + p.minutes, 0)).toBe(60);
		expect(x.crew()).toMatchObject({ workshopId: x.w().id, name: 'Data that lies' });
		expect(why(() => x.run('noam', { type: 'openWorkshop', cohortId: 'c', key: KEY, seats: 2, evenings: ['2027-01-17T20:00'], minutes: 60 }))).toBe('refused.notGuide');
	});
	it('gives the last seat once: whoever comes second is told it is full', () => {
		const x = world();
		x.sit('noam');
		x.sit('eden');
		expect(why(() => x.sit('tal'))).toBe('refused.workshopFull');
		expect(x.crew().memberIds).toEqual(['noam', 'eden']);
		expect((x.docs['cohorts/c/members/noam'] as Member).seats).toEqual([x.w().crewId]);
	});
	it('opens to a member after its tries, and to anyone a guide seats', () => {
		const x = world();
		x.docs['cohorts/c/reading/tal'] = null;
		expect(why(() => x.sit('tal'))).toBe('refused.workshopClosed');
		x.run('ronnie', { type: 'seatMember', ...x.at, userId: 'tal', seated: true });
		expect(x.w().memberIds).toEqual(['tal']);
	});
	it('leaving with a card in hand frees the seat, the piece and the empty card, and rounds off the path', () => {
		const x = world();
		x.sit('noam');
		x.sit('eden');
		x.run('ronnie', { type: 'dealParts', ...x.at, key: KEY });
		x.run('noam', { type: 'startWork', ...x.at, key: KEY });
		expect(x.docs['cohorts/c/cards/BON-5']).toMatchObject({ ownerId: 'noam', stage: 'building', lessonId: 'stat/l1', crewId: x.w().crewId });
		const r = x.run('noam', { type: 'leaveSeat', ...x.at, line: 'תודה, חוזר בפעם הבאה' });
		expect(x.w().memberIds).toEqual(['eden']);
		expect(Object.values(x.w().parts!)).not.toContain('noam');
		expect(x.docs['cohorts/c/cards/BON-5']).toBeNull();
		expect((x.docs['cohorts/c/paths/noam'] as PathChoice).left).toEqual({ [KEY]: NOW });
		expect(Object.entries(r.docs).filter(([p]) => p.startsWith('users/eden/notices/'))).toHaveLength(1);
		x.sit('noam');
		expect((x.docs['cohorts/c/paths/noam'] as PathChoice).left).toEqual({});
	});
	it('leaving keeps a card that has work in it', () => {
		const x = world();
		x.sit('noam');
		x.run('noam', { type: 'startWork', ...x.at, key: KEY });
		x.docs['cohorts/c/cards/BON-5'] = { ...(x.docs['cohorts/c/cards/BON-5'] as Card), piece: { md: 'half a page', at: NOW } };
		x.run('noam', { type: 'leaveSeat', ...x.at });
		expect(x.docs['cohorts/c/cards/BON-5']).toMatchObject({ ownerId: 'noam', stage: 'next', piece: { md: 'half a page' } });
	});
});

describe('the pieces', () => {
	it('are dealt so that fewer people than pieces hold two, and stay where they are when dealt again', () => {
		const x = world(3);
		x.sit('noam');
		x.sit('eden');
		x.run('ronnie', { type: 'dealParts', ...x.at, key: KEY });
		expect(x.w().parts).toEqual({ p1: 'noam', p2: 'eden', p3: 'noam' });
		x.sit('tal');
		x.run('ronnie', { type: 'givePart', ...x.at, key: KEY, partId: 'p3', userId: null });
		x.run('ronnie', { type: 'dealParts', ...x.at, key: KEY });
		expect(x.w().parts).toEqual({ p1: 'noam', p2: 'eden', p3: 'tal' });
	});
	it('are read by the holder and guides, by the seated once told, and never by others', () => {
		const x = world(3);
		x.sit('noam');
		x.sit('eden');
		x.run('ronnie', { type: 'dealParts', ...x.at, key: KEY });
		const read = (uid: string, guide = false) => mayRead(x.w(), 'p1', uid, guide);
		expect([read('noam'), read('eden'), read('gal'), read('ronnie', true)]).toEqual([true, false, false, true]);
		x.run('ronnie', { type: 'tellPart', ...x.at, partId: 'p1' });
		expect([read('eden'), read('gal')]).toEqual([true, false]);
		// Telling twice changes nothing, and a told piece is not handed on.
		expect(x.run('ronnie', { type: 'tellPart', ...x.at, partId: 'p1' }).docs).toEqual({});
		expect(why(() => x.run('ronnie', { type: 'givePart', ...x.at, key: KEY, partId: 'p1', userId: 'eden' }))).toBe('refused.partTold');
	});
	it('are marked only by the holder, and the mark does not pass on with the piece', () => {
		const x = world(3);
		x.sit('noam');
		x.sit('eden');
		x.run('ronnie', { type: 'dealParts', ...x.at, key: KEY });
		expect(why(() => x.run('eden', { type: 'markPart', ...x.at, partId: 'p1', pick: 2, text: 'x' }))).toBe('refused.notYourPart');
		x.run('noam', { type: 'markPart', ...x.at, partId: 'p1', pick: 2, text: 'no jump here' });
		expect(x.w().marks!.p1).toMatchObject({ pick: 2, text: 'no jump here' });
		x.run('ronnie', { type: 'givePart', ...x.at, key: KEY, partId: 'p1', userId: 'eden' });
		expect(x.w().marks!.p1).toBeUndefined();
	});
});

describe('the evening', () => {
	const seated = () => {
		const x = world(3);
		x.sit('noam');
		x.sit('eden');
		return x;
	};
	it('is entered by the seated and guides only', () => {
		const x = seated();
		const grant = (uid: string) => why(() => liveGrant({ cohort: x.docs['cohorts/c'] as Cohort, member: x.docs[`cohorts/c/members/${uid}`] as Member, live: { ...x.live(), state: 'live' }, lesson: null }, { uid, owner: false }, NOW));
		expect([grant('noam'), grant('gal'), grant('ronnie')]).toEqual(['allowed', 'refused.notSeated', 'allowed']);
	});
	it('moves its order, and puts only a shown draft on the table', () => {
		const x = seated();
		const at = { cohortId: 'c', liveId: x.evening() };
		x.run('ronnie', { type: 'movePlan', ...at, to: 2 });
		expect(x.live()).toMatchObject({ planAt: 2, planSince: NOW });
		x.run('noam', { type: 'startWork', ...x.at, key: KEY });
		x.docs['cohorts/c/cards/BON-5'] = { ...(x.docs['cohorts/c/cards/BON-5'] as Card), piece: { md: 'draft', at: NOW } };
		const put = () => x.run('ronnie', { type: 'putOnTable', ...at, cardKey: 'BON-5', minutes: 8 });
		expect(why(put)).toBe('refused.draftNotShown');
		expect(why(() => x.run('eden', { type: 'addNote', cohortId: 'c', key: 'BON-5', kind: 'works', text: 'nice' }))).toBe('refused.draftNotShown');
		x.run('noam', { type: 'showDraft', cohortId: 'c', key: 'BON-5', on: true });
		put();
		expect(x.live().onTable).toEqual({ cardKey: 'BON-5', until: '2027-01-12T18:08:00.000Z' });
		expect(why(() => x.run('eden', { type: 'pointTable', ...at, cardKey: 'BON-5', pick: 1 }))).toBe('refused.notYourTurn');
		x.run('noam', { type: 'pointTable', ...at, cardKey: 'BON-5', pick: 1 });
		expect(x.live().onTable?.pick).toBe(1);
		x.run('eden', { type: 'addNote', cohortId: 'c', key: 'BON-5', kind: 'question', text: 'why?' });
		expect((x.docs['cohorts/c/cards/BON-5'] as Card).notes).toMatchObject([{ by: 'eden', kind: 'question', text: 'why?' }]);
		expect(why(() => x.run('noam', { type: 'addNote', cohortId: 'c', key: 'BON-5', kind: 'works', text: 'me' }))).toBe('refused.noteOwn');
		expect(why(() => x.run('gal', { type: 'addNote', cohortId: 'c', key: 'BON-5', kind: 'works', text: 'me' }))).toBe('refused.notFound');
	});
	it('picks someone in the room to explain; they may pass once', () => {
		const x = seated();
		const at = { cohortId: 'c', liveId: x.evening() };
		const pick = (among: string[]) => x.run('ronnie', { type: 'pickSpeaker', ...at, workshopId: x.w().id, among });
		expect(why(() => pick(['ronnie', 'gal']))).toBe('refused.nobodyToPick');
		pick(['noam']);
		expect(x.live().speaker).toBe('noam');
		expect(why(() => x.run('eden', { type: 'passSpeaker', ...at }))).toBe('refused.notYourTurn');
		x.run('noam', { type: 'passSpeaker', ...at });
		pick(['noam', 'eden']);
		expect(x.live().speaker).toBe('eden');
		pick(['noam', 'eden']);
		expect(x.live()).toMatchObject({ speaker: 'noam', spoke: ['eden'] });
		expect(why(() => x.run('noam', { type: 'passSpeaker', ...at }))).toBe('refused.passedOnce');
	});
	it('closes for good', () => {
		const x = seated();
		x.run(G.uid, { type: 'closeWorkshop', ...x.at });
		expect(x.w().state).toBe('done');
		expect(why(() => x.sit('tal'))).toBe('refused.workshopDone');
	});
});

describe('the lesson page in an evening', () => {
	it('is opened for everyone by the guide, keeps the place for the recording, and never shows a piece', () => {
		const x = world();
		x.sit('noam');
		const at = { cohortId: 'c', liveId: x.evening(), key: KEY };
		expect(why(() => x.run('ronnie', { type: 'openPage', ...at, at: { lessonId: 'l1', blockId: 't' } }))).toBe('refused.liveNotStarted');
		x.docs[`cohorts/c/live/${x.evening()}`] = { ...x.live(), state: 'live', startedAt: '2027-01-12T17:59:00.000Z' };
		expect(why(() => x.run('noam', { type: 'openPage', ...at, at: { lessonId: 'l1', blockId: 't' } }))).toBe('refused.notGuide');
		x.run('ronnie', { type: 'openPage', ...at, at: { lessonId: 'l1', blockId: 't' } });
		expect(x.live()).toMatchObject({ page: { lessonId: 'l1', blockId: 't' }, marks: [{ blockId: 'l1.t', at: 60 }] });
		expect(why(() => x.run('ronnie', { type: 'openPage', ...at, at: { lessonId: 'l1', blockId: 'p1' } }))).toBe('refused.noBlock');
		expect(why(() => x.run('ronnie', { type: 'openPage', ...at, at: { lessonId: 'other', blockId: 't' } }))).toBe('refused.noBlock');
		x.run('ronnie', { type: 'openPage', ...at, at: null });
		expect(x.live().page).toBeUndefined();
		expect(x.live().marks).toHaveLength(1);
	});
});

describe('looking into an evening (phase 23)', () => {
	it('lets others of the cohort in only while it is on and opened, and only to listen', () => {
		const x = world();
		x.sit('noam');
		const enter = (live: Partial<LiveSession>) => liveGrant({ cohort: x.docs['cohorts/c'] as Cohort, member: x.docs['cohorts/c/members/eden'] as never, live: { ...x.live(), ...live }, lesson }, { uid: 'eden', owner: false }, NOW);
		expect(why(() => enter({ state: 'live' }))).toBe('refused.notSeated');
		expect(why(() => enter({ state: 'planned', open: true }))).toBe('refused.notSeated');
		expect(enter({ state: 'live', open: true })).toMatchObject({ sources: [], admin: false });
		// Whoever only listens is never given a microphone.
		const docs = { ...x.docs, [`cohorts/c/live/${x.evening()}`]: { ...x.live(), state: 'live', open: true } };
		const share = (userId: string) => why(() => applyCommand(docs, G, { type: 'allowShare', cohortId: 'c', liveId: x.evening(), userId, allowed: false }, NOW, () => 'id'));
		expect([share('eden'), share('noam')]).toEqual(['refused.notSeated', 'allowed']);
	});
});
