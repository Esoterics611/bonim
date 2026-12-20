import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { localPath } from '#lib/server/session.ts';
import { webConfig } from '#lib/server/web-config.ts';

export const load: PageServerLoad = ({ url, locals }) => {
	const next = localPath(url.searchParams.get('next'));
	if (locals.actor) redirect(303, next);
	return { config: webConfig(), next };
};
