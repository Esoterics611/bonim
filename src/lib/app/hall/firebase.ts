// The hall's own Firebase connection: Firestore with listeners, for talk and presence.
// Loaded after the page text, only where the hall is used. It signs in with a token the
// server gives this tab and keeps it in memory: the session itself is the cookie.

import type { WebConfig } from '#lib/config/web.ts';

async function open() {
	const res = await fetch('/api/hall/token', { method: 'POST' });
	if (!res.ok) throw new Error(`hall token: ${res.status}`);
	const { token, config } = (await res.json()) as { token: string; config: WebConfig };
	const [{ initializeApp, getApps }, a, f] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
	const app = getApps().find((x) => x.name === 'hall') ?? initializeApp({ apiKey: config.apiKey, authDomain: config.authDomain, projectId: config.projectId, appId: config.appId }, 'hall');
	const auth = a.initializeAuth(app, { persistence: a.inMemoryPersistence });
	if (config.emulator) a.connectAuthEmulator(auth, config.emulator, { disableWarnings: true });
	await a.signInWithCustomToken(auth, token);
	const db = f.initializeFirestore(app, config.firestoreHost ?? {});
	if (config.firestoreEmulator) {
		const [host, port] = config.firestoreEmulator.split(':');
		f.connectFirestoreEmulator(db, host, Number(port));
	}
	return { db, f, uid: auth.currentUser!.uid };
}

export type Hall = Awaited<ReturnType<typeof open>>;
let opening: Promise<Hall> | null = null;

/** The one connection for this tab, opened on first use. A failure is tried again next time. */
export function hall(): Promise<Hall> {
	return (opening ??= open().catch((e) => {
		opening = null;
		throw e;
	}));
}
