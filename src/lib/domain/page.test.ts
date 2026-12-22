import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { isLessonOpen, keptPath, lessonDocPaths, lessonOpensOn, localDate } from './page.ts';
import { Refused, type Cohort, type KeptQuestion, type Lesson, type Member, type PageNote, type Question, type Reading } from './types.ts';

const NOW = '2027-01-10T09:00:00.000Z';
const guide: Actor = { uid: 'u-guide', owner: false };
const eden: Actor = { uid: 'u-eden', owner: false };
const noam: Actor = { uid: 'u-noam', owner: false };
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
const member = (userId: string, name: string, role: Member['role'], active = true): Member => ({ userId, name, role, level: 'apprentice', away: false, active });
const lesson = (id: string, week: number): Lesson => ({
	id,
	courseId: 'tz',
	n: week,
	week,
	title: id,
	locale: 'en',
	minutes: 20,
	version: 1,
	ship: 'Ship it.',
	explain: ['Why?'],
	home: 'Why?',
	blocks: [
		{ id: 'rows', kind: 'text', md: 'Rows.' },
		{ id: 'guide-rows', kind: 'guide', on: 'rows', md: 'Note.' },
		{ id: 'ship', kind: 'ship', md: 'Ship it.' }
	]
});

function world(extra: Docs = {}): Docs {
	return {
		'cohorts/c1': cohort,
		'cohorts/c1/members/u-guide': member('u-guide', 'Ronnie', 'guide'),
		'cohorts/c1/members/u-eden': member('u-eden', 'Eden', 'member'),
		'cohorts/c1/members/u-noam': member('u-noam', 'Noam', 'member'),
		'cohorts/c1/members/u-out': member('u-out', 'Gone', 'member', false),
		[lessonDocPaths('tz', 'gates')[0]]: lesson('gates', 1),
		[lessonDocPaths('tz', 'reckoning')[0]]: lesson('reckoning', 3),
		...extra
	};
}

let n = 0;
const ids = () => `id${++n}`;
function run(state: Docs, actor: Actor, cmd: Command, now = NOW) {
	n = 0;
	return applyCommand(state, actor, cmd, now, ids);
}
function refused(state: Docs, actor: Actor, cmd: Command, now = NOW): string {
	try {
		run(state, actor, cmd, now);
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	throw new Error('expected a refusal');
}

const ask = (body = 'Why 231?', blockId = 'rows', lessonId = 'gates'): Command => ({
	type: 'askQuestion',
	cohortId: 'c1',
	courseId: 'tz',
	lessonId,
	blockId,
	body
});

function asked(by: Actor = eden): { state: Docs; q: Question } {
	const r = run(world(), by, ask());
	const q = r.docs['cohorts/c1/questions/id1'] as Question;
	return { state: world({ 'cohorts/c1/questions/id1': q }), q };
}

describe('when a lesson opens', () => {
	it('week 1 on the start date, week 3 two weeks later, in the cohort time zone', () => {
		expect(lessonOpensOn(cohort, 1)).toBe('2027-01-10');
		expect(lessonOpensOn(cohort, 3)).toBe('2027-01-24');
		// 23:30 in UTC on the 9th is already the 10th in Jerusalem.
		expect(localDate('2027-01-09T23:30:00.000Z', 'Asia/Jerusalem')).toBe('2027-01-10');
		expect(isLessonOpen(cohort, 'tz', { id: 'gates', week: 1 }, '2027-01-09T23:30:00.000Z')).toBe(true);
		expect(isLessonOpen(cohort, 'tz', { id: 'reckoning', week: 3 }, NOW)).toBe(false);
	});

	it('earlier when the guide opens it, and only a guide may', () => {
		expect(refused(world(), eden, { type: 'openLesson', cohortId: 'c1', courseId: 'tz', lessonId: 'reckoning' })).toBe('refused.notGuide');
		const r = run(world(), guide, { type: 'openLesson', cohortId: 'c1', courseId: 'tz', lessonId: 'reckoning' });
		const next = r.docs['cohorts/c1'] as Cohort;
		expect(next.opened).toEqual(['tz/reckoning']);
		expect(isLessonOpen(next, 'tz', { id: 'reckoning', week: 3 }, NOW)).toBe(true);
	});
});

describe('askQuestion', () => {
	it('a member asks about one paragraph', () => {
		const { q } = asked();
		expect(q).toMatchObject({ id: 'id1', blockId: 'rows', authorId: 'u-eden', authorName: 'Eden', body: 'Why 231?', resolved: false, kept: false, nameInPrint: false });
	});

	it('refuses someone not in the cohort, or removed from it', () => {
		expect(refused(world(), { uid: 'stranger', owner: false }, ask())).toBe('refused.notInCohort');
		expect(refused(world(), outsider, ask())).toBe('refused.notInCohort');
	});

	it('refuses a block the lesson does not have, or a guide note', () => {
		expect(refused(world(), eden, ask('Q', 'nowhere'))).toBe('refused.noBlock');
		expect(refused(world(), eden, ask('Q', 'guide-rows'))).toBe('refused.noBlock');
	});

	it('refuses a lesson that has not opened yet, except to a guide', () => {
		expect(refused(world(), eden, ask('Q', 'rows', 'reckoning'))).toBe('refused.lessonClosed');
		expect(run(world(), guide, ask('Q', 'rows', 'reckoning')).docs['cohorts/c1/questions/id1']).toBeTruthy();
	});

	it('refuses empty and overlong text', () => {
		expect(refused(world(), eden, ask('   '))).toBe('refused.emptyText');
		expect(refused(world(), eden, ask('x'.repeat(2001)))).toBe('refused.tooLong');
	});
});

describe('answers and marking answered', () => {
	it('anyone in the cohort answers; a guide answer is marked', () => {
		const { state } = asked();
		const a = run(state, noam, { type: 'answerQuestion', cohortId: 'c1', questionId: 'id1', body: 'Halve it.' });
		const g = run(state, guide, { type: 'answerQuestion', cohortId: 'c1', questionId: 'id1', body: 'Count both ways.' });
		expect((a.docs['cohorts/c1/questions/id1'] as Question).answers[0]).toMatchObject({ authorName: 'Noam', guide: false });
		expect((g.docs['cohorts/c1/questions/id1'] as Question).answers[0]).toMatchObject({ authorName: 'Ronnie', guide: true });
	});

	it('the asker or a guide marks it answered; another member may not', () => {
		const { state } = asked();
		const cmd: Command = { type: 'setResolved', cohortId: 'c1', questionId: 'id1', resolved: true };
		expect(refused(state, noam, cmd)).toBe('refused.notYours');
		expect((run(state, eden, cmd).docs['cohorts/c1/questions/id1'] as Question).resolved).toBe(true);
		expect((run(state, guide, cmd).docs['cohorts/c1/questions/id1'] as Question).resolved).toBe(true);
	});
});

describe('kept questions', () => {
	const keep: Command = { type: 'keepQuestion', cohortId: 'c1', courseId: 'tz', questionId: 'id1', kept: true };
	const kept = keptPath('tz', 'c1', 'id1');

	it('only a guide keeps one; the copy has no name until the member says yes', () => {
		const { state } = asked();
		expect(refused(state, eden, keep)).toBe('refused.notGuide');
		const r = run(state, guide, keep);
		expect(r.docs[kept]).toMatchObject({ cohortName: 'Cohort 1', body: 'Why 231?', blockId: 'rows' });
		expect((r.docs[kept] as KeptQuestion).authorName).toBeUndefined();
	});

	it('the member chooses to be named, and the kept copy follows', () => {
		const { state } = asked();
		const k = run(state, guide, keep).docs;
		const s2 = { ...state, 'cohorts/c1/questions/id1': k['cohorts/c1/questions/id1'], [kept]: k[kept] };
		const name: Command = { type: 'setNameInPrint', cohortId: 'c1', courseId: 'tz', questionId: 'id1', nameInPrint: true };
		expect(refused(s2, noam, name)).toBe('refused.notYours');
		expect((run(s2, eden, name).docs[kept] as KeptQuestion).authorName).toBe('Eden');
	});

	it('under 18, no name is printed until both yeses exist (phase 9b)', () => {
		const young = { ...cohort, ages: 'under18' as const };
		const { state } = asked();
		const s2 = { ...state, 'cohorts/c1': young };
		const name: Command = { type: 'setNameInPrint', cohortId: 'c1', courseId: 'tz', questionId: 'id1', nameInPrint: true };
		expect(refused(s2, eden, name)).toBe('refused.needsBothYeses');
	});

	it('unkeeping removes the copy', () => {
		const { state } = asked();
		const k = run(state, guide, keep).docs;
		const s2 = { ...state, 'cohorts/c1/questions/id1': k['cohorts/c1/questions/id1'], [kept]: k[kept] };
		expect(run(s2, guide, { ...keep, kept: false } as Command).docs[kept]).toBeNull();
	});

	it('refuses a course that is not the question’s', () => {
		const { state } = asked();
		expect(refused(state, guide, { ...keep, courseId: 'other' } as Command)).toBe('refused.noQuestion');
	});
});

describe('guide notes on the page', () => {
	const add: Command = { type: 'savePageNote', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', blockId: 'rows', body: 'Fold the paper.' };

	it('a guide adds, changes and removes one; a member may not', () => {
		expect(refused(world(), eden, add)).toBe('refused.notGuide');
		const note = run(world(), guide, add).docs['cohorts/c1/pageNotes/id1'] as PageNote;
		expect(note).toMatchObject({ blockId: 'rows', authorName: 'Ronnie', body: 'Fold the paper.' });
		const s2 = world({ 'cohorts/c1/pageNotes/id1': note });
		const edit = run(s2, guide, { ...add, noteId: 'id1', body: 'Fold it twice.' } as Command);
		expect((edit.docs['cohorts/c1/pageNotes/id1'] as PageNote).body).toBe('Fold it twice.');
		expect(run(s2, guide, { ...add, noteId: 'id1', body: '' } as Command).docs['cohorts/c1/pageNotes/id1']).toBeNull();
	});
});

describe('answers have a limit', () => {
	it('so no question grows too big to change', () => {
		const { state, q } = asked();
		const full = { ...q, answers: Array.from({ length: 100 }, (_, i) => ({ id: `a${i}`, authorId: 'u-noam', authorName: 'Noam', guide: false, body: 'x', at: NOW })) };
		expect(refused({ ...state, 'cohorts/c1/questions/id1': full }, noam, { type: 'answerQuestion', cohortId: 'c1', questionId: 'id1', body: 'One more' })).toBe('refused.tooManyAnswers');
	});
});

describe('reading place', () => {
	it('remembers the block and when the end was reached, once', () => {
		const place: Command = { type: 'saveReadingPlace', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', blockId: 'rows', done: false };
		const r1 = run(world(), eden, place).docs['cohorts/c1/reading/u-eden'] as Reading;
		expect(r1).toEqual({ userId: 'u-eden', place: { 'tz/gates': 'rows' }, done: {} });
		const r2 = run(world({ 'cohorts/c1/reading/u-eden': r1 }), eden, { ...place, blockId: 'ship', done: true } as Command).docs['cohorts/c1/reading/u-eden'] as Reading;
		expect(r2.done).toEqual({ 'tz/gates': NOW });
		expect(refused(world(), outsider, place)).toBe('refused.notInCohort');
	});
});

describe('parseCommand for the page', () => {
	it('keeps the fields and refuses a bad id', () => {
		expect(parseCommand({ ...ask(), extra: 1 })).toEqual(ask());
		expect(() => parseCommand({ ...ask(), blockId: 'Bad Id' })).toThrow(Refused);
		expect(() => parseCommand({ type: 'setResolved', cohortId: 'c1', questionId: 'q', resolved: 'yes' })).toThrow(Refused);
	});
});

describe('a lesson in one language', () => {
	const [he, en] = lessonDocPaths('tz', 'gates');
	const only = (path: string): Docs => ({ ...world(), [he]: null, [en]: null, [path]: lesson('gates', 1) });

	it.each([['Hebrew', he], ['English', en]])('takes questions, notes and an early opening with only a %s copy', (_name, path) => {
		expect(needs(ask(), eden)).toEqual(expect.arrayContaining([he, en]));
		expect(Object.keys(run(only(path), eden, ask()).docs)).toHaveLength(1);
		expect(Object.keys(run(only(path), guide, { type: 'savePageNote', cohortId: 'c1', courseId: 'tz', lessonId: 'gates', blockId: 'rows', body: 'A note' }).docs)).toHaveLength(1);
		expect(run(only(path), guide, { type: 'openLesson', cohortId: 'c1', courseId: 'tz', lessonId: 'gates' }).docs['cohorts/c1']).toMatchObject({ opened: expect.arrayContaining(['tz/gates']) });
	});
});
