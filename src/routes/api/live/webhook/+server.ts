// POST /api/live/webhook: LiveKit tells us who joined and left a room, signed with our secret.
// Each joining is held to the rules as they are now: a token made before the end, before a
// removal or before sharing was taken back gets nothing it may no longer have.
// Attendance is added up from these, in a transaction per person. Hall rooms are watched too.

import { text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { attend, attendancePath, liveGrant, livePath, type Grant } from '#lib/domain/live.ts';
import { award, awardNeeds } from '#lib/domain/points.ts';
import { showingUp } from '#lib/domain/recording.ts';
import { Refused, type Attendance, type Cohort, type LiveSession, type Member } from '#lib/domain/types.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { roomEntry, watchRoom } from '#lib/server/hall.ts';
import { anyLesson } from '#lib/server/lessons.ts';
import { holdToRules, livekitReady, receiveWebhook } from '#lib/server/livekit.ts';

const ROOM = /^live_([A-Za-z0-9-]{1,128})_([A-Za-z0-9-]{1,128})$/;

export const POST: RequestHandler = async ({ request }) => {
	if (!livekitReady) return text('Off.', { status: 503 });
	let event;
	try {
		event = await receiveWebhook(await request.text(), request.headers.get('authorization'));
	} catch {
		return text('Not signed.', { status: 401 });
	}
	const what = event.event === 'participant_joined' ? 'joined' : event.event === 'participant_left' ? 'left' : null;
	// A hall room: someone removed is out at once, and an under-18 room is watched.
	const hall = /^hall_([A-Za-z0-9-]{1,128})_/.exec(event.room?.name ?? '');
	if (hall && what && event.participant?.identity) {
		if (what === 'joined') {
			// The same check as at the door, again on arrival: a token is not a pass to stay.
			const uid = event.participant.identity;
			const owner = (await auth.getUser(uid).catch(() => null))?.customClaims?.owner === true;
			const at = new Date(Number(event.createdAt) * 1000).toISOString();
			const room = event.room!.name.slice(`hall_${hall[1]}_`.length);
			const allowed = await roomEntry({ uid, owner }, hall[1], room, at).then(
				() => true,
				(e) => !(e instanceof Refused)
			);
			if (!allowed) await holdToRules(event.room!.name, uid, null);
		}
		await watchRoom(event.room!.name);
		return text('ok');
	}
	const room = ROOM.exec(event.room?.name ?? '');
	const uid = event.participant?.identity;
	if (!what || !room || !uid) return text('ok');
	const [cohortId, liveId] = [room[1], room[2]];
	const at = new Date(Number(event.createdAt) * 1000).toISOString();

	const [c, m, l] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${uid}`), db.doc(livePath(cohortId, liveId)));
	const live = l.data() as LiveSession | undefined;
	if (what === 'joined') {
		const cohort = c.data() as Cohort | undefined;
		const lesson = live ? (await anyLesson(db, live.courseId, live.lessonId)) : null;
		let grant: Grant | null = null;
		try {
			// The owner's claim is not known here; an owner is always a member of the cohorts they lead.
			grant = cohort && live ? liveGrant({ cohort, member: (m.data() as Member | undefined) ?? null, live, lesson }, { uid, owner: false }, at) : null;
		} catch {
			grant = null;
		}
		await holdToRules(event.room!.name, uid, grant);
		// A listener looks in: no attendance and no points.
		if (!grant?.sources.length) return text('ok');
	} else if (!live) {
		return text('ok');
	}

	const ref = db.doc(attendancePath(cohortId, liveId, uid));
	// Coming in is attending: 5 points for showing up, the same line catching up would pay.
	const paths = what === 'joined' ? awardNeeds(cohortId, showingUp(liveId, uid)) : [];
	await db.runTransaction(async (tx) => {
		const [a, ...rest] = await tx.getAll(ref, ...paths.map((p) => db.doc(p)));
		const now = (a.data() as Attendance | undefined) ?? { userId: uid, liveSeconds: 0 };
		tx.set(ref, attend(now, what, at));
		if (!paths.length) return;
		const state = Object.fromEntries(paths.map((p, i) => [p, rest[i].exists ? rest[i].data() : null]));
		for (const [p, doc] of Object.entries(award(state, {}, cohortId, showingUp(liveId, uid), at))) if (doc) tx.set(db.doc(p), doc);
	});
	return text('ok');
};
