import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { RECORD_ADDRESS, recordPath, type RecordClaim } from '#lib/domain/record.ts';
import type { User } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { recordView } from '#lib/server/record.ts';

// Anyone with the address, no sign-in. Off, moved or never made: "not found", the same for each,
// so the address says nothing about why. Never kept by a browser or proxy: off is off at once.
export const load: PageServerLoad = async ({ params, setHeaders, locals }) => {
	const address = params.address.toLowerCase();
	const none = () => error(404, 'not found');
	if (!RECORD_ADDRESS.test(address)) none();
	const claim = (await db.doc(recordPath(address)).get()).data() as RecordClaim | undefined;
	if (!claim) none();
	const user = (await db.doc(`users/${claim!.userId}`).get()).data() as User | undefined;
	if (!user?.record?.on || user.record.address !== address || user.ageBand !== 'adult') none();
	setHeaders({ 'cache-control': 'no-store' });
	return { address, record: await recordView(db, user!, user!.record!.scores, locals.locale) };
};
