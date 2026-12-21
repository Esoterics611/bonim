// POST: a Firebase token for this tab, so the hall can read talk and presence and write its
// own under the Firestore rules. It never makes a session: /api/session refuses custom tokens.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from '#lib/server/firebase.ts';
import { webConfig } from '#lib/server/web-config.ts';

export const POST: RequestHandler = async ({ locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const token = await auth.createCustomToken(locals.actor.uid, locals.actor.owner ? { owner: true } : {});
	return json({ token, config: webConfig() }, { headers: { 'cache-control': 'no-store' } });
};
