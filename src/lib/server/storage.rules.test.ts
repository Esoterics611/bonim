// Storage rules, run against the emulator: `npm run test:emulator`.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
	assertFails,
	initializeTestEnvironment,
	type RulesTestEnvironment
} from '@firebase/rules-unit-testing';

let env: RulesTestEnvironment;

beforeAll(async () => {
	const [host, port] = (process.env.FIREBASE_STORAGE_EMULATOR_HOST ?? '').split(':');
	if (!host) throw new Error('Run with the Storage emulator: npm run test:emulator');
	env = await initializeTestEnvironment({
		projectId: 'demo-bonim-rules',
		storage: { rules: readFileSync('storage.rules', 'utf8'), host, port: Number(port) }
	});
});

afterAll(async () => {
	await env?.cleanup();
});

beforeEach(async () => {
	await env.clearStorage();
	await env.withSecurityRulesDisabled(async (ctx) => {
		await ctx.storage().ref('users/u-noam/photo.jpg').putString('photo');
	});
});

describe('files', () => {
	it('are closed to their own person until a later phase opens a path', async () => {
		const storage = env.authenticatedContext('u-noam').storage();
		await assertFails(storage.ref('users/u-noam/photo.jpg').getDownloadURL());
		await assertFails(Promise.resolve(storage.ref('users/u-noam/new.jpg').putString('new')));
	});

	it('are closed to other members and to visitors', async () => {
		for (const ctx of [env.authenticatedContext('u-eden'), env.unauthenticatedContext()]) {
			const storage = ctx.storage();
			await assertFails(storage.ref('users/u-noam/photo.jpg').getDownloadURL());
			await assertFails(storage.ref('users/u-noam/photo.jpg').delete());
			await assertFails(Promise.resolve(storage.ref('anything.txt').putString('x')));
		}
	});
});

describe('pictures sent with questions', () => {
	it('go only through the server, even for members of that cohort', async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			await ctx.storage().ref('cohorts/c1/pictures/AAAAAAAAAAAAAAAAAAAA.jpg').putString('jpg');
		});
		for (const ctx of [env.authenticatedContext('u-noam'), env.unauthenticatedContext()]) {
			const storage = ctx.storage();
			await assertFails(storage.ref('cohorts/c1/pictures/AAAAAAAAAAAAAAAAAAAA.jpg').getDownloadURL());
			await assertFails(Promise.resolve(storage.ref('cohorts/c1/pictures/BBBBBBBBBBBBBBBBBBBB.jpg').putString('x')));
		}
	});
});
