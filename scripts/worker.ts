// Make the recordings that wait: npm run worker
//
// On the laptop it uses the emulators of `npm run dev` (start that first). Elsewhere:
//   FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json npm run worker
// `-- --watch` keeps looking every 15 seconds. Needs ffmpeg (START_HERE.md).
// As a Cloud Run job it runs once per start: worker/Dockerfile, atlas/DEPLOY.md.
import { execFileSync } from 'node:child_process';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { work } from '#lib/server/worker.ts';

const LAPTOP = 'demo-bonim';
const projectId = process.env.FIREBASE_PROJECT_ID || LAPTOP;
if (projectId === LAPTOP) {
	// The laptop's emulators, as firebase.json places them.
	process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080';
	process.env.FIREBASE_STORAGE_EMULATOR_HOST ||= '127.0.0.1:9199';
}
try {
	execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
	console.error('ffmpeg is not installed. See START_HERE.md.');
	process.exit(2);
}

const app = initializeApp({ projectId });
const db = getFirestore(app);
const bucket = getStorage(app).bucket(process.env.FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`);
const watch = process.argv.includes('--watch');

do {
	const { made, failed } = await work({ db, bucket, log: (l) => console.log(l) });
	if (made || failed || !watch) console.log(`Made ${made}, failed ${failed}.`);
	if (failed && !watch) process.exitCode = 1;
	if (watch) await new Promise((r) => setTimeout(r, 15_000));
} while (watch);
