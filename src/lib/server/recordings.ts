// Recordings on the server: the parts the guide's browser sends, links to the files that
// last a short while, and what the page is told about a session's replay.
//
// Files are never public. A link names one file of the current version, the person it was
// made for and when it stops working, signed with the server's secret. The file route also
// needs that person's session, so a copied link does nothing for anyone else, and nothing
// for them once it runs out. Storage itself stays closed (storage.rules).

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { Storage } from 'firebase-admin/storage';
import type { Command } from '#lib/domain/commands.ts';
import { RECORDING_LIMITS, recordingFolder } from '#lib/domain/recording.ts';
import type { Attendance, LiveSession, Recording } from '#lib/domain/types.ts';
import type { ReplayView } from '#lib/app/lesson/types.ts';

// Set FILE_LINK_SECRET where more than one server runs. One server can make its own.
const SECRET = process.env.FILE_LINK_SECRET || randomBytes(32).toString('hex');

const sign = (uid: string, path: string, expires: number) => createHmac('sha256', SECRET).update(`${uid}\n${path}\n${expires}`).digest('base64url');

/** The files a recording serves now: its current version's pictures and sound. Nothing older. */
export function currentFiles(rec: Recording | undefined): Set<string> {
	if (!rec || rec.state !== 'ready') return new Set();
	return new Set([...(rec.sound ? [rec.sound] : []), ...rec.pieces.flatMap((p) => (p.video ? [p.video.hd, p.video.sd] : []))]);
}

/** A link to one file for one person, until `expires` (seconds since 1970). */
export function fileLink(uid: string, cohortId: string, liveId: string, file: string, expires: number): string {
	const path = `/recordings/${cohortId}/${liveId}/${file}`;
	return `${path}?e=${expires}&s=${sign(uid, path, expires)}`;
}

/** Whether a link is good for this person now. */
export function linkHolds(uid: string, path: string, e: string | null, s: string | null, nowSeconds: number): boolean {
	const expires = Number(e);
	if (!Number.isInteger(expires) || expires < nowSeconds || expires > nowSeconds + RECORDING_LIMITS.linkSeconds + 60 || !s) return false;
	const want = Buffer.from(sign(uid, path, expires));
	const got = Buffer.from(s);
	return want.length === got.length && timingSafeEqual(want, got);
}

/** Links to every file of a ready recording, in piece order. */
export function linksFor(uid: string, cohortId: string, live: LiveSession, nowSeconds: number) {
	const rec = live.recording!;
	const expires = nowSeconds + RECORDING_LIMITS.linkSeconds;
	const link = (f: string) => fileLink(uid, cohortId, live.id, f, expires);
	return {
		expires,
		sound: rec.sound ? link(rec.sound) : null,
		pictures: rec.pieces.map((p) => (p.video ? { hd: link(p.video.hd), sd: link(p.video.sd) } : null))
	};
}

export function replayView(live: LiveSession, me: Attendance | null): ReplayView | null {
	if (live.state !== 'ended' || !live.recording) return null;
	const { claim: _c, error: _e, cuts: _x, ...recording } = live.recording;
	return {
		live: { id: live.id, startedAt: live.startedAt, endedAt: live.endedAt, marks: live.marks, floors: live.floors ?? [], guideId: live.guideId, recording },
		me: me ? { heardAt: me.heardAt, wroteAt: me.wroteAt, caughtUpAt: me.caughtUpAt, liveSeconds: me.liveSeconds } : null
	};
}

/** The replay to offer on a lesson page: the latest ready one, else the latest being made. */
export async function lessonReplay(db: Firestore, cohortId: string, courseId: string, lessonId: string, uid: string | null): Promise<ReplayView | null> {
	const ended = (await db.collection(`cohorts/${cohortId}/live`).where('lessonId', '==', lessonId).get()).docs
		.map((d) => d.data() as LiveSession)
		.filter((l) => l.courseId === courseId && l.state === 'ended' && l.recording && !l.workshopId); // a workshop's evening is heard by its team, there
	return pickReplay(ended, uid ? async (id) => ((await db.doc(`cohorts/${cohortId}/live/${id}/attendance/${uid}`).get()).data() as Attendance | undefined) ?? null : null);
}

export async function pickReplay(ended: LiveSession[], attendance: ((liveId: string) => Promise<Attendance | null>) | null): Promise<ReplayView | null> {
	const latest = (list: LiveSession[]) => list.sort((a, b) => (b.startedAt ?? '').localeCompare(a.startedAt ?? ''))[0];
	const live = latest(ended.filter((l) => l.recording!.state === 'ready')) ?? latest(ended);
	if (!live) return null;
	return replayView(live, attendance ? await attendance(live.id) : null);
}

/** After a command: a deleted recording's files go at once. */
export async function afterRecordingCommand(cmd: Command, files: ReturnType<Storage['bucket']>): Promise<void> {
	if (cmd.type !== 'deleteRecording') return;
	await files
		.deleteFiles({ prefix: `${recordingFolder(cmd.cohortId, cmd.liveId)}/` })
		.catch(() => undefined);
}

const TYPES: Record<string, string> = { mp4: 'video/mp4', m4a: 'audio/mp4' };
export const fileType = (file: string) => TYPES[file.split('.').pop() ?? ''] ?? 'application/octet-stream';

/** A byte range from a Range header, inside a file of `size` bytes. Null: the whole file. Undefined: cannot be served. */
export function byteRange(header: string | null, size: number): { start: number; end: number } | null | undefined {
	if (!header) return null;
	const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
	if (!m || (!m[1] && !m[2])) return undefined;
	let start: number;
	let end: number;
	if (!m[1]) {
		// The last n bytes.
		start = Math.max(0, size - Number(m[2]));
		end = size - 1;
	} else {
		start = Number(m[1]);
		end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
	}
	if (start > end || start >= size) return undefined;
	return { start, end };
}
