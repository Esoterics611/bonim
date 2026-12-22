// The public demo's database runs inside its container, where a browser cannot reach it. Here the
// app passes the browser's own calls on: signing in with a token, and Firestore's live connection.
// Laptop stage only, and only when EMULATORS_THROUGH_APP is set (demo/Dockerfile). The rules in
// firestore.rules still decide: the emulators' "owner" pass, which skips them, is refused.
import { FIREBASE_AUTH_EMULATOR_HOST, STAGE } from '$app/env/private';

export const throughApp = STAGE === 'laptop' && process.env.EMULATORS_THROUGH_APP === '1';

const AUTH = /^\/(identitytoolkit\.googleapis\.com\/v1\/accounts:(signInWithCustomToken|lookup)|securetoken\.googleapis\.com\/v1\/token)$/;
const FIRESTORE = /^\/(google\.firestore\.v1\.Firestore\/(Listen|Write)\/channel|v1\/projects\/demo-bonim\/databases\/\(default\)\/documents:(commit|batchGet|runQuery|runAggregationQuery))$/;
/** Whoever says "Bearer owner" to an emulator is let past every rule. The words may also hide in the body or the address. */
const OWNER = /bearer(\s|\+|%20|%2520)+owner/i;
const MAX = 1_000_000;
const PASS = ['content-type', 'accept', 'accept-language', 'authorization', 'x-goog-api-client', 'x-goog-request-params', 'google-cloud-resource-prefix', 'x-firebase-gmpid', 'x-firebase-client', 'x-client-version', 'x-webchannel-content-type'];

/** Where a call goes, or null when it is not one of these. */
export function placeOf(pathname: string): string | null {
	const path = decodeURIComponent(pathname);
	if (AUTH.test(path)) return FIREBASE_AUTH_EMULATOR_HOST ?? null;
	if (FIRESTORE.test(path)) return process.env.FIRESTORE_EMULATOR_HOST ?? null;
	return null;
}

export async function passThrough(request: Request, url: URL, host: string): Promise<Response> {
	const no = (status: number) => new Response(null, { status });
	if (!['GET', 'POST'].includes(request.method)) return no(405);
	const body = request.method === 'POST' ? await request.text() : undefined;
	if (body && body.length > MAX) return no(413);
	if ([request.headers.get('authorization') ?? '', url.search, body ?? ''].some((x) => OWNER.test(x))) return no(403);
	const headers = new Headers();
	for (const name of PASS) {
		const value = request.headers.get(name);
		if (value) headers.set(name, value);
	}
	const answer = await fetch(`http://${host}${url.pathname}${url.search}`, { method: request.method, headers, body, signal: request.signal }).catch(() => null);
	if (!answer) return no(502);
	const out = new Headers({ 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
	for (const name of ['content-type', 'x-http-session-id', 'x-firebase-gmpid']) {
		const value = answer.headers.get(name);
		if (value) out.set(name, value);
	}
	return new Response(answer.body, { status: answer.status, headers: out });
}
