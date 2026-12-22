// Access checks on the LiveKit side of the live session (rules-auditor, phase 4).
import { createHash, createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { deleteRoom } = vi.hoisted(() => ({ deleteRoom: vi.fn(async () => undefined) }));
vi.mock('$app/env/private', () => ({ LIVEKIT_URL: 'wss://lk.example', STAGE: 'staging' }));
vi.mock('./firebase.ts', () => ({ db: {} }));
vi.mock('livekit-server-sdk', async (original) => ({
	...(await original<typeof import('livekit-server-sdk')>()),
	RoomServiceClient: class {
		deleteRoom = deleteRoom;
		listRooms = async () => [{ name: 'hall_c1_ev-l1.1-0' }, { name: 'hall_c1_ev-l2.1-0' }, { name: 'hall_c1_pair-r1-0' }];
		removeParticipant = vi.fn(async () => undefined);
		updateParticipant = vi.fn(async () => undefined);
	}
}));

/** The module reads its key and secret once, when it is loaded. */
async function load(key: string, secret: string) {
	vi.resetModules();
	vi.stubEnv('LIVEKIT_API_KEY', key);
	vi.stubEnv('LIVEKIT_API_SECRET', secret);
	return import('./livekit.ts');
}
afterEach(() => vi.unstubAllEnvs());

describe('LiveKit webhooks', () => {
	it('refuses a webhook signed with an empty secret when LiveKit is not set up', async () => {
		const { receiveWebhook, livekitReady } = await load('', '');
		expect(livekitReady).toBe(false);
		const body = JSON.stringify({ event: 'participant_joined', room: { name: 'live_c1_l1' }, participant: { identity: 'u-eden' }, createdAt: '1' });
		const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
		const signed = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ iss: '', exp: Math.floor(Date.now() / 1000) + 300, sha256: createHash('sha256').update(body).digest('base64') })}`;
		const forged = `${signed}.${createHmac('sha256', Buffer.alloc(0)).update(signed).digest('base64url')}`;
		await expect(receiveWebhook(body, forged)).rejects.toThrow();
	});
});

describe('after a command', () => {
	it('closes the room when a planned session is cancelled, so no one stays in it', async () => {
		const { afterCommand } = await load('key', 'secret');
		await afterCommand({ type: 'cancelLive', cohortId: 'c1', liveId: 'l1' }, 'ronnie');
		expect(deleteRoom).toHaveBeenCalledWith('live_c1_l1');
	});

	it('empties an evening’s pair rooms when everyone is called back, and no other room', async () => {
		deleteRoom.mockClear();
		const { afterCommand } = await load('key', 'secret');
		await afterCommand({ type: 'sendToTables', cohortId: 'c1', liveId: 'l1', on: false }, 'ronnie');
		expect(deleteRoom.mock.calls).toEqual([['hall_c1_ev-l1.1-0']]);
	});
});
