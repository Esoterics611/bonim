// LiveKit, from the server: room tokens, permissions that change during a session,
// removal, and the signed webhooks that give attendance.
// The laptop stage uses `livekit-server --dev` (key devkey, secret secret); staging and
// production use LiveKit Cloud. Moving between them changes only these settings.

import { AccessToken, DataPacket_Kind, RoomServiceClient, TrackSource, WebhookReceiver } from 'livekit-server-sdk';
import { LIVEKIT_URL, STAGE } from '$app/env/private';
import type { Command } from '#lib/domain/commands.ts';
import { db } from './firebase.ts';
import { LIVE_LIMITS, roomName, type Grant, type Source } from '#lib/domain/live.ts';

const laptop = STAGE === 'laptop';
export const livekitUrl = LIVEKIT_URL || (laptop && !process.env.NO_LIVEKIT ? 'ws://127.0.0.1:7880' : '');
const key = process.env.LIVEKIT_API_KEY || (laptop ? 'devkey' : '');
const secret = process.env.LIVEKIT_API_SECRET || (laptop ? 'secret' : '');
export const livekitReady = Boolean(livekitUrl && key && secret);

const rooms = () => new RoomServiceClient(livekitUrl.replace(/^ws/, 'http'), key, secret);
const SOURCES: Record<Source, TrackSource> = {
	camera: TrackSource.CAMERA,
	microphone: TrackSource.MICROPHONE,
	screen_share: TrackSource.SCREEN_SHARE,
	screen_share_audio: TrackSource.SCREEN_SHARE_AUDIO
};

/** A 10-minute token for what `grant` allows. LiveKit renews it for people already connected. */
export async function roomToken(grant: Grant, name: string): Promise<string> {
	const t = new AccessToken(key, secret, { identity: grant.identity, name, ttl: `${LIVE_LIMITS.tokenMinutes}m` });
	t.addGrant({
		room: grant.room,
		roomJoin: true,
		canSubscribe: true,
		// An empty list of sources would mean all of them: a listener is told so outright.
		canPublish: grant.sources.length > 0,
		canPublishData: grant.sources.length > 0,
		canPublishSources: grant.sources.map((s) => SOURCES[s]),
		roomAdmin: grant.admin
	});
	return t.toJwt();
}

/** A hall room token: a voice (none at the quiet table), the follow messages, and nothing else to publish. */
export async function hallRoomToken(room: string, identity: string, name: string, mic: boolean): Promise<string> {
	const t = new AccessToken(key, secret, { identity, name, ttl: `${LIVE_LIMITS.tokenMinutes}m` });
	t.addGrant({ room, roomJoin: true, canSubscribe: true, canPublish: mic, canPublishData: true, canPublishSources: mic ? [TrackSource.MICROPHONE] : [] });
	return t.toJwt();
}

/** Whether LiveKit answers and accepts our key and secret. Null: it does. Otherwise a short code, never the message. */
export async function livekitSays(): Promise<string | null> {
	try {
		await rooms().listRooms();
		return null;
	} catch (e) {
		const x = e as { status?: number; code?: string };
		return x.status === 401 || x.status === 403 || x.code === 'unauthenticated' ? 'refused' : 'noAnswer';
	}
}

/** Who is in a room now, by identity. Nobody, if the room is not open. */
export async function inRoom(room: string): Promise<string[]> {
	if (!livekitReady) return [];
	return (await rooms().listParticipants(room).catch(() => [])).map((p) => p.identity);
}

/** A notice to everyone in the room, from the server. */
export async function tellRoom(room: string, data: object): Promise<void> {
	if (!livekitReady) return;
	await rooms().sendData(room, new TextEncoder().encode(JSON.stringify(data)), DataPacket_Kind.RELIABLE, { topic: 'hall' }).catch(() => undefined);
}

export async function closeRoom(room: string): Promise<void> {
	if (!livekitReady) return;
	await rooms().deleteRoom(room).catch(() => undefined);
}

/** The pairs' rooms of an evening that are open now. */
const pairRooms = async (cohortId: string, liveId: string) => ((await rooms().listRooms().catch(() => [])) ?? []).map((r) => r.name).filter((n) => n.startsWith(`hall_${cohortId}_ev-${liveId}.`));

/** What changes in LiveKit after a command: sharing allowed or taken back, the end, a removal. */
export async function afterCommand(cmd: Command, by: string): Promise<void> {
	if (!livekitReady) return;
	const quiet = <T,>(p: Promise<T>) => p.catch(() => undefined); // not in the room: nothing to change
	switch (cmd.type) {
		case 'allowShare': {
			const sources = cmd.allowed ? ['camera', 'microphone', 'screen_share', 'screen_share_audio'] : ['camera', 'microphone'];
			await quiet(rooms().updateParticipant(roomName(cmd.cohortId, cmd.liveId), cmd.userId, { permission: { canPublish: true, canSubscribe: true, canPublishData: true, canPublishSources: (sources as Source[]).map((s) => SOURCES[s]) } }));
			return;
		}
		case 'sendToTables':
			// Called back, or out again in other pairs: nobody stays behind in the last round's rooms.
			for (const r of await pairRooms(cmd.cohortId, cmd.liveId)) await closeRoom(r);
			return;
		case 'endLive':
		case 'cancelLive':
			for (const r of await pairRooms(cmd.cohortId, cmd.liveId)) await closeRoom(r);
			await quiet(rooms().deleteRoom(roomName(cmd.cohortId, cmd.liveId)));
			return;
		case 'openEvening': {
			// Closed again: whoever only listened is out of the sound at once.
			if (cmd.on) return;
			const room = roomName(cmd.cohortId, cmd.liveId);
			const workshopId = (await db.doc(`cohorts/${cmd.cohortId}/live/${cmd.liveId}`).get()).get('workshopId') as string;
			const seated = ((await db.doc(`cohorts/${cmd.cohortId}/workshops/${workshopId}`).get()).get('memberIds') as string[] | undefined) ?? [];
			const revokeTokenTs = BigInt(Math.floor(Date.now() / 1000));
			for (const uid of (await inRoom(room)).filter((u) => !seated.includes(u))) {
				const m = await db.doc(`cohorts/${cmd.cohortId}/members/${uid}`).get();
				if (m.get('role') === 'member') await quiet(rooms().removeParticipant(room, uid, { revokeTokenTs }));
			}
			return;
		}
		case 'leaveSeat':
		case 'seatMember': {
			// Out of the workshop's evenings and its table, not only out of its pages.
			if (cmd.type === 'seatMember' && cmd.seated) return;
			const uid = cmd.type === 'seatMember' ? cmd.userId : by;
			const revokeTokenTs = BigInt(Math.floor(Date.now() / 1000));
			const open = await db.collection(`cohorts/${cmd.cohortId}/live`).where('workshopId', '==', cmd.workshopId).get();
			for (const d of open.docs) for (const r of [roomName(cmd.cohortId, d.id), ...(await pairRooms(cmd.cohortId, d.id))]) await quiet(rooms().removeParticipant(r, uid, { revokeTokenTs }));
			await quiet(rooms().removeParticipant(`hall_${cmd.cohortId}_crew-w-${cmd.workshopId}`, uid, { revokeTokenTs }));
			return;
		}
		case 'removeMember': {
			// On LiveKit Cloud this also cancels every token they hold.
			const revokeTokenTs = BigInt(Math.floor(Date.now() / 1000));
			const open = await db.collection(`cohorts/${cmd.cohortId}/live`).where('state', '!=', 'ended').get();
			for (const id of open.docs.map((d) => d.id)) await quiet(rooms().removeParticipant(roomName(cmd.cohortId, id), cmd.userId, { revokeTokenTs }));
			// And out of every table and room in the hall.
			const hall = (await quiet(rooms().listRooms())) ?? [];
			for (const r of hall.filter((r) => r.name.startsWith(`hall_${cmd.cohortId}_`))) await quiet(rooms().removeParticipant(r.name, cmd.userId, { revokeTokenTs }));
			return;
		}
	}
}

/** A webhook from LiveKit, checked against our secret. Throws if it is not signed by it, or if there is no secret. */
export async function receiveWebhook(body: string, auth: string | null) {
	if (!livekitReady) throw new Error('LiveKit is not set up on this stage.');
	return new WebhookReceiver(key, secret).receive(body, auth ?? undefined);
}

/**
 * Someone just joined with a token made earlier. Hold them to the rules as they are now:
 * out (and their tokens cancelled) if they may no longer be there, otherwise only what they may publish now.
 */
export async function holdToRules(room: string, identity: string, grant: Grant | null): Promise<void> {
	if (!livekitReady) return;
	const quiet = (p: Promise<unknown>) => p.catch(() => undefined);
	if (!grant) {
		await quiet(rooms().removeParticipant(room, identity, { revokeTokenTs: BigInt(Math.floor(Date.now() / 1000)) }));
		return;
	}
	await quiet(rooms().updateParticipant(room, identity, { permission: { canPublish: grant.sources.length > 0, canSubscribe: true, canPublishData: grant.sources.length > 0, canPublishSources: grant.sources.map((s) => SOURCES[s]) } }));
}
