import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { Refused, type Cohort, type Course, type User } from './types.ts';

const NOW = '2026-12-20T10:00:00.000Z';
const owner: Actor = { uid: 'u-owner', owner: true };
const noam: Actor = { uid: 'u-noam', owner: false };

function user(id: string, name: string, locale: 'en' | 'he' = 'en'): User {
	return {
		id,
		name,
		email: `${id}@example.test`,
		locale,
		agreedAt: '2026-12-01T00:00:00.000Z',
		voiceMayBeRecorded: true,
		ageBand: 'adult',
		cohortIds: [],
		createdAt: '2026-12-01T00:00:00.000Z'
	};
}

const course: Course = {
	id: 'build-with-ai',
	title: { en: 'Build with AI', he: 'בונים עם AI' },
	weeks: 4,
	lessons: []
};

function state(): Docs {
	return {
		'users/u-owner': user('u-owner', 'Ronnie'),
		'users/u-noam': user('u-noam', 'Noam'),
		'courses/build-with-ai': course
	};
}

/** Ids handed out in order, as the server would. */
function ids(...list: string[]) {
	let i = 0;
	return () => {
		const id = list[i++];
		if (!id) throw new Error('the test ran out of ids');
		return id;
	};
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

const create: Extract<Command, { type: 'createCohort' }> = {
	type: 'createCohort',
	name: 'Cohort 1',
	courseIds: ['build-with-ai'],
	startsOn: '2027-01-10',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON'
};

describe('createCohort', () => {
	it('reads the owner and each course it names', () => {
		expect(needs(create, owner).sort()).toEqual(['courses/build-with-ai', 'users/u-owner']);
	});

	it('makes a forming cohort with the owner in it, and says so in its events', () => {
		const result = applyCommand(state(), owner, create, NOW, ids('c1', 'e1'));

		const cohort = result.docs['cohorts/c1'] as Cohort;
		expect(cohort).toEqual({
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
		});
		expect(result.docs['cohorts/c1/members/u-owner']).toEqual({
			userId: 'u-owner',
			name: 'Ronnie',
			role: 'owner',
			level: 'apprentice',
			away: false,
			active: true
		});
		expect(result.events).toEqual([
			{
				cohortId: 'c1',
				event: { id: 'e1', actorId: 'u-owner', type: 'cohort_created', refs: {}, at: NOW }
			}
		]);
	});

	it('gives the same result for the same input, because time and ids are passed in', () => {
		const a = applyCommand(state(), owner, create, NOW, ids('c1', 'e1'));
		const b = applyCommand(state(), owner, create, NOW, ids('c1', 'e1'));
		expect(a).toEqual(b);
	});

	it('does not change the state it was given', () => {
		const before = state();
		const copy = structuredClone(before);
		applyCommand(before, owner, create, NOW, ids('c1', 'e1'));
		expect(before).toEqual(copy);
	});

	it('is refused to anyone but the owner', () => {
		expect(refusal(() => applyCommand(state(), noam, create, NOW, ids('c1', 'e1')))).toBe(
			'refused.notOwner'
		);
	});

	it('is refused for a course that does not exist', () => {
		const cmd = { ...create, courseIds: ['no-such-course'] };
		expect(refusal(() => applyCommand(state(), owner, cmd, NOW, ids('c1', 'e1')))).toBe(
			'refused.unknownCourse'
		);
	});

	it('is refused for a date that is not on the calendar', () => {
		const cmd = { ...create, startsOn: '2027-02-30' };
		expect(refusal(() => applyCommand(state(), owner, cmd, NOW, ids('c1', 'e1')))).toBe(
			'refused.badDate'
		);
	});

	it('is refused for a time zone that does not exist', () => {
		const cmd = { ...create, timeZone: 'Mars/Olympus' };
		expect(refusal(() => applyCommand(state(), owner, cmd, NOW, ids('c1', 'e1')))).toBe(
			'refused.badTimeZone'
		);
	});

	it('is refused for an empty or very long name', () => {
		for (const name of ['', '   ', 'x'.repeat(81)]) {
			const cmd = { ...create, name };
			expect(refusal(() => applyCommand(state(), owner, cmd, NOW, ids('c1', 'e1')))).toBe(
				'refused.badName'
			);
		}
	});

	it('is refused for a card prefix that is not two to five capital letters', () => {
		for (const cardPrefix of ['B', 'bon', 'BONIMX', 'B-1']) {
			const cmd = { ...create, cardPrefix };
			expect(refusal(() => applyCommand(state(), owner, cmd, NOW, ids('c1', 'e1')))).toBe(
				'refused.badCardPrefix'
			);
		}
	});
});

describe('setLocale', () => {
	it('reads only the person who sends it', () => {
		expect(needs({ type: 'setLocale', locale: 'he' }, noam)).toEqual(['users/u-noam']);
	});

	it('changes that person’s language', () => {
		const result = applyCommand(state(), noam, { type: 'setLocale', locale: 'he' }, NOW, ids());
		expect(result.docs).toEqual({ 'users/u-noam': { ...user('u-noam', 'Noam'), locale: 'he' } });
		expect(result.events).toEqual([]);
	});

	it('changes nothing when the language is already set', () => {
		const result = applyCommand(state(), noam, { type: 'setLocale', locale: 'en' }, NOW, ids());
		expect(result).toEqual({ docs: {}, events: [] });
	});

	it('is refused to someone with no user document', () => {
		const stranger: Actor = { uid: 'u-stranger', owner: false };
		expect(
			refusal(() => applyCommand(state(), stranger, { type: 'setLocale', locale: 'he' }, NOW, ids()))
		).toBe('refused.noUser');
	});
});

describe('parseCommand', () => {
	it('accepts a well-formed command and keeps only the fields it knows', () => {
		expect(parseCommand({ type: 'setLocale', locale: 'he', role: 'owner' })).toEqual({
			type: 'setLocale',
			locale: 'he'
		});
		expect(parseCommand({ ...create })).toEqual(create);
	});

	it('refuses anything else as bad input', () => {
		const bad: unknown[] = [
			null,
			'setLocale',
			[],
			{},
			{ type: 'grantOwner' },
			{ type: 'setLocale', locale: 'fr' },
			{ type: 'setLocale' },
			{ ...create, courseIds: 'build-with-ai' },
			{ ...create, courseIds: [] },
			{ ...create, courseIds: [1] },
			{ ...create, name: 7 },
			{ ...create, courseIds: Array.from({ length: 21 }, (_, i) => `c${i}`) }
		];
		for (const x of bad) expect(refusal(() => parseCommand(x)), JSON.stringify(x)).toBe('refused.badInput');
	});
});
