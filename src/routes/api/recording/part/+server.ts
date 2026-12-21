// POST /api/recording/part?cohort=&live=&segment=&n=, body: one part of a recording.
// The guide's browser sends each 10 seconds as it is kept; an attached file comes in slices.
// Only the guide, only for a segment still open or a file attached after the session.
// Sending the same part again writes the same bytes in the same place: safe to repeat.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { livePath } from '#lib/domain/live.ts';
import { isGuide } from '#lib/domain/page.ts';
import { mayUploadPart, partName, RECORDING_LIMITS, recordingFolder } from '#lib/domain/recording.ts';
import type { LiveSession, Member } from '#lib/domain/types.ts';
import { bucket, db } from '#lib/server/firebase.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;

export const POST: RequestHandler = async ({ request, url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	// Not a type a form on another site can send without the browser asking first.
	if (request.headers.get('content-type') !== 'application/octet-stream') error(415, { message: 'Send the bytes.' });
	const cohortId = url.searchParams.get('cohort') ?? '';
	const liveId = url.searchParams.get('live') ?? '';
	const segment = url.searchParams.get('segment') ?? '';
	const n = Number(url.searchParams.get('n'));
	if (!ID.test(cohortId) || !ID.test(liveId) || !Number.isInteger(n) || n < 0 || n >= RECORDING_LIMITS.parts) error(400, { message: 'Bad part.' });

	const [me, live] = await Promise.all([
		db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`).get(),
		db.doc(livePath(cohortId, liveId)).get()
	]);
	if (!isGuide(me.data() as Member | undefined, locals.actor)) error(403, { message: 'Guides only.' });
	if (!live.exists || !mayUploadPart(live.data() as LiveSession, segment, locals.actor.uid)) error(409, { message: 'Not taking parts for that.' });

	// The length must be said first, so nothing larger is ever read.
	const size = Number(request.headers.get('content-length'));
	if (!Number.isInteger(size) || size <= 0) error(411, { message: 'Say the length.' });
	if (size > RECORDING_LIMITS.partBytes) error(413, { message: 'Too large.' });
	const bytes = Buffer.from(await request.arrayBuffer());
	if (bytes.length > RECORDING_LIMITS.partBytes || bytes.length !== size) error(400, { message: 'Bad length.' });

	await bucket()
		.file(`${recordingFolder(cohortId, liveId)}/raw/${segment}/${partName(n)}`)
		.save(bytes, { contentType: 'application/octet-stream', resumable: false, metadata: { metadata: { by: locals.actor.uid } } });
	return json({ ok: true });
};
