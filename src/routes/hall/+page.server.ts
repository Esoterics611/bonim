import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { hallView } from '#lib/server/hall.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor) redirect(303, '/sign-in?next=/hall');
	return { hall: await hallView(locals, url.searchParams.get('c')) };
};
