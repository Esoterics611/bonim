import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Docs } from './commands.ts';
import { Refused, type Voice } from './types.ts';

const NOW = '2027-02-01T10:00:00.000Z';
const STOP = 'stat/l1/p-two';
const member = (userId: string) => ({ userId, name: userId, role: 'member', level: 'apprentice', active: true });
function world(ageBand = 'adult') {
	const docs: Docs = {
		'users/noam': { id: 'noam', name: 'noam', ageBand },
		'cohorts/a': { id: 'a', startsOn: '2027-01-10', courseIds: ['stat'], crews: [{ id: 'x', memberIds: ['noam'] }], timeZone: 'UTC' },
		'cohorts/b': { id: 'b', startsOn: '2027-06-10', courseIds: ['stat'], crews: [] },
		'cohorts/early': { id: 'early', startsOn: '2026-06-10', courseIds: ['stat'], crews: [] },
		'cohorts/early/members/before': member('before'),
		'cohorts/z': { id: 'z', startsOn: '2027-06-10', courseIds: ['econ'], crews: [] },
		'cohorts/a/members/noam': member('noam'),
		'cohorts/a/members/gal': member('gal'),
		'cohorts/b/members/later': member('later'),
		'cohorts/z/members/other': member('other'),
		'courses/stat/lessons/l1_he': { id: 'l1', courseId: 'stat', title: 'L', minutes: 10, blocks: [{ id: 'p-one', kind: 'portion', md: 'One' }, { id: 't', kind: 'text', md: 'words' }, { id: 'p-two', kind: 'portion', md: 'Two' }, { id: 'u', kind: 'text', md: 'words' }] },
		'cohorts/a/cards/BON-1': { key: 'BON-1', crewId: 'x', title: 'T', why: '', stage: 'explain', ownerId: 'noam', lessonId: 'stat/l1', explanation: { mode: 'recorded', tries: 0, questions: [{ text: 'Why?' }], answers: { 0: { audioPath: 'p', at: NOW } } } }
	};
	const said = (c: string, u: string) => (docs[`cohorts/${c}/reading/${u}`] = { userId: u, place: {}, done: {}, tries: { [STOP]: { at: NOW, said: 'mine' } } });
	const run = (uid: string, x: object) => {
		const cmd = parseCommand(x);
		const actor = { uid, owner: false };
		const read: Docs = {};
		for (const p of needs(cmd, actor)) read[p] = docs[p] ?? null;
		for (const p of needs(cmd, actor, read)) read[p] ??= docs[p] ?? null;
		try {
			Object.assign(docs, applyCommand(read, actor, cmd, NOW, () => 'id').docs);
			return 'done';
		} catch (e) {
			if (e instanceof Refused) return e.key;
			throw e;
		}
	};
	const leave = (keep = 'cohort', uid = 'noam') => run(uid, { type: 'leaveVoice', cohortId: 'a', key: 'BON-1', q: 0, keep });
	const thank = (uid: string, from: string) => run(uid, { type: 'thankVoice', cohortId: 'a', id: 'BON-1-0', from });
	return { said, run, leave, thank, voice: () => docs['cohorts/a/voices/BON-1-0'] as Voice | null };
}

describe('voices at a stop', () => {
	it('stands at the last try of the lesson, only by its speaker', () => {
		const x = world();
		expect(x.leave('cohort', 'gal')).toBe('refused.notYourCard');
		expect(x.leave()).toBe('done');
		expect(x.voice()).toMatchObject({ stop: STOP, question: 'Why?', keep: 'cohort', thanks: [] });
	});
	it('reaches only who said their own sentence, once each', () => {
		const x = world();
		x.leave();
		expect(x.thank('gal', 'a')).toBe('refused.notFound');
		x.said('a', 'gal');
		expect([x.thank('gal', 'a'), x.thank('gal', 'a')]).toEqual(['done', 'done']);
		expect(x.voice()!.thanks).toEqual(['gal']);
	});
	it('reaches a later cohort of the course only when the speaker said so, and no other course', () => {
		const x = world();
		x.said('b', 'later');
		x.said('z', 'other');
		x.leave('cohort');
		expect(x.thank('later', 'b')).toBe('refused.notFound');
		x.leave('course');
		expect(x.thank('later', 'b')).toBe('done');
		x.said('early', 'before');
		expect(x.thank('before', 'early')).toBe('refused.notFound');
		expect(x.thank('other', 'z')).toBe('refused.notFound');
		// Listening from a cohort one is not in.
		expect(x.thank('other', 'b')).toBe('refused.notFound');
	});
	it('never leaves the cohort under 18', () => {
		expect(world('under18').leave('course')).toBe('refused.voiceCohortOnly');
		expect(world('under18').leave('cohort')).toBe('done');
	});
	it('comes down at once, by its speaker', () => {
		const x = world();
		x.leave();
		expect(x.run('gal', { type: 'removeVoice', cohortId: 'a', id: 'BON-1-0' })).toBe('refused.notFound');
		x.run('noam', { type: 'removeVoice', cohortId: 'a', id: 'BON-1-0' });
		expect(x.voice()).toBeNull();
	});
	it('a table instead of a recording, until something was recorded', () => {
		expect(world().run('noam', { type: 'explainMode', cohortId: 'a', key: 'BON-1', mode: 'live' })).toBe('refused.answered');
	});
});
