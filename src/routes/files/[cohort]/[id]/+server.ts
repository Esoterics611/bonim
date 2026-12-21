// A file sent in talk, for members of that cohort only. It is always downloaded, never
// opened here: whatever is inside cannot run with our address behind it.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Member } from '#lib/domain/types.ts';
import { bucket, db } from '#lib/server/firebase.ts';

export const GET: RequestHandler = async ({ params, locals }) => {
	if (!locals.actor || !/^[A-Za-z0-9-]{1,128}$/.test(params.cohort) || !/^[A-Za-z0-9]{20}$/.test(params.id)) error(404, { message: 'Not found.' });
	const me = (await db.doc(`cohorts/${params.cohort}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	if (!me?.active && !locals.actor.owner) error(404, { message: 'Not found.' });
	// A guide hid the message it came with: members no longer get it; guides still can.
	if (me?.role === 'member') {
		const hidden = await db.collection(`cohorts/${params.cohort}/hidden`).where('paths', 'array-contains', `cohorts/${params.cohort}/files/${params.id}`).limit(1).get();
		if (!hidden.empty) error(404, { message: 'Not found.' });
	}
	const file = bucket().file(`cohorts/${params.cohort}/files/${params.id}`);
	const [[body], [meta]] = await Promise.all([file.download(), file.getMetadata()]).catch(() => [[null], [null]] as const);
	if (!body || !meta) error(404, { message: 'Not found.' });
	const name = String(meta.metadata?.name ?? 'file');
	return new Response(new Uint8Array(body), {
		headers: {
			'content-type': 'application/octet-stream',
			'content-disposition': `attachment; filename="${name.replace(/[^\x20-\x7e]|"/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`,
			'content-security-policy': "sandbox; default-src 'none'",
			'x-content-type-options': 'nosniff',
			'cache-control': 'private, max-age=604800, immutable'
		}
	});
};
