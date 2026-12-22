// A maker's own words, for the night's guests: only while it is on, and only the answer they chose.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Card } from '#lib/domain/types.ts';
import { bucket, db } from '#lib/server/firebase.ts';
import { findNight, nowOf } from '#lib/server/night.ts';

export const GET: RequestHandler = async ({ params, url, locals }) => {
	const missing = () => error(404, { message: 'Not found.' });
	const f = await findNight(params.link, locals.actor);
	const work = f?.night.works.find((w) => w.key === url.searchParams.get('key') && w.state === 'yes');
	if (!f || !work || work.q === null || !(nowOf(f.night) === 'open' || ((f.guide || f.maker) && f.night.state === 'planned'))) return missing();
	const [card, maker] = await db.getAll(db.doc(`cohorts/${f.c}/cards/${work.key}`), db.doc(`cohorts/${f.c}/members/${work.uid}`));
	const x = card.data() as Card | undefined;
	const path = x?.ownerId === work.uid && x.stage === 'shipped' && maker.get('active') === true ? x.explanation?.answers?.[work.q]?.audioPath : undefined;
	if (!path) return missing();
	const file = bucket().file(path);
	const [[body], [meta]] = await Promise.all([file.download(), file.getMetadata()]).catch(() => [[null], [null]] as const);
	if (!body || !meta) return missing();
	return new Response(new Uint8Array(body), { headers: { 'content-type': String(meta.contentType ?? 'audio/webm'), 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } });
};
