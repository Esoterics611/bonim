import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { doorOf, findWorkshop } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f) error(404, { message: translate(locals.locale, 'page.notFound') });
	return { door: await doorOf(f), q: f.many ? `?c=${f.cohort.id}` : '' };
};
