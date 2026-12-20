// POST /api/session { idToken }: a person who has just signed in gets a session cookie.
// DELETE /api/session: signs out. Only JSON, like /api/command, so another site cannot post here.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { auth } from '#lib/server/firebase.ts';
import { CLEAR_KEPT_PAGES, endSession, freshSignIn, startSession } from '#lib/server/session.ts';

export const POST: RequestHandler = async ({ request, cookies, locals }) => {
	const no = (status: number, key: string) =>
		json({ ok: false, error: key, message: translate(locals.locale, key) }, { status });
	if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) return no(415, 'refused.badInput');
	const body = (await request.json().catch(() => null)) as { idToken?: unknown } | null;
	if (typeof body?.idToken !== 'string' || body.idToken.length > 4096) return no(400, 'refused.badInput');
	if (!(await freshSignIn(auth, body.idToken))) return no(401, 'signIn.again');
	await startSession(auth, cookies, body.idToken);
	return json({ ok: true }, { headers: CLEAR_KEPT_PAGES });
};

export const DELETE: RequestHandler = async ({ cookies }) => {
	endSession(cookies);
	return json({ ok: true }, { headers: CLEAR_KEPT_PAGES });
};
