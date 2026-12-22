// POST: a token for an empty room of my own, for the sound check. Nobody else can be given the same room.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { hallRoomToken, livekitReady, livekitUrl } from '#lib/server/livekit.ts';

export const POST: RequestHandler = async ({ locals }) => {
	// Members and guides only: each check uses the voice server.
	if (!locals.actor || !(locals.actor.owner || (await seatsOf(db, locals.actor, locals.user)).length)) error(401, { message: 'Sign in first.' });
	if (!livekitReady) return json({ error: translate(locals.locale, 'live.noVideo') }, { status: 503 });
	return json({ token: await hallRoomToken(`check_${newId()}`, locals.actor.uid, '', true), url: livekitUrl }, { headers: { 'cache-control': 'no-store' } });
};
