// For an uptime monitor: ok or not, and the release. When not ok, the core parts that fail, by
// name and code only (no message, no setting), so the owner can see why without signing in:
// signing in may be the very thing that is broken.
import { json } from '@sveltejs/kit';
import { checks, release } from '#lib/server/system.ts';
import { healthy } from '#lib/server/system-checks.ts';

const CORE = ['database', 'keyFile', 'signIn', 'files'];

export async function GET() {
	const all = await checks();
	const ok = healthy(all);
	const failing = ok ? undefined : all.filter((c) => CORE.includes(c.part) && c.state !== 'ok').map((c) => (c.code ? `${c.part}:${c.code}` : `${c.part}:${c.state}`));
	return json({ ok, release, ...(failing ? { failing } : {}) }, { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
