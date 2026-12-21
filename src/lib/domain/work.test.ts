import { describe, expect, it } from 'vitest';
import type { Card, Cohort, Member, User } from './types.ts';
import { applyCommand } from './commands.ts';
import type { Work } from './work.ts';

const NOW = '2027-03-01T10:00:00.000Z';
const noam: User = { id: 'noam', name: 'Noam', email: 'n@x', locale: 'he', agreedAt: 'x', voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: ['c'], createdAt: 'x' };
const cohort = { id: 'c', name: 'C', courseIds: ['tz'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON', nextCardNumber: 3, crews: [{ id: 'a', name: 'A', memberIds: ['noam', 'eden'] }], status: 'running', ages: 'adult' } as unknown as Cohort;
const member: Member = { userId: 'noam', name: 'Noam', role: 'member', level: 'builder', away: false, active: true };
const card = (key: string, extra: Partial<Card>): Card => ({ key, crewId: 'a', title: key, why: '', stage: 'building', ownerId: 'noam', createdAt: NOW, movedAt: NOW, ...extra });
const me = { uid: 'noam', owner: false };
let n = 0;
const id = () => `id${n++}`;

describe('written work and the חיבור', () => {
	it('a piece is written, handed in, and moves to Show; it locks once approved', () => {
		const base = { 'users/noam': noam, 'cohorts/c': cohort, 'cohorts/c/members/noam': member };
		const draft = applyCommand({ ...base, 'cohorts/c/cards/BON-1': card('BON-1', {}) }, me, { type: 'writePiece', cohortId: 'c', key: 'BON-1', md: 'טיוטה', handIn: false }, NOW, id);
		const c1 = draft.docs['cohorts/c/cards/BON-1'] as Card;
		expect([c1.stage, c1.piece?.md, c1.piece?.handedIn]).toEqual(['building', 'טיוטה', undefined]);
		const handed = applyCommand({ ...base, 'cohorts/c/cards/BON-1': c1 }, me, { type: 'writePiece', cohortId: 'c', key: 'BON-1', md: 'שערים', handIn: true }, NOW, id);
		expect((handed.docs['cohorts/c/cards/BON-1'] as Card).stage).toBe('show');
		expect(() => applyCommand({ ...base, 'cohorts/c/cards/BON-1': card('BON-1', { stage: 'explain' }) }, me, { type: 'writePiece', cohortId: 'c', key: 'BON-1', md: 'x', handIn: false }, NOW, id)).toThrow('refused.pieceLocked');
		expect(() => applyCommand({ ...base, 'cohorts/c/cards/BON-1': card('BON-1', { ownerId: 'eden' }) }, me, { type: 'writePiece', cohortId: 'c', key: 'BON-1', md: 'x', handIn: true }, NOW, id)).toThrow('refused.notYourCard');
	});

	it('only my own shipped cards are chapters; publishing needs a title and a chapter', () => {
		const state = { 'users/noam': noam, 'cohorts/c': cohort, 'cohorts/c/members/noam': member, 'works/c_noam': null, 'cohorts/c/cards/BON-1': card('BON-1', { stage: 'shipped' }), 'cohorts/c/cards/BON-2': card('BON-2', { stage: 'show' }) };
		const cmd = { type: 'saveWork' as const, cohortId: 'c', courseId: 'tz', title: 'שערים', opening: '', chapters: ['BON-1'], on: true, library: true };
		const w = applyCommand(state, me, cmd, NOW, id).docs['works/c_noam'] as Work;
		expect(w).toMatchObject({ on: true, library: true, publishedAt: NOW, chapters: ['BON-1'] });
		// The link stays when saved again.
		expect((applyCommand({ ...state, 'works/c_noam': w }, me, { ...cmd, on: false }, NOW, id).docs['works/c_noam'] as Work)).toMatchObject({ link: w.link, on: false, library: false });
		expect(() => applyCommand(state, me, { ...cmd, chapters: ['BON-2'] }, NOW, id)).toThrow('refused.workChapter');
		expect(() => applyCommand(state, me, { ...cmd, title: ' ' }, NOW, id)).toThrow('refused.workEmpty');
	});
});
