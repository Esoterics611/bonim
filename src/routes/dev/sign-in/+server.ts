// The demo bar's form posts here. Laptop stage only. An empty uid signs out.

import type { RequestHandler } from './$types';
import { randomBytes } from 'node:crypto';
import { DEMO_PEOPLE } from '#lib/server/demo.ts';
import { emulatorIdToken, laptopOnly } from '#lib/server/laptop.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { CLEAR_KEPT_PAGES, endSession, localPath, startSession } from '#lib/server/session.ts';


export const POST: RequestHandler = async ({ request, cookies }) => {
	laptopOnly();
	const form = await request.formData();
	const uid = String(form.get('uid') ?? '');
	const back = String(form.get('back') ?? '/today');

	// "A new person": a fresh account with nothing yet, to try an invite link the way a newcomer does.
	if (uid === 'new') {
		const fresh = `new-${randomBytes(6).toString('hex')}`;
		await auth.createUser({ uid: fresh });
		await startSession(auth, cookies, await emulatorIdToken(fresh));
	} else {
		// One of the made-up people, or anyone who joined since the app started.
		const known = /^[A-Za-z0-9-]{1,128}$/.test(uid) && (DEMO_PEOPLE.some((p) => p.uid === uid) || (await db.doc(`users/${uid}`).get()).exists);
		if (uid && known) await startSession(auth, cookies, await emulatorIdToken(uid));
		else endSession(cookies);
	}

	return new Response(null, {
		status: 303,
		headers: {
			location: localPath(back),
			...CLEAR_KEPT_PAGES
		}
	});
};
