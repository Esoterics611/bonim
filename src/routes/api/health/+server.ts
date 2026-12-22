// For an uptime monitor: ok or not, and the release. Nothing else, for anyone.
import { json } from '@sveltejs/kit';
import { checks, release } from '#lib/server/system.ts';
import { healthy } from '#lib/server/system-checks.ts';

export async function GET() {
	const ok = healthy(await checks());
	return json({ ok, release }, { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
