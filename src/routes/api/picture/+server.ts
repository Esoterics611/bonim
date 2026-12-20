// POST /api/picture?cohort=<id>, body: one JPEG the phone already shrank.
// Answers { id }, which askQuestion then names. The picture is kept only for that cohort.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Member } from '#lib/domain/types.ts';
import { newId } from '#lib/server/commands.ts';
import { bucket, db } from '#lib/server/firebase.ts';
import { PICTURE_MAX_BYTES, stripJpegMetadata } from '#lib/server/picture.ts';

export const POST: RequestHandler = async ({ request, url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	// Only a JPEG body: a form on another site cannot send this type without asking first.
	if (request.headers.get('content-type') !== 'image/jpeg') error(415, { message: 'Send a JPEG.' });
	const cohortId = url.searchParams.get('cohort') ?? '';
	if (!/^[A-Za-z0-9-]{1,128}$/.test(cohortId)) error(400, { message: 'Bad cohort.' });
	const me = (await db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	if (!me?.active) error(403, { message: 'Not in this cohort.' });

	// The length must be said first, so nothing larger is ever read.
	const size = Number(request.headers.get('content-length'));
	if (!Number.isInteger(size) || size <= 0) error(411, { message: 'Say the length.' });
	if (size > PICTURE_MAX_BYTES) error(413, { message: 'Too large.' });
	const bytes = new Uint8Array(await request.arrayBuffer());
	if (bytes.length > PICTURE_MAX_BYTES) error(413, { message: 'Too large.' });
	const clean = stripJpegMetadata(bytes);
	if (!clean) error(415, { message: 'Send a JPEG.' });

	const id = newId();
	await bucket()
		.file(`cohorts/${cohortId}/pictures/${id}.jpg`)
		.save(Buffer.from(clean), { contentType: 'image/jpeg', resumable: false, metadata: { metadata: { by: locals.actor.uid } } });
	return json({ id });
};
