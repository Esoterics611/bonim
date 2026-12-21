// POST { cohortId, room }: a token for a table or a pair room of the hall, if this person may
// enter it now. Rooms in the hall are never recorded.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { Refused } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { roomEntry } from '#lib/server/hall.ts';
import { hallRoomToken, livekitReady, livekitUrl } from '#lib/server/livekit.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	if (!livekitReady) return json({ error: translate(locals.locale, 'live.noVideo') }, { status: 503 });
	const body = (await request.json().catch(() => ({}))) as { cohortId?: unknown; room?: unknown };
	try {
		const entry = await roomEntry(locals.actor, String(body.cohortId ?? ''), String(body.room ?? ''), new Date().toISOString());
		const token = await hallRoomToken(entry.name, locals.actor.uid, entry.myName, entry.mic);
		return json({ token, url: livekitUrl, mic: entry.mic }, { headers: { 'cache-control': 'no-store' } });
	} catch (e) {
		if (e instanceof Refused) return json({ error: translate(locals.locale, e.key, e.vars), key: e.key }, { status: 403 });
		throw e;
	}
};
