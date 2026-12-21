// A supporter's home: the people whose corner they are in. With one, straight to their week.
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Support } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.actor) redirect(303, '/sign-in?next=/corner');
	const mine = (await db.collection('supports').where('supporterId', '==', locals.actor.uid).get()).docs.map((d) => d.data() as Support).filter((s) => !s.endedAt);
	if (mine.length === 1) redirect(303, `/corner/${mine[0].id}`);
	return { supports: mine.map((s) => ({ id: s.id, name: s.memberName })) };
};
