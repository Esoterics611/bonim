import { describe, expect, it } from 'vitest';
import type { User } from './types.ts';
import { applyCommand, parseCommand } from './commands.ts';

const noam: User = { id: 'noam', name: 'Noam', email: 'n@x', locale: 'he', agreedAt: 'x', voiceMayBeRecorded: true, ageBand: 'adult', cohortIds: ['c'], createdAt: 'x' };
const NOW = '2027-01-17T10:00:00.000Z';
const me = { uid: 'noam', owner: false };
const id = () => 'x';

describe('the record', () => {
	it('claims an address, moves it, and keeps it from others', () => {
		const on = applyCommand({ 'users/noam': noam, 'records/noam-levi': null }, me, { type: 'setRecord', address: 'noam-levi', on: true, scores: false }, NOW, id);
		const user = on.docs['users/noam'] as User;
		expect(user.record).toMatchObject({ address: 'noam-levi', on: true, scores: false });
		expect(on.docs['records/noam-levi']).toMatchObject({ userId: 'noam' });
		// Moving frees the old address.
		const moved = applyCommand({ 'users/noam': user, 'records/noam': null, 'records/noam-levi': on.docs['records/noam-levi'] }, me, { type: 'setRecord', address: 'noam', on: true, scores: true, was: 'noam-levi' }, NOW, id);
		expect(moved.docs['records/noam-levi']).toBeNull();
		// Someone else's address, or a stale form, is refused.
		expect(() => applyCommand({ 'users/eden': { ...noam, id: 'eden' }, 'records/noam-levi': on.docs['records/noam-levi'] }, { uid: 'eden', owner: false }, { type: 'setRecord', address: 'noam-levi', on: true, scores: false }, NOW, id)).toThrow('refused.recordTaken');
		expect(() => applyCommand({ 'users/noam': user, 'records/x1': null }, me, { type: 'setRecord', address: 'x1', on: true, scores: false }, NOW, id)).toThrow('refused.badInput');
	});

	it('an address is latin letters, digits and hyphens', () => {
		expect(parseCommand({ type: 'setRecord', address: 'Noam-Levi', on: true, scores: false })).toMatchObject({ address: 'noam-levi' });
		for (const address of ['נועם', 'a', '-noam', 'noam/levi', 'x'.repeat(31)]) expect(() => parseCommand({ type: 'setRecord', address, on: true, scores: false })).toThrow();
	});
});
