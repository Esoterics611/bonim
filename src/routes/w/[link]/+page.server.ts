import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/firebase.ts';
import { workByLink, workView } from '#lib/server/work.ts';

// A member's חיבור: anyone with the link while it is published; its author always. Off is "not found".
export const load: PageServerLoad = async ({ params, locals, setHeaders }) => {
	const w = await workByLink(db, params.link);
	const mine = !!w && w.userId === locals.actor?.uid;
	if (!w || (!w.on && !mine)) error(404, 'not found');
	setHeaders({ 'cache-control': 'no-store' });
	return { work: await workView(db, w), mine };
};
