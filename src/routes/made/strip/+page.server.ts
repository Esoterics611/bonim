import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/firebase.ts';
import { madeBy } from '#lib/server/made.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.user) redirect(303, '/sign-in?next=/made/strip');
	const made = await madeBy(db, locals.user);
	// The strip runs from the first work to the last.
	return { name: locals.user.name, host: url.host, works: made.works.toReversed(), tries: made.tries, fields: made.fields, finished: made.books.some((b) => b.on) };
};
