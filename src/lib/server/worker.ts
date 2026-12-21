// The recording worker: turns what the guide's browser (or an attached file) sent into what plays.
// For each segment: its parts joined, its true length measured. Then the pieces on one clock,
// cuts left out: 720p and 480p H.264 MP4 that start before they finish loading, and every
// piece's sound joined in one mono file. Then the session's recording is `ready`.
//
// Safe to run twice: a recording is claimed in a transaction, and only the worker holding the
// claim may write what it made. One that is ready is never touched again. A guide's cut or
// attach while it works makes its result stale, and it is dropped.
// Needs ffmpeg and ffprobe on PATH. Runs as `npm run worker`, and as a Cloud Run job.

import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { hostname, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { Storage } from 'firebase-admin/storage';
import { claimRecording, partName, planPieces, recordingFailed, recordingFolder, recordingMade, renewClaim } from '#lib/domain/recording.ts';
import type { LiveSession, Piece, Recording } from '#lib/domain/types.ts';

type Bucket = ReturnType<Storage['bucket']>;
const run = promisify(execFile);
/** Where ffmpeg and ffprobe are: on PATH, unless the server says otherwise. */
export const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
export const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
/** How long a claim holds. Renewed after each piece, so only a worker that stopped loses it. */
const CLAIM_SECONDS = 30 * 60;

export interface WorkerOptions {
	db: Firestore;
	bucket: Bucket;
	log?: (line: string) => void;
	id?: string;
	now?: () => string;
}

/** Make every recording that waits. Returns how many were made and how many failed. */
export async function work(o: WorkerOptions): Promise<{ made: number; failed: number }> {
	const log = o.log ?? (() => {});
	const id = o.id ?? `${hostname()}-${process.pid}-${randomBytes(3).toString('hex')}`;
	const now = o.now ?? (() => new Date().toISOString());
	const waiting = await o.db.collectionGroup('live').where('recording.state', '==', 'processing').get();
	let made = 0;
	let failed = 0;
	for (const doc of waiting.docs) {
		const path = doc.ref.path;
		const claimed = await change(o.db, path, (rec) => claimRecording(rec, id, now(), CLAIM_SECONDS));
		if (!claimed) {
			log(`${path}: another worker has it`);
			continue;
		}
		const cohortId = path.split('/')[1];
		const liveId = doc.id;
		const folder = recordingFolder(cohortId, liveId);
		const { version } = claimed;
		const dir = await mkdtemp(join(tmpdir(), 'bonim-rec-'));
		// The guide cut, attached or deleted meanwhile: what this run made is nobody's. Its files go,
		// unless another run made this same version and it is the one in use.
		const changed = async () => {
			const current = ((await o.db.doc(path).get()).data() as LiveSession | undefined)?.recording;
			if (current?.version !== version) await o.bucket.deleteFiles({ prefix: `${folder}/v${version}/` }).catch(() => undefined);
			log(`${path}: changed while it was being made; left for the next run`);
		};
		try {
			const renew = () => change(o.db, path, (rec) => renewClaim(rec, id, version, now(), CLAIM_SECONDS));
			const result = await make(o.bucket, folder, claimed, dir, renew, log);
			const done = await change(o.db, path, (rec) => recordingMade(rec, id, result));
			if (done) {
				made++;
				log(`${path}: ready, ${Math.round(done.seconds)} s in ${done.pieces.length} pieces`);
			} else await changed();
		} catch (e) {
			if (e instanceof Changed) {
				await changed();
				continue;
			}
			failed++;
			const message = e instanceof Error ? e.message.split('\n').filter(Boolean).slice(-2).join(' ') : String(e);
			await change(o.db, path, (rec) => recordingFailed(rec, id, version, message));
			log(`${path}: failed: ${message}`);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	}
	return { made, failed };
}

/** Change a session's recording in a transaction. Null from `f`: leave it as it is. */
async function change(db: Firestore, path: string, f: (rec: Recording) => Recording | null): Promise<Recording | null> {
	return db.runTransaction(async (tx) => {
		const live = (await tx.get(db.doc(path))).data() as LiveSession | undefined;
		const next = live?.recording ? f(live.recording) : null;
		if (next) tx.set(db.doc(path), { ...live, recording: next });
		return next;
	});
}

/** The recording is no longer the one this run claimed. */
class Changed extends Error {}

async function make(bucket: Bucket, folder: string, rec: Recording, dir: string, renew: () => Promise<Recording | null>, log: (l: string) => void) {
	const version = rec.version;
	const lengths: Record<string, number> = {};
	const sources: Record<string, { file: string; video: boolean; audio: boolean }> = {};

	for (const seg of rec.segments) {
		const [files] = await bucket.getFiles({ prefix: `${folder}/raw/${seg.id}/` });
		const names = files.map((f) => f.name).sort();
		// A segment the browser finished must have every part; one made "from what arrived" uses what is there.
		if (seg.parts !== undefined) {
			const want = Array.from({ length: seg.parts }, (_, n) => `${folder}/raw/${seg.id}/${partName(n)}`);
			const missing = want.filter((w) => !names.includes(w));
			if (missing.length) throw new Error(`Segment ${seg.id}: ${missing.length} of ${seg.parts} parts did not arrive.`);
			names.splice(0, names.length, ...want);
		}
		if (!names.length) {
			lengths[seg.id] = 0;
			continue;
		}
		const file = join(dir, `${seg.id}.raw`);
		const chunks: Buffer[] = [];
		for (const name of names) chunks.push((await bucket.file(name).download())[0]);
		await writeFile(file, Buffer.concat(chunks));
		const streams = await probeStreams(file);
		if (!streams.audio && !streams.video) throw new Error(`Segment ${seg.id}: no sound or picture in what arrived.`);
		lengths[seg.id] = await trueLength(file, dir, seg.id, streams.audio);
		sources[seg.id] = { file, ...streams };
		log(`  ${seg.id}: ${names.length} parts, ${lengths[seg.id]} s${streams.video ? ', with picture' : ''}`);
	}

	const planned = planPieces(
		rec.segments.map((s) => ({ ...s, seconds: lengths[s.id] ?? 0 })),
		rec.cuts
	);
	if (!planned.length) throw new Error('Nothing to play: every segment is empty.');

	const pieces: Piece[] = [];
	const sounds: string[] = [];
	for (const [i, p] of planned.entries()) {
		const src = sources[p.segmentId];
		const cut = ['-ss', String(p.from), '-t', String(p.seconds)];
		let video: Piece['video'];
		if (src.video) {
			const hd = `v${version}/${i}-720.mp4`;
			const sd = `v${version}/${i}-480.mp4`;
			const h = (n: number) => `scale=-2:'trunc(min(${n},ih)/2)*2'`;
			const enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', '1', '-b:a', '64k', '-movflags', '+faststart'];
			await ffmpeg([
				...cut, '-i', src.file,
				'-filter_complex', `[0:v]split=2[a][b];[a]${h(720)}[hd];[b]${h(480)}[sd]`,
				'-map', '[hd]', ...(src.audio ? ['-map', '0:a:0'] : []), ...enc, '-crf', '23', join(dir, `${i}-720.mp4`),
				'-map', '[sd]', ...(src.audio ? ['-map', '0:a:0'] : []), ...enc, '-crf', '26', join(dir, `${i}-480.mp4`)
			]);
			await upload(bucket, `${folder}/${hd}`, join(dir, `${i}-720.mp4`), 'video/mp4');
			await upload(bucket, `${folder}/${sd}`, join(dir, `${i}-480.mp4`), 'video/mp4');
			video = { hd, sd };
		}
		// Each piece's sound, exactly as long as the piece, so the joined file keeps one clock.
		const wav = join(dir, `${i}.wav`);
		const input = src.audio ? [...cut, '-i', src.file, '-map', '0:a:0'] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', String(p.seconds)];
		await ffmpeg([...input, '-vn', '-ac', '1', '-ar', '48000', '-af', `apad,atrim=0:${p.seconds}`, '-c:a', 'pcm_s16le', wav]);
		sounds.push(wav);
		pieces.push({ ...p, ...(video ? { video } : {}) });
		if (!(await renew())) throw new Changed();
	}

	const list = join(dir, 'sounds.txt');
	await writeFile(list, sounds.map((s) => `file '${s}'`).join('\n'));
	const sound = `v${version}/sound.m4a`;
	await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', join(dir, 'sound.m4a')]);
	await upload(bucket, `${folder}/${sound}`, join(dir, 'sound.m4a'), 'audio/mp4');
	return { version, lengths, pieces, sound };
}

async function ffmpeg(args: string[]) {
	await run(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 16 * 1024 * 1024 });
}

async function probeStreams(file: string): Promise<{ audio: boolean; video: boolean }> {
	const { stdout } = await run(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', file]);
	const kinds = stdout.split('\n').map((s) => s.trim());
	return { audio: kinds.includes('audio'), video: kinds.includes('video') };
}

/**
 * A browser's recording says nothing of its length, and one cut short by a crash has no end.
 * Decode it and see how long it really is.
 */
async function trueLength(file: string, dir: string, id: string, audio: boolean): Promise<number> {
	const out = join(dir, `${id}.length.mka`);
	await ffmpeg(['-i', file, ...(audio ? ['-map', '0:a:0', '-c:a', 'flac'] : ['-map', '0:v:0', '-c:v', 'ffv1', '-vf', 'scale=16:16']), out]);
	const { stdout } = await run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]);
	await rm(out, { force: true });
	const seconds = Number(stdout.trim());
	if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Segment ${id}: could not measure its length.`);
	return Math.round(seconds * 1000) / 1000;
}

async function upload(bucket: Bucket, name: string, file: string, contentType: string) {
	await bucket.file(name).save(await readFile(file), { contentType, resumable: false });
}
