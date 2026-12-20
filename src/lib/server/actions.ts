// Form actions that run a Command: the same one writer as POST /api/command,
// for pages that work before any script arrives.

import { fail, type ActionFailure } from '@sveltejs/kit';
import type { Command } from '#lib/domain/commands.ts';
import { Refused } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { REQUEST_ID, runCommand, type Ran } from './commands.ts';
import { db } from './firebase.ts';

export type Failed = ActionFailure<{ error: string; key: string }>;

/**
 * Run the command a form describes, as the signed-in person or the given actor.
 * `build` may throw Refused('refused.badInput') for a form it cannot read.
 */
export async function act(
	locals: App.Locals,
	form: FormData,
	build: () => Command | Promise<Command>,
	actor = locals.actor
): Promise<Ran | Failed> {
	const no = (status: number, key: string, vars?: Record<string, string | number>) =>
		fail(status, { error: translate(locals.locale, key, vars), key });
	if (!actor) return no(401, 'refused.signIn');
	const requestId = String(form.get('requestId') ?? '');
	if (!REQUEST_ID.test(requestId)) return no(400, 'refused.badInput');
	try {
		return await runCommand(db, actor, requestId, await build());
	} catch (e) {
		if (e instanceof Refused) return no(e.key === 'refused.badInput' ? 400 : 403, e.key, e.vars);
		if ((e as { code?: number }).code === 10) return no(409, 'error.busy');
		throw e;
	}
}

export const isFailed = (r: Ran | Failed): r is Failed => 'status' in r && 'data' in r;
