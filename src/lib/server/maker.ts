// The recording worker inside the server, so the guide never needs a terminal: it looks for
// recordings that wait every 30 seconds, and at once when the desk asks. One run at a time.
// It needs ffmpeg and ffprobe where the server runs. Without them the desk says so, and
// `npm run worker` (or the Cloud Run job) still makes them from elsewhere.

import { execFileSync } from 'node:child_process';
import { bucket, db } from './firebase.ts';
import { FFMPEG, FFPROBE, work } from './worker.ts';

let ready: boolean | null = null;
let running: Promise<unknown> | null = null;
let again = false;
let timer: ReturnType<typeof setInterval> | null = null;

/** Whether this server can make recordings itself. Checked once. */
export function canMakeRecordings(): boolean {
	if (ready === null) {
		try {
			execFileSync(FFMPEG, ['-version'], { stdio: 'ignore' });
			execFileSync(FFPROBE, ['-version'], { stdio: 'ignore' });
			ready = true;
		} catch {
			ready = false;
		}
	}
	return ready;
}

/** Make what waits now. A call during a run asks for one more run after it. */
export function makeRecordingsNow(): void {
	if (!canMakeRecordings()) return;
	if (running) {
		again = true;
		return;
	}
	// Never let a failure here reach the timer: an exception thrown inside it would stop the server.
	running = Promise.resolve()
		.then(() => work({ db, bucket: bucket(), log: (l) => console.log(`[recordings] ${l}`) }))
		.then(({ made, failed }) => (made || failed) && console.log(`[recordings] made ${made}, failed ${failed}`))
		.catch((e) => console.error('[recordings]', e))
		.finally(() => {
			running = null;
			if (again) {
				again = false;
				makeRecordingsNow();
			}
		});
}

/** Look every 30 seconds, from the server's start. */
export function startMakingRecordings(): void {
	if (timer || !canMakeRecordings()) return;
	timer = setInterval(() => {
		try {
			makeRecordingsNow();
		} catch (e) {
			console.error('[recordings]', e);
		}
	}, 30_000);
	timer.unref?.();
}
