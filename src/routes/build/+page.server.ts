import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { boardView } from '#lib/server/board.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor) redirect(303, '/sign-in?next=/build');
	return { board: await boardView(locals, url.searchParams.get('c'), url.searchParams.get('crew')) };
};
