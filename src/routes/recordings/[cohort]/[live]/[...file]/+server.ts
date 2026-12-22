// A recording's file, through a link from /api/recording/links. The link must be signed for
// the person whose session asks, not run out, and name a file of the current version.
// Removed from the cohort, the cut original, a deleted recording: nothing.
// Byte ranges, so players can start before the whole file arrives and jump anywhere.
import { Readable } from 'node:stream';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { livePath } from '#lib/domain/live.ts';
import { isGuide } from '#lib/domain/page.ts';
import { recordingFolder } from '#lib/domain/recording.ts';
import type { LiveSession, Member } from '#lib/domain/types.ts';
import { bucket, db } from '#lib/server/firebase.ts';
import { maySit } from '#lib/server/workshop.ts';
import { byteRange, currentFiles, fileType, linkHolds } from '#lib/server/recordings.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;
const FILE = /^v\d{1,4}\/[a-z0-9-]{1,40}\.(mp4|m4a)$/;

const serve: RequestHandler = async ({ params, url, locals, request }) => {
	const missing = () => error(404, { message: 'Not found.' });
	if (!locals.actor || !ID.test(params.cohort) || !ID.test(params.live) || !FILE.test(params.file)) missing();
	if (!linkHolds(locals.actor!.uid, url.pathname, url.searchParams.get('e'), url.searchParams.get('s'), Math.floor(Date.now() / 1000))) missing();

	const [me, liveDoc] = await Promise.all([db.doc(`cohorts/${params.cohort}/members/${locals.actor!.uid}`).get(), db.doc(livePath(params.cohort, params.live)).get()]);
	const member = me.data() as Member | undefined;
	if (!member?.active && !isGuide(member, locals.actor!)) missing();
	const team = liveDoc.get('workshopId') as string | undefined;
	if (team && !(await maySit(db, params.cohort, locals.actor!.uid, team, isGuide(member, locals.actor!)))) missing();
	if (!currentFiles((liveDoc.data() as LiveSession | undefined)?.recording).has(params.file)) missing();

	const file = bucket().file(`${recordingFolder(params.cohort, params.live)}/${params.file}`);
	const [meta] = await file.getMetadata().catch(() => [null]);
	if (!meta) missing();
	const size = Number(meta!.size);
	const range = byteRange(request.headers.get('range'), size);
	const headers: Record<string, string> = {
		'content-type': fileType(params.file),
		'accept-ranges': 'bytes',
		'cache-control': 'private, max-age=1200',
		'x-content-type-options': 'nosniff'
	};
	if (range === undefined) return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${size}` } });
	const { start, end } = range ?? { start: 0, end: size - 1 };
	headers['content-length'] = String(end - start + 1);
	if (range) headers['content-range'] = `bytes ${start}-${end}/${size}`;
	const body = request.method === 'HEAD' ? null : (Readable.toWeb(file.createReadStream({ start, end })) as ReadableStream);
	return new Response(body, { status: range ? 206 : 200, headers });
};

export const GET = serve;
export const HEAD = serve;
