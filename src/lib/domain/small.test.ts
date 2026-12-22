import { describe, expect, it } from 'vitest';
import { applyCommand, needs, parseCommand, type Docs } from './commands.ts';
import { pathOf, triesOf, type PathInput } from './path.ts';
import { Refused, type Card, type Course, type PathChoice } from './types.ts';

const NOW = '2027-03-01T10:00:00.000Z';
const lesson = (id: string) => ({ id, courseId: 's', n: Number(id[1]), week: 1, title: id, minutes: 10, locale: 'he', blocks: [{ id: 'p', kind: 'portion', md: 'One' }, { id: 't', kind: 'text', md: 'words' }] });
const course = { id: 's', field: 'stat', title: { he: 's', en: 's' }, weeks: 1, lessons: [1, 2].map((n) => ({ id: `l${n}`, n, week: 1, title: `L${n}`, ship: `Make ${n}` })), workshops: [{ id: 'w', title: 'W', makes: 'a page', lessons: [1, 2] }] } as unknown as Course;
const member = (userId: string, more = {}) => ({ userId, name: userId, role: 'member', level: 'apprentice', active: true, crewId: 'x', ...more });

function world() {
	const docs: Docs = {
		'cohorts/c': { id: 'c', courseIds: ['s'], startsOn: '2027-01-10', timeZone: 'UTC', cardPrefix: 'BON', nextCardNumber: 7, crews: [{ id: 'x', name: 'X', memberIds: ['noam'] }], ages: 'adult' },
		'courses/s': course,
		'courses/s/lessons/l1_he': lesson('l1'),
		'courses/s/lessons/l2_he': lesson('l2'),
		'cohorts/c/members/noam': member('noam'),
		'cohorts/c/members/gal': member('gal', { crewId: 'y' }),
		'cohorts/c/members/tal': member('tal'),
		'cohorts/c/reading/noam': { userId: 'noam', place: {}, done: {}, tries: { 's/l1/p': { at: NOW, said: 'mine' } } }
	};
	let n = 0;
	const run = (uid: string, x: object) => {
		const cmd = parseCommand({ cohortId: 'c', ...x });
		const actor = { uid, owner: false };
		const read: Docs = {};
		for (let i = 0; i < 2; i++) for (const p of needs(cmd, actor, i ? read : undefined)) read[p] ??= docs[p] ?? null;
		try {
			Object.assign(docs, applyCommand(read, actor, cmd, NOW, () => `n${++n}`).docs);
			return 'done';
		} catch (e) {
			if (e instanceof Refused) return e.key;
			throw e;
		}
	};
	const at = { courseId: 's', lessonId: 'l1' };
	const give = (md = 'a few lines', reader = 'gal') => run('noam', { type: 'writeSmall', ...at, md, handIn: true, reader });
	const card = () => docs['cohorts/c/cards/BON-7'] as Card;
	const path = (me = 'noam', more: Partial<PathInput> = {}) =>
		pathOf({ me, now: NOW, away: false, courses: [{ course, tries: { l1: triesOf(lesson('l1') as never), l2: triesOf(lesson('l2') as never) }, open: ['l1', 'l2'] }], reading: docs[`cohorts/c/reading/${me}`] as never, pairLines: [], cards: card() ? [card()] : [], sessions: [], partners: [me === 'noam' ? 'gal' : 'noam'], crew: true, choice: docs[`cohorts/c/paths/${me}`] as PathChoice | undefined, ...more }).find((s) => s.state === 'now')!;
	return { docs, run, at, give, card, path };
}

describe('a small work', () => {
	it('comes on the path after its lesson, only with a partner, and may be passed by', () => {
		const x = world();
		expect(x.path()).toMatchObject({ act: 'small', title: 'Make 1', lessonKey: 's/l1' });
		expect(x.path('noam', { partners: [] })).toMatchObject({ act: 'try', key: 's/l2/p' });
		x.run('noam', { type: 'skipSmall', ...x.at });
		expect(x.path()).toMatchObject({ act: 'try', key: 's/l2/p' });
	});
	it('is only for a lesson on the way, not the workshop’s own, and after its tries', () => {
		const x = world();
		expect(x.run('noam', { type: 'writeSmall', courseId: 's', lessonId: 'l2', md: 'x', handIn: false })).toBe('refused.noLesson');
		expect(x.run('gal', { type: 'writeSmall', ...x.at, md: 'x', handIn: false })).toBe('refused.triesFirst');
	});
	it('goes to my partner, who asks once, hears, and says it is clear', () => {
		const x = world();
		expect(x.give('x', 'noam')).toBe('refused.noReader');
		expect(x.give()).toBe('done');
		expect(x.card()).toMatchObject({ stage: 'show', small: true, reviewerId: 'gal', lessonId: 's/l1' });
		// The writer goes on; the partner, of another crew, is asked to read.
		expect(x.path()).toMatchObject({ act: 'try', key: 's/l2/p' });
		expect(x.path('gal')).toMatchObject({ act: 'read', cardKey: 'BON-7' });
		expect(x.run('tal', { type: 'readSmall', key: 'BON-7', works: '', question: 'Why?' })).toBe('refused.readerApproves');
		expect(x.run('gal', { type: 'readSmall', key: 'BON-7', works: 'clear', question: 'Why?' })).toBe('done');
		expect(x.path()).toMatchObject({ act: 'explain', cardKey: 'BON-7' });
		expect(x.run('gal', { type: 'hearSmall', key: 'BON-7', passed: true, why: '' })).toBe('refused.noAnswer');
		x.docs['cohorts/c/cards/BON-7'] = { ...x.card(), explanation: { ...x.card().explanation!, answers: { 0: { audioPath: 'p', at: NOW } } } };
		expect(x.path('gal')).toMatchObject({ act: 'hear' });
		expect(x.run('gal', { type: 'hearSmall', key: 'BON-7', passed: true, why: '' })).toBe('done');
		expect(x.card().stage).toBe('shipped');
	});
	it('one more round comes back to me with the line, and I can hand it on again', () => {
		const x = world();
		x.give();
		x.run('gal', { type: 'readSmall', key: 'BON-7', works: '', question: 'Why?' });
		x.docs['cohorts/c/cards/BON-7'] = { ...x.card(), explanation: { ...x.card().explanation!, answers: { 0: { audioPath: 'p', at: NOW } } } };
		expect(x.run('gal', { type: 'hearSmall', key: 'BON-7', passed: false, why: 'the numbers' })).toBe('done');
		expect(x.path()).toMatchObject({ act: 'sentBack', cardKey: 'BON-7' });
		expect(x.give('better')).toBe('done');
		expect(x.card()).toMatchObject({ stage: 'show', piece: { md: 'better' } });
	});
	it('does not move on the board, and a new order keeps what I wrote', () => {
		const x = world();
		x.give();
		expect(x.run('gal', { type: 'moveCard', key: 'BON-7', to: 'explain' })).toBe('refused.smallOnPath');
		x.run('noam', { type: 'setPath', order: ['s/w'] });
		expect((x.docs['cohorts/c/paths/noam'] as PathChoice).small).toEqual({ 's/l1': 'BON-7' });
	});
});
