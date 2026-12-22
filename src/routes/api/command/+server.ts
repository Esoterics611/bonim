// POST /api/command: every change to program data comes through here.
// Body: { requestId, command }. Sending the same requestId twice does nothing the second time.
// Only JSON is accepted. A page on another site cannot send JSON with our cookie
// without the browser asking first, so this also guards against forged requests.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { SYSTEM } from '#lib/domain/board.ts';
import { Refused } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { REQUEST_ID, runCommand } from '#lib/server/commands.ts';
import { auth, bucket, db } from '#lib/server/firebase.ts';
import { afterCommand } from '#lib/server/livekit.ts';
import { afterRecordingCommand } from '#lib/server/recordings.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	const refuse = (status: number, key: string, vars?: Record<string, string | number>) =>
		json({ ok: false, error: key, message: translate(locals.locale, key, vars) }, { status });

	if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
		return refuse(415, 'refused.badInput');
	}
	if (!locals.actor) return refuse(401, 'refused.signIn');
	// GitHub's events act as "system" (src/routes/api/github): no person may.
	if (locals.actor.uid === SYSTEM) return refuse(403, 'refused.badInput');

	let body: { requestId?: unknown; command?: unknown };
	try {
		body = await request.json();
	} catch {
		return refuse(400, 'refused.badInput');
	}
	if (typeof body?.requestId !== 'string' || !REQUEST_ID.test(body.requestId)) {
		return refuse(400, 'refused.badInput');
	}

	try {
		const command = parseCommand(body.command);
		const ran = await runCommand(db, locals.actor, body.requestId, command);
		// Only a command that ran now has effects outside Firestore. A repeated request id answers
		// as before without reading the new command, so its effects must not run either.
		if (!ran.repeated) {
			// Removed: every session of theirs ends now, on every device.
			if (command.type === 'removeMember') await auth.revokeRefreshTokens(command.userId);
			await afterCommand(command, locals.actor.uid);
			await afterRecordingCommand(command, bucket());
		}
		return json({ ok: true, ...ran });
	} catch (e) {
		if (e instanceof Refused) return refuse(e.key === 'refused.badInput' ? 400 : 403, e.key, e.vars);
		// Firestore gave up after retrying a busy transaction.
		if ((e as { code?: number }).code === 10) return refuse(409, 'error.busy');
		throw e;
	}
};
