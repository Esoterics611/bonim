// The recorded answer to one explain question: 90 seconds of sound in one go.
//   POST /api/explain?cohort=&key=&q=   body: the sound (audio/webm, audio/mp4 or audio/ogg)
//   GET  /api/explain?cohort=&key=&q=   the sound, for the card's owner, its reader and guides only
// The upload is stored first, then the command records it; a refused command removes the file.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { BOARD_LIMITS, CARD_KEY, cardPath } from '#lib/domain/board.ts';
import { LEVEL_ORDER } from '#lib/domain/points.ts';
import { isGuide } from '#lib/domain/page.ts';
import { Refused, type Card, type Member } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { newId, runCommand } from '#lib/server/commands.ts';
import { bucket, db } from '#lib/server/firebase.ts';

const TYPES = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg'];

function read(url: URL) {
	const cohortId = url.searchParams.get('cohort') ?? '';
	const key = url.searchParams.get('key') ?? '';
	const q = Number(url.searchParams.get('q'));
	if (!/^[A-Za-z0-9-]{1,128}$/.test(cohortId) || !CARD_KEY.test(key) || !Number.isInteger(q) || q < 0 || q > 9) error(400, { message: 'Bad request.' });
	return { cohortId, key, q };
}

export const POST: RequestHandler = async ({ request, url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const { cohortId, key, q } = read(url);
	const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
	if (!TYPES.includes(type)) error(415, { message: 'Send the sound.' });
	const bytes = new Uint8Array(await request.arrayBuffer());
	if (!bytes.length || bytes.length > BOARD_LIMITS.audioBytes) error(413, { message: 'Too large.' });
	const path = `cohorts/${cohortId}/explain/${key}/${q}-${newId()}`;
	const file = bucket().file(path);
	await file.save(Buffer.from(bytes), { contentType: type, resumable: false, metadata: { metadata: { by: locals.actor.uid } } });
	try {
		await runCommand(db, locals.actor, newId(), { type: 'recordAnswer', cohortId, key, q, audioPath: path });
	} catch (e) {
		await file.delete().catch(() => {});
		if (e instanceof Refused) return json({ ok: false, message: translate(locals.locale, e.key, e.vars) }, { status: 403 });
		throw e;
	}
	return json({ ok: true });
};

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.actor) error(404, { message: 'Not found.' });
	const { cohortId, key, q } = read(url);
	const [c, m] = await db.getAll(db.doc(cardPath(cohortId, key)), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`));
	const card = c.data() as Card | undefined;
	const me = (m.data() as Member | undefined) ?? null;
	const uid = locals.actor.uid;
	// Private to the member, their reader and guides (and members at Reviewer level, who run explanations).
	const may = !!card && (card.ownerId === uid || card.reviewerId === uid || isGuide(me, locals.actor) || (!!me?.active && LEVEL_ORDER.indexOf(me.level) >= 2));
	const path = card?.explanation?.answers?.[q]?.audioPath;
	if (!may || !path) error(404, { message: 'Not found.' });
	const file = bucket().file(path);
	const [[body], [meta]] = await Promise.all([file.download(), file.getMetadata()]).catch(() => [[null], [null]] as const);
	if (!body || !meta) error(404, { message: 'Not found.' });
	return new Response(new Uint8Array(body), {
		headers: { 'content-type': String(meta.contentType ?? 'audio/webm'), 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=3600' }
	});
};
