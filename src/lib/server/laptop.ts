// Things only the laptop stage may do. Each checks the stage itself.

import { error } from '@sveltejs/kit';
import { STAGE, FIREBASE_AUTH_EMULATOR_HOST } from '$app/env/private';
import { auth } from './firebase.ts';

export function laptopOnly(): void {
	if (STAGE !== 'laptop' || !FIREBASE_AUTH_EMULATOR_HOST) error(404, 'Not found');
}

/** An ID token for `uid` from the Auth emulator, the way a real sign-in ends. */
export async function emulatorIdToken(uid: string): Promise<string> {
	laptopOnly();
	const token = await auth.createCustomToken(uid);
	const res = await fetch(
		`http://${FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=laptop`,
		{ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, returnSecureToken: true }) }
	);
	if (!res.ok) throw new Error(`Auth emulator refused the demo sign-in: ${res.status} ${await res.text()}`);
	return ((await res.json()) as { idToken: string }).idToken;
}
