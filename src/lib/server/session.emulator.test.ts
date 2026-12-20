// Who a session cookie belongs to, against the Auth emulator: `npm run test:emulator`.
import { deleteApp, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { freshSignIn, sessionFrom } from './session.ts';

let app: App;
let auth: Auth;

/** A session cookie made the way a real sign-in ends. */
async function cookieFor(uid: string): Promise<string> {
	return auth.createSessionCookie(await customIdToken(uid), { expiresIn: 60 * 60 * 1000 });
}

/** An ID token from a custom token: what the browser holds while connecting GitHub. */
async function customIdToken(uid: string): Promise<string> {
	const token = await auth.createCustomToken(uid);
	const res = await fetch(
		`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=test`,
		{ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, returnSecureToken: true }) }
	);
	const { idToken } = (await res.json()) as { idToken: string };
	return idToken;
}

beforeAll(() => {
	if (!process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Run with the emulators: npm run test:emulator');
	// The emulators' own project, so tokens and cookies agree on it.
	app = initializeApp({ projectId: 'demo-bonim' }, 'session-test');
	auth = getAuth(app);
});

afterAll(async () => {
	await deleteApp(app);
});

beforeEach(async () => {
	const { users } = await auth.listUsers();
	await auth.deleteUsers(users.map((u) => u.uid));
	await auth.createUser({ uid: 'u-noam', displayName: 'Noam' });
	await auth.createUser({ uid: 'u-ronnie', displayName: 'Ronnie' });
});

describe('sessionFrom', () => {
	it('knows a member by their cookie, and they are not the owner', async () => {
		expect(await sessionFrom(auth, await cookieFor('u-noam'))).toEqual({
			actor: { uid: 'u-noam', owner: false },
			dropped: false
		});
	});

	it('gives owner powers only while the account carries the owner claim', async () => {
		await auth.setCustomUserClaims('u-ronnie', { owner: true });
		const cookie = await cookieFor('u-ronnie');
		expect((await sessionFrom(auth, cookie)).actor?.owner).toBe(true);

		await auth.setCustomUserClaims('u-ronnie', null);
		expect((await sessionFrom(auth, cookie)).actor?.owner).toBe(false);
	});

	it('ends at once when the person’s sessions are revoked', async () => {
		const cookie = await cookieFor('u-noam');
		await new Promise((r) => setTimeout(r, 1100)); // revocation counts whole seconds
		await auth.revokeRefreshTokens('u-noam');
		expect(await sessionFrom(auth, cookie)).toEqual({ actor: null, dropped: true });
	});

	it('ends at once when the account is disabled', async () => {
		const cookie = await cookieFor('u-noam');
		await auth.updateUser('u-noam', { disabled: true });
		expect(await sessionFrom(auth, cookie)).toEqual({ actor: null, dropped: true });
	});

	it('drops a cookie that was never made by us', async () => {
		expect(await sessionFrom(auth, 'not-a-session')).toEqual({ actor: null, dropped: true });
	});

	it('drops the cookie of an account whose id could change a document path', async () => {
		await auth.createUser({ uid: 'u_odd' });
		expect(await sessionFrom(auth, await cookieFor('u_odd'))).toEqual({ actor: null, dropped: true });
	});

	it('never starts a session from a custom token: those only connect GitHub to a session that exists', async () => {
		expect(await freshSignIn(auth, await customIdToken('u-noam'))).toBeNull();
	});

	it('treats no cookie as a visitor, with nothing to drop', async () => {
		expect(await sessionFrom(auth, undefined)).toEqual({ actor: null, dropped: false });
	});
});
