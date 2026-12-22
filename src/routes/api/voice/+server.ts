// The sound of a voice left at a stop: GET /api/voice?cohort=&id=&from=<my cohort>
// Asked anew each time and never kept by the browser, so taking it down takes effect at once.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Cohort, Member, Reading, Voice } from '#lib/domain/types.ts';
import { mayHear, voicePath } from '#lib/domain/voice.ts';
import { bucket, db } from '#lib/server/firebase.ts';

export const GET: RequestHandler = async ({ url, locals }) => {
	const missing = () => error(404, { message: 'Not found.' });
	const [c, id, from] = ['cohort', 'id', 'from'].map((k) => url.searchParams.get(k) ?? '');
	const uid = locals.actor?.uid;
	if (!uid || ![c, id, from].every((x) => /^[A-Za-z0-9-]{1,128}$/.test(x))) return missing();
	const [voice, cohort, member, reading] = await db.getAll(db.doc(voicePath(c, id)), db.doc(`cohorts/${from}`), db.doc(`cohorts/${from}/members/${uid}`), db.doc(`cohorts/${from}/reading/${uid}`));
	const v = voice.data() as Voice | undefined;
	if (!v || !cohort.exists || !mayHear(v, c, cohort.data() as Cohort, member.data() as Member | undefined, reading.data() as Reading | undefined)) return missing();
	if (!(await db.doc(`cohorts/${c}/members/${v.userId}`).get()).get('active')) return missing();
	const file = bucket().file(v.audioPath);
	const [[body], [meta]] = await Promise.all([file.download(), file.getMetadata()]).catch(() => [[null], [null]] as const);
	if (!body || !meta) return missing();
	return new Response(new Uint8Array(body), { headers: { 'content-type': String(meta.contentType ?? 'audio/webm'), 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } });
};
