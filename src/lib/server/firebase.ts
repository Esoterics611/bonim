// Firebase Admin, once per server. On the laptop stage the emulators' addresses
// come from `firebase emulators:exec`, and the project id starts with "demo-",
// so nothing can reach a real project by mistake.

import { getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { FIREBASE_PROJECT_ID } from '$app/env/private';

const app: App = getApps()[0] ?? initializeApp({ projectId: FIREBASE_PROJECT_ID });

// settings() may be called once per instance; the dev server reloads modules.
const g = globalThis as { __bonimDb?: Firestore };
if (!g.__bonimDb) {
	g.__bonimDb = getFirestore(app);
	g.__bonimDb.settings({ ignoreUndefinedProperties: true });
}

export const db: Firestore = g.__bonimDb;
export const auth = getAuth(app);

/** Where files go. Pictures with questions now; recordings later. Needs Blaze outside the laptop. */
export const bucket = () =>
	getStorage(app).bucket(process.env.FIREBASE_STORAGE_BUCKET || `${FIREBASE_PROJECT_ID}.firebasestorage.app`);
