import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/firebase.ts';
import { recordFile, recordView } from '#lib/server/record.ts';

// My record as one file to keep: the same as the public page, with my scores if I show them there.
export const GET: RequestHandler = async ({ locals, url }) => {
	if (!locals.user) error(401, 'sign in');
	const scores = locals.user.record?.scores ?? false;
	const html = recordFile(await recordView(db, locals.user, scores, locals.locale), locals.locale, locals.user.record?.on ? `${url.origin}/r/${locals.user.record.address}` : null);
	return new Response(html, {
		headers: { 'content-type': 'text/html; charset=utf-8', 'content-disposition': 'attachment; filename="record.html"', 'cache-control': 'private, no-store' }
	});
};
