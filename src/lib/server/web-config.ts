import {
	FIREBASE_API_KEY,
	FIREBASE_APP_ID,
	FIREBASE_AUTH_DOMAIN,
	FIREBASE_AUTH_EMULATOR_HOST,
	FIREBASE_PROJECT_ID,
	STAGE
} from '$app/env/private';
import { throughApp } from './through.ts';
import type { WebConfig } from '#lib/config/web.ts';

export function webConfig(): WebConfig {
	const projectId = FIREBASE_PROJECT_ID ?? '';
	if (STAGE === 'laptop') {
		// The public demo's emulators answer inside the container only: through this address (through.ts).
		if (throughApp && process.env.ORIGIN) {
			const { origin, host, protocol } = new URL(process.env.ORIGIN);
			return { apiKey: 'demo-key', authDomain: 'localhost', projectId, emulator: origin, firestoreHost: { host, ssl: protocol === 'https:' } };
		}
		return { apiKey: 'demo-key', authDomain: 'localhost', projectId, emulator: `http://${FIREBASE_AUTH_EMULATOR_HOST}`, firestoreEmulator: process.env.FIRESTORE_EMULATOR_HOST };
	}
	if (!FIREBASE_API_KEY || !FIREBASE_AUTH_DOMAIN) throw new Error('Set FIREBASE_API_KEY and FIREBASE_AUTH_DOMAIN.');
	return { apiKey: FIREBASE_API_KEY, authDomain: FIREBASE_AUTH_DOMAIN, projectId, appId: FIREBASE_APP_ID };
}

/**
 * Firebase's sign-in pages are served from the stage's own address, so that sign-in by
 * redirect works in Safari and Firefox, which block storage shared with another site.
 * On Firebase Hosting they are there already. Elsewhere they are passed on from here.
 */
export async function passOnAuthPage(request: Request, url: URL): Promise<Response> {
	const upstream = new URL(url.pathname + url.search, `https://${FIREBASE_PROJECT_ID}.firebaseapp.com`);
	const headers = new Headers();
	for (const name of ['accept', 'accept-language', 'content-type', 'user-agent']) {
		const value = request.headers.get(name);
		if (value) headers.set(name, value);
	}
	const answer = await fetch(upstream, {
		method: request.method,
		headers,
		body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer(),
		redirect: 'manual'
	});
	const out = new Headers();
	for (const name of ['content-type', 'cache-control', 'location', 'content-security-policy', 'x-frame-options']) {
		const value = answer.headers.get(name);
		if (value) out.set(name, value);
	}
	return new Response(answer.body, { status: answer.status, headers: out });
}
