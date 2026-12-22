// The facts behind Desk → מערכת and /api/health: which settings are there, whether the
// database and the file store answer. Names and error codes only, never values or messages.

import { existsSync, readFileSync } from 'node:fs';
import { version } from '$app/env';
import { FIREBASE_API_KEY, FIREBASE_APP_ID, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID } from '$app/env/private';
import { aiReady } from './ai.ts';
import { bucket, db } from './firebase.ts';
import { livekitReady, livekitSays } from './livekit.ts';
import { systemChecks, type Check, type Probe } from './system-checks.ts';

export const release = (process.env.RENDER_GIT_COMMIT ?? '').slice(0, 7) || version;

const GRPC: Record<number, string> = { 4: 'timeout', 5: 'notFound', 7: 'permissionDenied', 14: 'unavailable', 16: 'unauthenticated' };

/** A code fit to show: gRPC names, Node codes, or a few known causes. Never the message itself. */
function codeOf(e: unknown): string {
	const err = e as { code?: unknown; message?: unknown };
	if (typeof err?.code === 'number') return GRPC[err.code] ?? `grpc${err.code}`;
	if (typeof err?.code === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(err.code)) return err.code;
	const m = String(err?.message ?? '');
	if (/default credentials/i.test(m)) return 'noCredentials';
	if (/invalid_grant|invalid jwt|private key/i.test(m)) return 'badKey';
	return 'unknown';
}

const within = <T>(p: Promise<T>, ms = 6000) =>
	Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);

function keyFile(): Probe['keyFile'] {
	const path = process.env.GOOGLE_APPLICATION_CREDENTIALS;
	if (!path) return 'unset';
	if (!existsSync(path)) return 'missing';
	try {
		const key = JSON.parse(readFileSync(path, 'utf8')) as { project_id?: string };
		return key.project_id && key.project_id !== FIREBASE_PROJECT_ID ? 'otherProject' : 'set';
	} catch {
		return 'unreadable';
	}
}

const some = (...names: string[]) => names.filter((n) => process.env[n]).length;
const pair = (names: string[]): Probe['github'] => (some(...names) === names.length ? 'ready' : some(...names) ? 'partial' : 'none');

async function probe(): Promise<Probe> {
	const laptop = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
	const [database, files, voice] = await Promise.all([
		within(db.collection('cohorts').limit(1).get()).then(() => ({ ok: true }), (e) => ({ ok: false, code: codeOf(e) })),
		within(bucket().exists()).then(([yes]) => (yes ? { ok: true } : { ok: false, code: 'noBucket' }), (e) => ({ ok: false, code: codeOf(e) })),
		livekitReady ? within(livekitSays()).catch(() => 'noAnswer') : null
	]);
	const vapid = some('VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY');
	return {
		laptop,
		keyFile: keyFile(),
		database,
		files,
		signIn: Boolean(FIREBASE_API_KEY && FIREBASE_APP_ID && FIREBASE_AUTH_DOMAIN),
		push: vapid === 2 ? 'both' : vapid ? 'one' : 'none',
		videoSays: voice,
		video: livekitReady ? 'ready' : some('LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET') ? 'partial' : 'none',
		github: pair(['GITHUB_APP_ID', 'GITHUB_APP_PRIVATE_KEY', 'GITHUB_WEBHOOK_SECRET']),
		fileLinks: Boolean(process.env.FILE_LINK_SECRET),
		ai: aiReady()
	};
}

// Asked at most twice a minute, whoever asks: /api/health is open to anyone.
let last: { at: number; checks: Promise<Check[]> } | null = null;
export function checks(): Promise<Check[]> {
	if (!last || Date.now() - last.at > 30_000) last = { at: Date.now(), checks: probe().then(systemChecks) };
	return last.checks;
}
