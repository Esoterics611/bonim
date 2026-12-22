import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/firebase.ts';
import { groupOf } from '#lib/server/groups.ts';
import { localPath } from '#lib/server/session.ts';
import { webConfig } from '#lib/server/web-config.ts';

export const load: PageServerLoad = async ({ url, locals }) => {
	const next = localPath(url.searchParams.get('next'));
	if (locals.actor) redirect(303, next);
	// Whoever comes from a group keeps it in sight.
	return { config: webConfig(), next, group: await groupOf(db, next).catch(() => null) };
};
