// What the server needs, as the owner sees it at Desk → מערכת. Pure: the probe
// (system.ts) gathers the facts; this says works, not set or fails. Never a value.

export type SystemPart = 'database' | 'keyFile' | 'signIn' | 'files' | 'push' | 'video' | 'github' | 'fileLinks' | 'ai';
export type CheckState = 'ok' | 'unset' | 'fails';
export interface Check {
	part: SystemPart;
	state: CheckState;
	/** A short code, never a message: "missing", "half", "unauthenticated". */
	code?: string;
}

type Pair = 'ready' | 'none' | 'partial';
export interface Probe {
	/** The emulators: nothing in the cloud is needed. */
	laptop: boolean;
	keyFile: 'set' | 'unset' | 'missing' | 'unreadable' | 'otherProject';
	database: { ok: boolean; code?: string };
	signIn: boolean;
	/** The laptop's file emulator makes its bucket on the first upload: there it counts as fine. */
	files: { ok: boolean; code?: string };
	push: 'both' | 'none' | 'one';
	video: Pair;
	/** What LiveKit said when asked with our keys: nothing wrong, or a code. */
	videoSays?: string | null;
	github: Pair;
	fileLinks: boolean;
	ai: boolean;
}

const pair = (part: SystemPart, v: Pair): Check =>
	v === 'ready' ? { part, state: 'ok' } : v === 'none' ? { part, state: 'unset' } : { part, state: 'fails', code: 'half' };

export function systemChecks(p: Probe): Check[] {
	const keyFile: Check = p.laptop || p.keyFile === 'set' ? { part: 'keyFile', state: 'ok' } : p.keyFile === 'unset' ? { part: 'keyFile', state: 'unset' } : { part: 'keyFile', state: 'fails', code: p.keyFile };
	return [
		p.database.ok ? { part: 'database', state: 'ok' } : { part: 'database', state: 'fails', code: p.database.code ?? 'unknown' },
		keyFile,
		{ part: 'signIn', state: p.laptop || p.signIn ? 'ok' : 'unset' },
		p.laptop || p.files.ok ? { part: 'files', state: 'ok' } : { part: 'files', state: 'fails', code: p.files.code ?? 'unknown' },
		p.push === 'both' ? { part: 'push', state: 'ok' } : p.push === 'none' ? { part: 'push', state: 'unset' } : { part: 'push', state: 'fails', code: 'half' },
		p.video === 'ready' && p.videoSays ? { part: 'video', state: 'fails', code: p.videoSays } : pair('video', p.video),
		pair('github', p.github),
		{ part: 'fileLinks', state: p.laptop || p.fileLinks ? 'ok' : 'unset' },
		{ part: 'ai', state: p.ai ? 'ok' : 'unset' }
	];
}

/** The site can serve members: its database answers. */
export const healthy = (checks: Check[]) => checks.find((c) => c.part === 'database')?.state === 'ok';
