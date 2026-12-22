// Access checks on the live session's routes (rules-auditor, phase 4).
// Firebase and LiveKit are stand-ins: these tests are about what the routes allow.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Actor } from '#lib/domain/commands.ts';
import { livePath } from '#lib/domain/live.ts';
import { lessonDocPaths } from '#lib/domain/page.ts';

/** The Hebrew page, the only one most lessons have. */
const pagePath = (course: string, lesson: string) => lessonDocPaths(course, lesson)[0];

const docs: Record<string, unknown> = {};
const fake = vi.hoisted(() => ({
	afterCommand: vi.fn(async () => undefined),
	revokeRefreshTokens: vi.fn(async () => undefined),
	runCommand: vi.fn(),
	runTransaction: vi.fn(async () => undefined),
	receiveWebhook: vi.fn(),
	holdToRules: vi.fn(async () => undefined)
}));
vi.mock('#lib/server/firebase.ts', () => {
	const snap = (path: string) => ({ exists: path in docs, data: () => docs[path] });
	const doc = (path: string) => ({ path, get: async () => snap(path) });
	return {
		auth: { revokeRefreshTokens: fake.revokeRefreshTokens },
		db: { doc, getAll: async (...refs: { path: string }[]) => refs.map((r) => snap(r.path)), runTransaction: fake.runTransaction }
	};
});
vi.mock('#lib/server/livekit.ts', () => ({
	afterCommand: fake.afterCommand,
	livekitReady: true,
	livekitUrl: 'wss://lk.example',
	roomToken: async () => 'room-token',
	receiveWebhook: fake.receiveWebhook,
	holdToRules: fake.holdToRules
}));
vi.mock('#lib/server/commands.ts', async (original) => ({ ...(await original<object>()), runCommand: fake.runCommand }));

const eden: Actor = { uid: 'u-eden', owner: false };
const post = (body: unknown, actor: Actor | null = eden) =>
	({
		request: new Request('http://localhost/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
		locals: { actor, locale: 'en', user: actor && { name: 'Eden' } }
	}) as never;

const today = new Date().toISOString().slice(0, 10);
beforeEach(() => {
	vi.clearAllMocks();
	for (const k of Object.keys(docs)) delete docs[k];
	Object.assign(docs, {
		'cohorts/c1': { id: 'c1', name: 'Cohort 1', courseIds: ['tz'], startsOn: today, timeZone: 'Asia/Jerusalem', opened: [], ages: 'adult', crews: [] },
		'cohorts/c1/members/u-eden': { userId: 'u-eden', name: 'Eden', role: 'member', active: true }
	});
});

describe('POST /api/command, a repeated request id', () => {
	// Eden once ran any command with this id. The id is hers, so the runner answers "repeated"
	// without looking at the new command, and the route used to act on it anyway.
	beforeEach(() => fake.runCommand.mockResolvedValue({ paths: [], repeated: true }));

	it('does not let a member allow herself to share a screen', async () => {
		const { POST } = await import('../command/+server.ts');
		await POST(post({ requestId: 'once-used-1', command: { type: 'allowShare', cohortId: 'c1', liveId: 'l1', userId: 'u-eden', allowed: true } }));
		expect(fake.afterCommand).not.toHaveBeenCalled();
	});

	it('does not let a member end a room or sign someone else out', async () => {
		const { POST } = await import('../command/+server.ts');
		await POST(post({ requestId: 'once-used-1', command: { type: 'endLive', cohortId: 'c2', liveId: 'l9' } }));
		await POST(post({ requestId: 'once-used-1', command: { type: 'removeMember', cohortId: 'c1', userId: 'u-guide' } }));
		expect(fake.afterCommand).not.toHaveBeenCalled();
		expect(fake.revokeRefreshTokens).not.toHaveBeenCalled();
	});
});

describe('POST /api/live/token', () => {
	it('gives a token for a lesson written in Hebrew only', async () => {
		docs[pagePath('tz', 'gates')] = { id: 'gates', week: 1, blocks: [] };
		docs[livePath('c1', 'l1')] = { id: 'l1', courseId: 'tz', lessonId: 'gates', state: 'live', startsAt: new Date().toISOString(), startedAt: new Date().toISOString(), marks: [], hands: [], sharers: [] };
		const { POST } = await import('./token/+server.ts');
		const r: Response = await POST(post({ cohortId: 'c1', liveId: 'l1' }));
		expect(await r.json()).toMatchObject({ ok: true, token: 'room-token' });
	});

	it('gives no token for a session on a lesson that is still closed to the member', async () => {
		docs[pagePath('tz', 'later')] = { id: 'later', week: 9, blocks: [] };
		docs[livePath('c1', 'l1')] = { id: 'l1', courseId: 'tz', lessonId: 'later', state: 'live', startsAt: new Date().toISOString(), startedAt: new Date().toISOString(), marks: [], hands: [], sharers: [] };
		const { POST } = await import('./token/+server.ts');
		const res = await POST(post({ cohortId: 'c1', liveId: 'l1' }));
		expect(res.status).toBe(403);
	});
});

describe('POST /api/live/webhook', () => {
	it('adds no attendance for a room whose session has ended (a token from before)', async () => {
		docs[livePath('c1', 'l1')] = { id: 'l1', courseId: 'tz', lessonId: 'gates', state: 'ended', marks: [], hands: [], sharers: [] };
		fake.receiveWebhook.mockResolvedValue({ event: 'participant_joined', room: { name: 'live_c1_l1' }, participant: { identity: 'u-eden' }, createdAt: BigInt(Math.floor(Date.now() / 1000)) });
		const { POST } = await import('./webhook/+server.ts');
		await POST({ request: new Request('http://localhost/api/live/webhook', { method: 'POST', body: '{}' }) } as never);
		expect(fake.runTransaction).not.toHaveBeenCalled();
		// And the token from before is cancelled.
		expect(fake.holdToRules).toHaveBeenCalledWith('live_c1_l1', 'u-eden', null);
	});
});
