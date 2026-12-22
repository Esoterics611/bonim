import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { STAGE, FIREBASE_AUTH_EMULATOR_HOST, FIREBASE_PROJECT_ID } from '$app/env/private';
import type { User } from '#lib/domain/types.ts';
import { dirOf, pickLocale, translate } from '#lib/i18n/index.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { seedDemo } from '#lib/server/demo.ts';
import { startMakingRecordings } from '#lib/server/maker.ts';
import { CLEAR_KEPT_PAGES, endSession, SESSION_COOKIE, sessionFrom } from '#lib/server/session.ts';
import { passThrough, placeOf, throughApp } from '#lib/server/through.ts';
import { passOnAuthPage } from '#lib/server/web-config.ts';
import { frames, logError } from '#lib/server/errors.ts';

// Without a stage the server answers as production would: no demo, no dev pages.
const stage = STAGE ?? 'production';

// One failed call must never stop the server for everyone: log it and keep serving.
// (A Firestore client that cannot start leaves a rejection nobody awaits, which ends Node.)
if (!building) {
	process.on('unhandledRejection', (e) => logError('server', 'unhandled', (e as Error)?.name ?? 'Error', frames((e as Error)?.stack)));
	process.on('uncaughtException', (e) => logError('server', 'uncaught', e?.name ?? 'Error', frames(e?.stack)));
}

export const init: ServerInit = async () => {
	if (building) return;
	if (!STAGE || !FIREBASE_PROJECT_ID) {
		throw new Error('Set STAGE and FIREBASE_PROJECT_ID. On a laptop, start with `npm run dev`.');
	}
	// Recordings are made in the server when it has ffmpeg (the desk says when it has not).
	startMakingRecordings();
	if (STAGE !== 'laptop') return;
	if (!FIREBASE_AUTH_EMULATOR_HOST || !process.env.FIRESTORE_EMULATOR_HOST) {
		throw new Error('The laptop stage runs on the Firebase emulators. Start it with `npm run dev`.');
	}
	const done = await seedDemo(db, auth);
	console.log(done === 'seeded' ? 'Demo cohort loaded.' : 'Demo cohort already loaded.');
};

export const handle: Handle = async ({ event, resolve }) => {
	// Firebase's own sign-in pages, passed on unchanged. No session is read for them.
	if (stage !== 'laptop' && /^\/__\/(auth|firebase)\//.test(event.url.pathname)) {
		return passOnAuthPage(event.request, event.url);
	}
	// The public demo only: the browser's live connection to the database inside this container.
	if (throughApp) {
		const place = placeOf(event.url.pathname);
		if (place) return passThrough(event.request, event.url, place);
	}
	event.locals.stage = stage;
	const session = await sessionFrom(auth, event.cookies.get(SESSION_COOKIE));
	if (session.dropped) endSession(event.cookies);
	event.locals.actor = session.actor;
	event.locals.user = event.locals.actor
		? (((await db.doc(`users/${event.locals.actor.uid}`).get()).data() as User | undefined) ?? null)
		: null;

	// Language: the person's own choice if it is offered, then the browser's, then Hebrew.
	const locale = pickLocale(event.locals.user?.locale, event.request.headers.get('accept-language'));
	event.locals.locale = locale;

	const response = await resolve(event, {
		// lang and dir are in the first byte, so the page never flips after loading.
		transformPageChunk: ({ html }) => html.replace('%bonim.lang%', locale).replace('%bonim.dir%', dirOf(locale))
	});

	// Hosting's CDN must never keep an answer made for one person.
	if (!response.headers.has('cache-control')) response.headers.set('cache-control', 'private, no-cache');
	response.headers.append('vary', 'Accept-Language');
	// A session that ended on its own: drop what was kept for that person.
	if (session.dropped) response.headers.set('clear-site-data', CLEAR_KEPT_PAGES['clear-site-data']);
	return response;
};

export const handleError: HandleServerError = (caught) => {
	const locale = caught.event.locals.locale ?? 'he';
	if (caught.kind === 'app') return; // error(…) already says what happened
	if (caught.kind === 'framework' && caught.error.status === 404) {
		return { message: translate(locale, 'error.notFound') };
	}
	const e = caught.error as Error | undefined;
	logError('server', caught.event.route.id, e?.name ?? 'Error', frames(e?.stack), 'status' in caught ? (caught.status as number) : undefined);
	return { message: translate(locale, 'error.generic') };
};
