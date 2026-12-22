// Sign-in in the browser, through Firebase Auth. Loaded only on the pages that need it,
// after their text. The browser keeps no sign-in of its own: once the server has set
// the session cookie, the Firebase sign-in in this tab is ended.

import { working } from '#lib/app/press.ts';
import type { WebConfig } from '#lib/config/web.ts';
import type { Locale } from '#lib/domain/types.ts';

const EMAIL_KEY = 'bonim.signInEmail';

async function load(config: WebConfig, locale: Locale) {
	const [{ initializeApp, getApps }, a] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
	const app =
		getApps()[0] ??
		initializeApp({ apiKey: config.apiKey, authDomain: config.authDomain, projectId: config.projectId, appId: config.appId });
	let auth;
	try {
		auth = a.initializeAuth(app, {
			persistence: a.browserSessionPersistence,
			popupRedirectResolver: a.browserPopupRedirectResolver
		});
		if (config.emulator) a.connectAuthEmulator(auth, config.emulator, { disableWarnings: true });
	} catch {
		auth = a.getAuth(app);
	}
	auth.languageCode = locale;
	return { auth, a };
}

/** A short code for what went wrong, for the page to explain in its own words. */
export type Problem = 'off' | 'exists' | 'expired' | 'cancelled' | 'taken' | 'again' | 'failed';

function problemOf(e: unknown): Problem {
	const code = (e as { code?: string }).code ?? '';
	// The way in is not turned on in Firebase yet (atlas/DEPLOY.md).
	if (code === 'auth/operation-not-allowed') return 'off';
	if (code === 'auth/account-exists-with-different-credential') return 'exists';
	if (code === 'auth/invalid-action-code' || code === 'auth/expired-action-code') return 'expired';
	if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'cancelled';
	if (code === 'auth/credential-already-in-use' || code === 'auth/provider-already-linked') return 'taken';
	return 'failed';
}

/** Give the server the new sign-in. It answers with the session cookie. */
async function startSession(idToken: string): Promise<void> {
	const answer = await working(fetch('/api/session', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ idToken })
	}));
	if (!answer.ok) throw Object.assign(new Error('session'), { code: answer.status === 401 ? 'again' : 'failed' });
}

async function finish(a: Awaited<ReturnType<typeof load>>['a'], auth: import('firebase/auth').Auth, user: import('firebase/auth').User) {
	await startSession(await user.getIdToken());
	await a.signOut(auth);
}

export async function signInWith(who: 'google' | 'github', config: WebConfig, locale: Locale): Promise<Problem | null> {
	const { auth, a } = await load(config, locale);
	const provider = who === 'google' ? new a.GoogleAuthProvider() : new a.GithubAuthProvider();
	// Someone with two Google accounts chooses which.
	if (who === 'google') (provider as import('firebase/auth').GoogleAuthProvider).setCustomParameters({ prompt: 'select_account' });
	try {
		const result = await a.signInWithPopup(auth, provider);
		await finish(a, auth, result.user);
		return null;
	} catch (e) {
		const code = (e as { code?: string }).code;
		if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
			await a.signInWithRedirect(auth, provider);
			return null;
		}
		return code === 'again' ? 'again' : problemOf(e);
	}
}

/** After a redirect sign-in, on the sign-in page: true when a session was started. */
export async function finishRedirect(config: WebConfig, locale: Locale): Promise<boolean | Problem> {
	const { auth, a } = await load(config, locale);
	try {
		const result = await a.getRedirectResult(auth);
		if (!result) return false;
		await finish(a, auth, result.user);
		return true;
	} catch (e) {
		return problemOf(e);
	}
}

export async function sendEmailLink(config: WebConfig, locale: Locale, email: string, next: string): Promise<Problem | null> {
	const { auth, a } = await load(config, locale);
	try {
		const url = new URL('/sign-in/finish', location.origin);
		url.searchParams.set('next', next);
		await a.sendSignInLinkToEmail(auth, email, { url: url.href, handleCodeInApp: true });
		localStorage.setItem(EMAIL_KEY, email);
		return null;
	} catch (e) {
		return problemOf(e);
	}
}

/** The address this device asked a link for. Empty on another device: the page asks again. */
export const rememberedEmail = () => localStorage.getItem(EMAIL_KEY) ?? '';

export async function isEmailLink(config: WebConfig, locale: Locale): Promise<boolean> {
	const { auth, a } = await load(config, locale);
	return a.isSignInWithEmailLink(auth, location.href);
}

export async function finishEmailLink(config: WebConfig, locale: Locale, email: string): Promise<Problem | null> {
	const { auth, a } = await load(config, locale);
	try {
		const result = await a.signInWithEmailLink(auth, email, location.href);
		localStorage.removeItem(EMAIL_KEY);
		await finish(a, auth, result.user);
		return null;
	} catch (e) {
		return (e as { code?: string }).code === 'again' ? 'again' : problemOf(e);
	}
}

/**
 * Connect GitHub to the signed-in person's account. Firebase asks GitHub, so the person
 * proves they hold that GitHub account too. Then the server reads the login from GitHub.
 */
export async function connectGitHub(config: WebConfig, locale: Locale): Promise<Problem | null> {
	const { auth, a } = await load(config, locale);
	try {
		const answer = await working(fetch('/api/session/link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }));
		if (!answer.ok) return 'again';
		const { token } = (await answer.json()) as { token: string };
		const { user } = await a.signInWithCustomToken(auth, token);
		await a.linkWithPopup(user, new a.GithubAuthProvider());
		await a.signOut(auth);
		const saved = await working(fetch('/api/session/github', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }));
		return saved.ok ? null : 'failed';
	} catch (e) {
		await a.signOut(auth).catch(() => {});
		return problemOf(e);
	}
}
