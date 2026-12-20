// POST /api/session/github: after connecting GitHub in the browser, the server reads
// the login from GitHub and keeps it, through the one writer.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth, db } from '#lib/server/firebase.ts';
import { newId, runCommand } from '#lib/server/commands.ts';
import { githubLoginOf } from '#lib/server/github.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) {
		return json({ ok: false }, { status: 415 });
	}
	if (!locals.actor || !locals.user) return json({ ok: false }, { status: 401 });
	const githubLogin = await githubLoginOf(auth, locals.actor.uid);
	if (!githubLogin) return json({ ok: false }, { status: 409 });
	await runCommand(db, locals.actor, newId(), { type: 'setGithubLogin', githubLogin });
	return json({ ok: true, githubLogin });
};
