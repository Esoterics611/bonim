// The recording worker against the emulators, with a short recording made by ffmpeg:
// a camera segment and a shared-window segment, sent in parts as the browser sends them.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deleteApp, initializeApp, type App } from 'firebase-admin/app';
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { partName, recordingFolder } from '#lib/domain/recording.ts';
import type { LiveSession, Recording } from '#lib/domain/types.ts';
import { work } from './worker.ts';

const PROJECT = 'demo-bonim-worker';
let app: App;
let db: Firestore;
let bucket: ReturnType<ReturnType<typeof getStorage>['bucket']>;
let dir: string;

/** A WebM like the browser's: VP8 and Opus, `seconds` long, cut into parts of `size` bytes. */
function browserFile(name: string, seconds: number, tone: number, size = 40_000): Buffer[] {
	const file = join(dir, `${name}.webm`);
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc=size=640x360:rate=15:duration=${seconds}`, '-f', 'lavfi', '-i', `sine=frequency=${tone}:duration=${seconds}`, '-c:v', 'libvpx', '-b:v', '300k', '-c:a', 'libopus', '-shortest', file]);
	const bytes = readFileSync(file);
	const parts: Buffer[] = [];
	for (let i = 0; i < bytes.length; i += size) parts.push(bytes.subarray(i, i + size));
	return parts;
}

async function send(liveId: string, segment: string, parts: Buffer[]) {
	for (const [n, p] of parts.entries()) await bucket.file(`${recordingFolder('c1', liveId)}/raw/${segment}/${partName(n)}`).save(p, { resumable: false });
}

const session = (id: string, recording: Recording): LiveSession => ({
	id,
	courseId: 'tz',
	lessonId: 'gates',
	guideId: 'u-guide',
	startsLocal: '2027-01-14T20:00',
	timeZone: 'Asia/Jerusalem',
	startsAt: '2027-01-14T18:00:00.000Z',
	minutes: 60,
	state: 'ended',
	startedAt: '2027-01-14T18:00:00.000Z',
	endedAt: '2027-01-14T19:00:00.000Z',
	marks: [],
	hands: [],
	sharers: [],
	recording
});
const waiting = (segments: Recording['segments']): Recording => ({ state: 'processing', source: 'browser', on: false, segments, cuts: [], version: 1, pieces: [], seconds: 0 });
const read = async (id: string) => (await db.doc(`cohorts/c1/live/${id}`).get()).data() as LiveSession;
const seconds = (file: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());

beforeAll(async () => {
	app = initializeApp({ projectId: PROJECT, storageBucket: `${PROJECT}.appspot.com` }, PROJECT);
	db = getFirestore(app);
	bucket = getStorage(app).bucket();
	dir = mkdtempSync(join(tmpdir(), 'bonim-worker-test-'));
	await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
});
afterAll(async () => {
	rmSync(dir, { recursive: true, force: true });
	await deleteApp(app);
});

describe('the worker', () => {
	it('joins the parts, measures each segment and makes pieces with one sound on one clock', async () => {
		const camera = browserFile('camera', 4, 440);
		const screen = browserFile('screen', 3, 880);
		await send('l1', 's0', camera);
		await send('l1', 's1', screen);
		await db.doc('cohorts/c1/live/l1').set(
			session('l1', waiting([
				{ id: 's0', start: 0, picture: 'camera', type: 'video/webm', parts: camera.length },
				{ id: 's1', start: 4.2, picture: 'screen', type: 'video/webm', parts: screen.length }
			]))
		);

		expect(await work({ db, bucket })).toEqual({ made: 1, failed: 0 });
		const rec = (await read('l1')).recording!;
		expect(rec.state).toBe('ready');
		expect(rec.claim).toBeUndefined();
		expect(rec.segments.map((s) => Math.round(s.seconds!))).toEqual([4, 3]);
		expect(rec.pieces.map((p) => [p.segmentId, p.start, Math.round(p.seconds)])).toEqual([
			['s0', 0, 4],
			['s1', 4.2, 3]
		]);
		expect(rec.pieces[1].video).toEqual({ hd: 'v1/1-720.mp4', sd: 'v1/1-480.mp4' });

		// The joined sound is as long as the pieces: the clock holds from start to end.
		const [sound] = await bucket.file(`${recordingFolder('c1', 'l1')}/${rec.sound}`).download();
		writeFileSync(join(dir, 'sound.m4a'), sound);
		expect(Math.abs(seconds(join(dir, 'sound.m4a')) - rec.seconds)).toBeLessThan(0.1);
		// 720 is never made larger than what was recorded.
		const [hd] = await bucket.file(`${recordingFolder('c1', 'l1')}/v1/0-720.mp4`).download();
		writeFileSync(join(dir, 'hd.mp4'), hd);
		expect(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=height,codec_name', '-of', 'csv=p=0', join(dir, 'hd.mp4')]).toString().trim()).toBe('h264,360');
	});

	it('changes nothing when run again', async () => {
		const before = await read('l1');
		expect(await work({ db, bucket })).toEqual({ made: 0, failed: 0 });
		expect(await read('l1')).toEqual(before);
	});

	it('leaves alone a recording another worker holds', async () => {
		const camera = browserFile('held', 2, 440);
		await send('l2', 's0', camera);
		await db.doc('cohorts/c1/live/l2').set(session('l2', { ...waiting([{ id: 's0', start: 0, picture: 'camera', type: 'video/webm', parts: camera.length }]), claim: { by: 'other', until: '2999-01-01T00:00:00.000Z' } }));
		expect(await work({ db, bucket })).toEqual({ made: 0, failed: 0 });
		expect((await read('l2')).recording!.state).toBe('processing');
		await db.doc('cohorts/c1/live/l2').delete();
	});

	it('cuts a stretch out of the new files', async () => {
		const l1 = await read('l1');
		await db.doc('cohorts/c1/live/l1').set({ ...l1, recording: { ...l1.recording!, state: 'processing', version: 2, cuts: [{ from: 1, to: 2 }], pieces: [], seconds: 0 } });
		expect(await work({ db, bucket })).toEqual({ made: 1, failed: 0 });
		const rec = (await read('l1')).recording!;
		expect(rec.pieces.map((p) => [p.segmentId, p.start, p.from])).toEqual([
			['s0', 0, 0],
			['s0', 2, 2],
			['s1', 4.2, 0]
		]);
		expect(rec.sound).toBe('v2/sound.m4a');
	});

	it('a recording deleted while it is being made stays deleted, and what was made goes', async () => {
		const l1 = await read('l1');
		await db.doc('cohorts/c1/live/l1').set({ ...l1, recording: { ...l1.recording!, state: 'processing', version: 3, cuts: [], pieces: [], seconds: 0 } });
		// The guide deletes it once the worker has measured the first segment.
		let deleting: Promise<unknown> | undefined;
		const log = (line: string) => {
			if (!deleting && line.includes('s0:')) deleting = db.doc('cohorts/c1/live/l1').update({ recording: FieldValue.delete(), recordingVersion: 3 });
		};
		expect(await work({ db, bucket, log })).toEqual({ made: 0, failed: 0 });
		await deleting;
		expect((await read('l1')).recording).toBeUndefined();
		const [left] = await bucket.getFiles({ prefix: `${recordingFolder('c1', 'l1')}/v3/` });
		expect(left).toEqual([]);
	});

	it('shows a failure to the guide when parts are missing or are not a recording', async () => {
		await send('l3', 's0', [Buffer.from('not a recording')]);
		await db.doc('cohorts/c1/live/l3').set(session('l3', waiting([{ id: 's0', start: 0, picture: 'camera', type: 'video/webm', parts: 1 }])));
		await db.doc('cohorts/c1/live/l4').set(session('l4', waiting([{ id: 's0', start: 0, picture: 'camera', type: 'video/webm', parts: 3 }])));
		expect(await work({ db, bucket })).toEqual({ made: 0, failed: 2 });
		expect((await read('l3')).recording).toMatchObject({ state: 'failed' });
		expect((await read('l4')).recording).toMatchObject({ state: 'failed', error: 'Segment s0: 3 of 3 parts did not arrive.' });
	});
});
