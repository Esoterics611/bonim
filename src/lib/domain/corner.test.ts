import { describe, expect, it } from 'vitest';
import type { Card, Support, SupportInvite, User } from './types.ts';
import { applyCommand } from './commands.ts';
import { canSee } from './corner.ts';

const H = 'a'.repeat(64);
const noam: User = { id: 'noam', name: 'Noam', email: 'n@x', locale: 'he', agreedAt: 'x', voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: ['c'], createdAt: 'x' };
const NOW = '2027-01-17T10:00:00.000Z';
let n = 0;
const id = () => `id${n++}`;

describe('in your corner', () => {
	it('each item is off until the member turns it on; an ended support shows nothing', () => {
		const s = { shares: ['week' as const], endedAt: undefined };
		expect([canSee(s, 'week'), canSee(s, 'scores'), canSee({ ...s, endedAt: NOW }, 'week'), canSee(null, 'week')]).toEqual([true, false, false, false]);
	});

	it('invite, accept, end: up to three, never oneself', () => {
		const inv = applyCommand({ 'users/noam': noam, [`supportInvites/${H}`]: null }, { uid: 'noam', owner: false }, { type: 'inviteSupporter', codeHash: H, shares: ['week', 'try'] }, NOW, id);
		const invite = inv.docs[`supportInvites/${H}`] as SupportInvite;
		expect(invite.shares).toEqual(['week', 'try']);
		const state = { [`supportInvites/${H}`]: invite, 'users/noam': noam };
		expect(() => applyCommand(state, { uid: 'noam', owner: false }, { type: 'acceptSupport', codeHash: H, memberId: 'noam', name: 'N' }, NOW, id)).toThrow('corner.self');
		const acc = applyCommand(state, { uid: 'michal', owner: false }, { type: 'acceptSupport', codeHash: H, memberId: 'noam', name: 'Michal' }, NOW, id);
		const support = Object.entries(acc.docs).find(([p]) => /^supports\/[^/]+$/.test(p))![1] as Support;
		expect(support).toMatchObject({ memberId: 'noam', supporterId: 'michal', shares: ['week', 'try'] });
		expect((acc.docs['users/noam'] as User).corner).toEqual([support.id]);
		// Used once.
		expect(() => applyCommand({ ...state, [`supportInvites/${H}`]: acc.docs[`supportInvites/${H}`] }, { uid: 'dana', owner: false }, { type: 'acceptSupport', codeHash: H, memberId: 'noam', name: 'Dana' }, NOW, id)).toThrow('corner.used');
		// Full at three.
		expect(() => applyCommand({ 'users/noam': { ...noam, corner: ['a', 'b', 'c'] }, [`supportInvites/${H}`]: null }, { uid: 'noam', owner: false }, { type: 'inviteSupporter', codeHash: H, shares: [] }, NOW, id)).toThrow('refused.cornerFull');
		// The supporter leaves: the member's list is right again.
		const left = applyCommand({ [`supports/${support.id}`]: support, 'users/noam': acc.docs['users/noam'] }, { uid: 'michal', owner: false }, { type: 'endSupport', supportId: support.id, memberId: 'noam' }, NOW, id);
		expect((left.docs['users/noam'] as User).corner).toEqual([]);
	});

	it('try it: only when turned on, only on shipped work of that member', () => {
		const s: Support = { id: 's', memberId: 'noam', supporterId: 'michal', kind: 'supporter', shares: ['week'], from: NOW, supporterName: 'Michal', memberName: 'Noam' };
		const card: Card = { key: 'BON-1', crewId: 'a', title: 't', why: '', stage: 'shipped', ownerId: 'noam', createdAt: NOW, movedAt: NOW };
		const cmd = { type: 'tryWork' as const, supportId: 's', cohortId: 'c', cardKey: 'BON-1', line: 'The button did nothing at first.' };
		const actor = { uid: 'michal', owner: false };
		expect(() => applyCommand({ 'supports/s': s, 'cohorts/c/cards/BON-1': card, 'users/michal': null }, actor, cmd, NOW, id)).toThrow('refused.notFound');
		const r = applyCommand({ 'supports/s': { ...s, shares: ['week', 'try'] }, 'cohorts/c/cards/BON-1': card, 'users/michal': null }, actor, cmd, NOW, id);
		expect(Object.keys(r.docs).some((p) => p.startsWith('supports/s/tries/'))).toBe(true);
		expect(Object.keys(r.docs).some((p) => p.startsWith('users/noam/notices/'))).toBe(true);
	});
});
