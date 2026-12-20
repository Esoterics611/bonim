// The demo bar's form posts here. Laptop stage only. An empty uid signs out.

import type { RequestHandler } from './$types';
import { DEMO_PEOPLE } from '#lib/server/demo.ts';
import { emulatorIdToken, laptopOnly } from '#lib/server/laptop.ts';
import { auth } from '#lib/server/firebase.ts';
import { CLEAR_KEPT_PAGES, endSession, startSession } from '#lib/server/session.ts';

/** Only a plain path on this site: no scheme, no host, no tab or backslash tricks. */
const LOCAL_PATH = /^\/(?!\/)[A-Za-z0-9/_-]*$/;

export const POST: RequestHandler = async ({ request, cookies }) => {
	laptopOnly();
	const form = await request.formData();
	const uid = String(form.get('uid') ?? '');
	const back = String(form.get('back') ?? '/today');

	const known = DEMO_PEOPLE.some((p) => p.uid === uid);
	if (uid && known) await startSession(auth, cookies, await emulatorIdToken(uid));
	else endSession(cookies);

	return new Response(null, {
		status: 303,
		headers: {
			location: LOCAL_PATH.test(back) ? back : '/today',
			...CLEAR_KEPT_PAGES
		}
	});
};
