// POST /api/live/webhook: LiveKit tells us who joined and left a room, signed with our secret.
// Attendance is added up from these, in a transaction per person.

import { text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { attend, attendancePath } from '#lib/domain/live.ts';
import type { Attendance } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { receiveWebhook } from '#lib/server/livekit.ts';

const ROOM = /^live_([A-Za-z0-9-]{1,128})_([A-Za-z0-9-]{1,128})$/;

export const POST: RequestHandler = async ({ request }) => {
	let event;
	try {
		event = await receiveWebhook(await request.text(), request.headers.get('authorization'));
	} catch {
		return text('Not signed.', { status: 401 });
	}
	const what = event.event === 'participant_joined' ? 'joined' : event.event === 'participant_left' ? 'left' : null;
	const room = ROOM.exec(event.room?.name ?? '');
	const uid = event.participant?.identity;
	if (!what || !room || !uid) return text('ok');
	const at = new Date(Number(event.createdAt) * 1000).toISOString();
	const ref = db.doc(attendancePath(room[1], room[2], uid));
	await db.runTransaction(async (tx) => {
		const now = ((await tx.get(ref)).data() as Attendance | undefined) ?? { userId: uid, liveSeconds: 0 };
		tx.set(ref, attend(now, what, at));
	});
	return text('ok');
};
