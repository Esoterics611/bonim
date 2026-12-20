// Firestore rules, run against the emulator: `npm run test:emulator`.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
	assertFails,
	assertSucceeds,
	initializeTestEnvironment,
	type RulesTestEnvironment
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';

let env: RulesTestEnvironment;
const NOAM = 'u-noam';
const EDEN = 'u-eden';

beforeAll(async () => {
	const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
	if (!host) throw new Error('Run with the Firestore emulator: npm run test:emulator');
	env = await initializeTestEnvironment({
		projectId: 'demo-bonim-rules',
		firestore: { rules: readFileSync('firestore.rules', 'utf8'), host, port: Number(port) }
	});
});

afterAll(async () => {
	await env?.cleanup();
});

beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (ctx) => {
		const db = ctx.firestore();
		await setDoc(doc(db, `users/${NOAM}`), { id: NOAM, name: 'Noam', locale: 'en' });
		await setDoc(doc(db, `users/${EDEN}`), { id: EDEN, name: 'Eden', locale: 'he' });
		await setDoc(doc(db, 'cohorts/c1'), { id: 'c1', name: 'Cohort 1' });
		await setDoc(doc(db, 'courses/build-with-ai'), { id: 'build-with-ai' });
		await setDoc(doc(db, `requests/${NOAM}/ids/abc12345`), { uid: NOAM, at: 'x' });
	});
});

const as = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

describe('a user document', () => {
	it('can be read by its own person', async () => {
		await assertSucceeds(getDoc(doc(as(NOAM), `users/${NOAM}`)));
	});

	it('cannot be read by anyone else, or by a visitor', async () => {
		await assertFails(getDoc(doc(as(EDEN), `users/${NOAM}`)));
		await assertFails(getDoc(doc(as(null), `users/${NOAM}`)));
	});

	it('cannot be listed, not even filtered to oneself', async () => {
		await assertFails(getDocs(collection(as(NOAM), 'users')));
		await assertFails(getDocs(query(collection(as(NOAM), 'users'), where('id', '==', NOAM))));
	});

	it('cannot be written by the browser, not even by its own person', async () => {
		const db = as(NOAM);
		await assertFails(updateDoc(doc(db, `users/${NOAM}`), { locale: 'he' }));
		await assertFails(setDoc(doc(db, `users/${NOAM}`), { id: NOAM, name: 'Noam', locale: 'he' }));
		await assertFails(deleteDoc(doc(db, `users/${NOAM}`)));
		await assertFails(setDoc(doc(as('u-new'), 'users/u-new'), { id: 'u-new', name: 'New' }));
	});
});

describe('everything else', () => {
	it('is closed to members and visitors, for reading and writing', async () => {
		for (const db of [as(NOAM), as(null)]) {
			await assertFails(getDoc(doc(db, 'cohorts/c1')));
			await assertFails(getDoc(doc(db, 'courses/build-with-ai')));
			await assertFails(getDoc(doc(db, `requests/${NOAM}/ids/abc12345`)));
			await assertFails(setDoc(doc(db, 'cohorts/c2'), { id: 'c2' }));
			await assertFails(setDoc(doc(db, 'anything/at-all'), { x: 1 }));
		}
	});
});

describe('the owner claim', () => {
	it('opens nothing more in the browser: owners act through commands too', async () => {
		const db = env.authenticatedContext('u-owner', { owner: true }).firestore();
		await assertFails(getDoc(doc(db, `users/${NOAM}`)));
		await assertFails(getDoc(doc(db, 'cohorts/c1')));
		await assertFails(getDocs(collection(db, 'users')));
		await assertFails(setDoc(doc(db, 'cohorts/c2'), { id: 'c2' }));
		await assertFails(setDoc(doc(db, 'courses/new'), { id: 'new' }));
		await assertFails(getDoc(doc(db, `requests/${NOAM}/ids/abc12345`)));
	});
});
