import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { hallView } from '#lib/server/hall.ts';

export const load: PageServerLoad = async ({ locals, url, params }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const hall = await hallView(locals, url.searchParams.get('c'));
	// Only the channels this person may read: the rules say the same to the browser.
	if (!hall?.channels.includes(params.channel)) error(404, translate(locals.locale, 'refused.notFound'));
	return { hall, channel: params.channel };
};
