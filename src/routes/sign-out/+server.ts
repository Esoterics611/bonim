// The sign-out button posts here. Works without any script.
import type { RequestHandler } from './$types';
import { CLEAR_KEPT_PAGES, endSession } from '#lib/server/session.ts';

export const POST: RequestHandler = async ({ cookies }) => {
	endSession(cookies);
	return new Response(null, { status: 303, headers: { location: '/sign-in', ...CLEAR_KEPT_PAGES } });
};
