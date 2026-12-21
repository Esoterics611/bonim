// A picture sent with a question, for members of that cohort only.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Member } from '#lib/domain/types.ts';
import { bucket, db } from '#lib/server/firebase.ts';

export const GET: RequestHandler = async ({ params, locals }) => {
	if (!locals.actor || !/^[A-Za-z0-9-]{1,128}$/.test(params.cohort) || !/^[A-Za-z0-9]{20}$/.test(params.id)) {
		error(404, { message: 'Not found.' });
	}
	const me = (await db.doc(`cohorts/${params.cohort}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	if (!me?.active && !locals.actor.owner) error(404, { message: 'Not found.' });
	// A guide hid the message it came with: members no longer get it; guides still can.
	if (me?.role === 'member') {
		const hidden = await db.collection(`cohorts/${params.cohort}/hidden`).where('paths', 'array-contains', `cohorts/${params.cohort}/pictures/${params.id}`).limit(1).get();
		if (!hidden.empty) error(404, { message: 'Not found.' });
	}
	const [body] = await bucket()
		.file(`cohorts/${params.cohort}/pictures/${params.id}.jpg`)
		.download()
		.catch(() => [null]);
	if (!body) error(404, { message: 'Not found.' });
	return new Response(new Uint8Array(body), {
		headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800, immutable', 'x-content-type-options': 'nosniff' }
	});
};
