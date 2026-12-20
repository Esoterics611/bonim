// A lesson's picture, from courses/<course>/lessons/img/, for readers of that course only.
import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/firebase.ts';
import { seatFor, seatsOf } from '#lib/server/lessons.ts';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' };

export const GET: RequestHandler = async ({ params, locals }) => {
	const ext = /^[\w-]+\.(png|jpe?g|webp|svg)$/i.exec(params.file)?.[1]?.toLowerCase();
	if (!ext || !/^[a-z0-9-]+$/.test(params.course)) error(404, { message: 'Not found.' });
	if (!seatFor(await seatsOf(db, locals.actor, locals.user), params.course)) error(404, { message: 'Not found.' });
	const body = await readFile(`courses/${params.course}/lessons/img/${params.file}`).catch(() => null);
	if (!body) error(404, { message: 'Not found.' });
	return new Response(new Uint8Array(body), {
		headers: {
			'content-type': TYPES[ext],
			'cache-control': 'private, max-age=86400',
			// A drawing opened on its own still runs nothing.
			'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'",
			'x-content-type-options': 'nosniff'
		}
	});
};
