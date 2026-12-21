import type { RequestHandler } from './$types';
import { logError } from '#lib/server/errors.ts';

// The browser reports what broke on a screen: the same shape as the server's lines, nothing more.
export const POST: RequestHandler = async ({ request }) => {
	const text = await request.text();
	if (text.length > 4000) return new Response(null, { status: 413 });
	try {
		const r = JSON.parse(text) as { screen?: unknown; name?: unknown; where?: unknown };
		const where = Array.isArray(r.where) ? r.where.filter((w): w is string => typeof w === 'string').slice(0, 4).map((w) => w.slice(0, 160)) : [];
		logError('browser', typeof r.screen === 'string' ? r.screen.slice(0, 120) : null, typeof r.name === 'string' ? r.name : 'Error', where);
	} catch {
		return new Response(null, { status: 400 });
	}
	return new Response(null, { status: 204 });
};
