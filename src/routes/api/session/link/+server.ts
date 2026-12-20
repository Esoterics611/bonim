// POST /api/session/link: a short-lived token that signs the browser in as the person
// the session belongs to, so they can connect GitHub to the same account.
// Connecting proves they hold both: Firebase asks GitHub, and refuses a GitHub account
// that belongs to someone else.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from '#lib/server/firebase.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) {
		return json({ ok: false }, { status: 415 });
	}
	if (!locals.actor) return json({ ok: false }, { status: 401 });
	return json({ ok: true, token: await auth.createCustomToken(locals.actor.uid) });
};
