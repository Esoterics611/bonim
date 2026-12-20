// The signed-in person, from the `__session` cookie. Firebase Hosting passes
// only a cookie with that name to the server.

import type { Cookies } from '@sveltejs/kit';
import type { Auth } from 'firebase-admin/auth';
import type { Actor } from '#lib/domain/commands.ts';

export const SESSION_COOKIE = '__session';
/** The longest Firebase allows. */
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
/** Ids Firebase makes, and the demo's. Anything else could change a document path. */
const UID = /^[A-Za-z0-9-]{1,128}$/;

export interface Session {
	actor: Actor | null;
	/** A cookie was sent but is no good any more: expired, revoked, disabled or forged. */
	dropped: boolean;
}

/**
 * Who a session cookie belongs to. The account is read on every request, so a
 * revoked session, a disabled account or a removed owner claim counts at once,
 * not when the cookie runs out.
 */
export async function sessionFrom(auth: Auth, cookie: string | undefined): Promise<Session> {
	if (!cookie) return { actor: null, dropped: false };
	try {
		const claims = await auth.verifySessionCookie(cookie);
		if (!UID.test(claims.uid)) return { actor: null, dropped: true };
		const account = await auth.getUser(claims.uid);
		const validAfter = account.tokensValidAfterTime ? Date.parse(account.tokensValidAfterTime) : 0;
		if (account.disabled || claims.auth_time * 1000 < validAfter) return { actor: null, dropped: true };
		return { actor: { uid: claims.uid, owner: account.customClaims?.owner === true }, dropped: false };
	} catch {
		return { actor: null, dropped: true };
	}
}

/** Turn a fresh ID token into a session cookie. */
export async function startSession(auth: Auth, cookies: Cookies, idToken: string): Promise<void> {
	const value = await auth.createSessionCookie(idToken, { expiresIn: FOURTEEN_DAYS_MS });
	cookies.set(SESSION_COOKIE, value, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: FOURTEEN_DAYS_MS / 1000
	});
}

export function endSession(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/**
 * Sent whenever a session starts or ends: pages kept for reading offline
 * belonged to the last person on this device. Browsers that ignore it keep them.
 */
export const CLEAR_KEPT_PAGES = { 'clear-site-data': '"cache", "storage"' };
