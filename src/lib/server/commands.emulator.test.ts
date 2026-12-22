// The command runner against the Firestore emulator: `npm run test:emulator`.
import { deleteApp, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Command } from '#lib/domain/commands.ts';
import { Refused } from '#lib/domain/types.ts';
import { runCommand } from './commands.ts';

const PROJECT = 'demo-bonim-commands';
const OWNER = { uid: 'u-ronnie', owner: true };
const NOAM = { uid: 'u-noam', owner: false };

let app: App;
let db: Firestore;
let ids: number;
const clock = { now: () => '2026-12-20T10:00:00.000Z', newId: () => `id${++ids}` };

const newCohort: Command = {
	type: 'createCohort',
	name: 'Cohort 1',
	courseIds: ['build-with-ai'],
	startsOn: '2027-02-07',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON'
};

beforeAll(() => {
	if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Run with the emulator: npm run test:emulator');
	app = initializeApp({ projectId: PROJECT }, 'commands-test');
	db = getFirestore(app);
});

afterAll(async () => {
	await deleteApp(app);
});

beforeEach(async () => {
	ids = 0;
	const host = process.env.FIRESTORE_EMULATOR_HOST;
	await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
	const user = (id: string, name: string) => ({
		id, name, email: `${name.toLowerCase()}@example.com`, locale: 'en',
		agreedAt: '2026-12-01T00:00:00.000Z', voiceMayBeRecorded: true, ageBand: 'adult', createdAt: '2026-12-01T00:00:00.000Z'
	});
	await db.doc(`users/${OWNER.uid}`).set(user(OWNER.uid, 'Ronnie'));
	await db.doc(`users/${NOAM.uid}`).set(user(NOAM.uid, 'Noam'));
	await db.doc('courses/build-with-ai').set({ id: 'build-with-ai', title: { en: 'Build with AI', he: 'בונים עם AI' }, weeks: 4, lessons: [] });
});

describe('runCommand', () => {
	it('writes the new cohort, its first member and the event', async () => {
		const ran = await runCommand(db, OWNER, 'request-0001', newCohort, clock);

		expect(ran).toEqual({ paths: ['cohorts/id1', `cohorts/id1/members/${OWNER.uid}`, `cohorts/id1/private/${OWNER.uid}`, `users/${OWNER.uid}`], repeated: false });
		expect((await db.doc('cohorts/id1').get()).get('name')).toBe('Cohort 1');
		expect((await db.doc(`cohorts/id1/members/${OWNER.uid}`).get()).get('role')).toBe('owner');
		expect((await db.doc('cohorts/id1/events/id2').get()).get('type')).toBe('cohort_created');
	});

	it('does nothing the second time the same request arrives', async () => {
		await runCommand(db, OWNER, 'request-0002', newCohort, clock);
		const again = await runCommand(db, OWNER, 'request-0002', newCohort, clock);

		expect(again).toEqual({ paths: ['cohorts/id1', `cohorts/id1/members/${OWNER.uid}`, `cohorts/id1/private/${OWNER.uid}`, `users/${OWNER.uid}`], repeated: true });
		expect((await db.collection('cohorts').get()).size).toBe(1);
	});

	it('runs a new request id as a new command', async () => {
		await runCommand(db, OWNER, 'request-0003', newCohort, clock);
		await runCommand(db, OWNER, 'request-0004', newCohort, clock);

		expect((await db.collection('cohorts').get()).size).toBe(2);
	});

	it('writes only documents that changed', async () => {
		const before = await db.doc(`users/${NOAM.uid}`).get();
		const same = await runCommand(db, NOAM, 'request-0005', { type: 'setLocale', locale: 'en' }, clock);
		const after = await db.doc(`users/${NOAM.uid}`).get();

		expect(same.paths).toEqual([]);
		expect(after.updateTime?.isEqual(before.updateTime!)).toBe(true);

		const changed = await runCommand(db, NOAM, 'request-0006', { type: 'setLocale', locale: 'he' }, clock);
		expect(changed.paths).toEqual([`users/${NOAM.uid}`]);
		expect((await db.doc(`users/${NOAM.uid}`).get()).get('locale')).toBe('he');
	});

	it('writes nothing, and remembers nothing, when the command is refused', async () => {
		await expect(runCommand(db, NOAM, 'request-0007', newCohort, clock)).rejects.toThrow(Refused);

		expect((await db.collection('cohorts').get()).size).toBe(0);
		expect((await db.doc(`requests/${NOAM.uid}/ids/request-0007`).get()).exists).toBe(false);
	});

	it('keeps one person’s request ids apart from another’s', async () => {
		await runCommand(db, NOAM, 'request-0008', { type: 'setLocale', locale: 'he' }, clock);
		await db.doc(`users/${OWNER.uid}`).update({ locale: 'en' });
		const other = await runCommand(db, OWNER, 'request-0008', { type: 'setLocale', locale: 'he' }, clock);

		expect(other.repeated).toBe(false);
		expect((await db.doc(`users/${OWNER.uid}`).get()).get('locale')).toBe('he');
	});

	it('remembers a request under the person who sent it', async () => {
		await runCommand(db, NOAM, 'request-0009', { type: 'setLocale', locale: 'he' }, clock);
		const kept = await db.doc(`requests/${NOAM.uid}/ids/request-0009`).get();
		expect(kept.get('uid')).toBe(NOAM.uid);
		expect(kept.get('expireAt').toMillis()).toBe(Date.parse(clock.now()) + 7 * 24 * 60 * 60 * 1000);
	});

	it('refuses a request id that is not letters, digits, - and _', async () => {
		await expect(runCommand(db, NOAM, '../users/x', { type: 'setLocale', locale: 'he' }, clock)).rejects.toThrow();
	});

	it('refuses a uid that could change a document path', async () => {
		const odd = { uid: 'u-noam/ids', owner: false };
		await expect(runCommand(db, odd, 'request-0010', { type: 'setLocale', locale: 'he' }, clock)).rejects.toThrow('Bad uid');
	});
});

describe('the last seat of a group', () => {
	it('goes to one person when several press at the same moment', async () => {
		await db.doc('courses/build-with-ai').update({ weeks: 1, lessons: [{ n: 1, week: 1, title: 'One', ship: '', id: 'one' }] });
		await runCommand(db, OWNER, 'request-open', { type: 'openGroup', courseId: 'build-with-ai', guideId: OWNER.uid, name: 'A group', firstEvening: '2027-02-07', time: '20:00', minutes: 90, seats: 2, door: 'open' }, clock);
		const sit = (n: number) => runCommand(db, { uid: `u-new-${n}`, owner: false }, `request-sit-${n}`, { type: 'sitDown', cohortId: 'id1', name: `N${n}`, locale: 'he', agree: true, adult: true, letter: false }, clock);
		const all = await Promise.allSettled([1, 2, 3, 4, 5].map(sit));

		expect(all.filter((r) => r.status === 'fulfilled')).toHaveLength(2);
		expect(all.flatMap((r) => (r.status === 'rejected' ? [(r.reason as Refused).key] : []))).toEqual(['group.full', 'group.full', 'group.full']);
		expect((await db.doc('cohorts/id1').get()).get('seated')).toHaveLength(2);
		// Whoever had no seat left no trace.
		expect((await db.collection('cohorts/id1/members').get()).size).toBe(3);
		expect((await db.collection('users').get()).size).toBe(4);
	});
});
