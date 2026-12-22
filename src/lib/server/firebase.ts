// Firebase Admin, once per server. On the laptop stage the emulators' addresses
// come from `firebase emulators:exec`, and the project id starts with "demo-",
// so nothing can reach a real project by mistake.

import { getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { FIREBASE_PROJECT_ID, STAGE } from '$app/env/private';
import { diskBucket } from './disk-bucket.ts';

const app: App = getApps()[0] ?? initializeApp({ projectId: FIREBASE_PROJECT_ID });

// settings() may be called once per instance; the dev server reloads modules.
const g = globalThis as { __bonimDb?: Firestore };
if (!g.__bonimDb) {
	g.__bonimDb = getFirestore(app);
	g.__bonimDb.settings({ ignoreUndefinedProperties: true });
}

export const db: Firestore = g.__bonimDb;
export const auth = getAuth(app);

type Bucket = ReturnType<ReturnType<typeof getStorage>['bucket']>;
/** The public demo keeps files on its own disk (demo/Dockerfile): it has no room for the Storage emulator. */
const disk = STAGE === 'laptop' && process.env.FILES_ON_DISK ? (diskBucket(process.env.FILES_ON_DISK) as unknown as Bucket) : null;

/** Where files go: pictures, recorded answers, recordings. Needs Blaze outside the laptop. */
export const bucket = (): Bucket =>
	disk ?? getStorage(app).bucket(process.env.FIREBASE_STORAGE_BUCKET || `${FIREBASE_PROJECT_ID}.firebasestorage.app`);
