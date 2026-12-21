// POST /api/file?cohort=<id>, body: one file, its name in X-File-Name. Answers { id }.
// Only the kinds in FILE_TYPES and up to FILE_MAX_BYTES; kept only for that cohort.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { FILE_MAX_BYTES, fileType } from '#lib/domain/hall.ts';
import type { Member } from '#lib/domain/types.ts';
import { newId } from '#lib/server/commands.ts';
import { bucket, db } from '#lib/server/firebase.ts';

export const POST: RequestHandler = async ({ request, url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	// Not a type a form on another site can send without asking first.
	if (request.headers.get('content-type') !== 'application/octet-stream') error(415, { message: 'Send the bytes.' });
	const cohortId = url.searchParams.get('cohort') ?? '';
	if (!/^[A-Za-z0-9-]{1,128}$/.test(cohortId)) error(400, { message: 'Bad cohort.' });
	const name = decodeURIComponent(request.headers.get('x-file-name') ?? '').replace(/[\\/\u0000-\u001f]/g, '').slice(0, 200);
	if (!name || !fileType(name)) error(415, { message: 'Not this kind of file.' });
	const me = (await db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	if (!me?.active) error(403, { message: 'Not in this cohort.' });

	const size = Number(request.headers.get('content-length'));
	if (!Number.isInteger(size) || size <= 0) error(411, { message: 'Say the length.' });
	if (size > FILE_MAX_BYTES) error(413, { message: 'Too large.' });
	const bytes = new Uint8Array(await request.arrayBuffer());
	if (bytes.length > FILE_MAX_BYTES) error(413, { message: 'Too large.' });

	const id = newId();
	await bucket()
		.file(`cohorts/${cohortId}/files/${id}`)
		.save(Buffer.from(bytes), { contentType: 'application/octet-stream', resumable: false, metadata: { metadata: { by: locals.actor.uid, name } } });
	return json({ id });
};
