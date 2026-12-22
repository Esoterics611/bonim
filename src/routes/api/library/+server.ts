// The words of one reference from the open library, for a member adding a source to their piece.
// Signed-in people only; the server asks the library, never the browser.
import { error, json } from '@sveltejs/kit';
import { lookUp } from '#lib/server/library.ts';

export async function GET({ url, locals }) {
	if (!locals.actor) error(401, 'Sign in first');
	const ref = (url.searchParams.get('ref') ?? '').slice(0, 160);
	const found = await lookUp(ref);
	if (typeof found === 'string') return json({ failure: found }, { status: found === 'unreachable' ? 502 : 404 });
	return json(found, { headers: { 'cache-control': 'private, max-age=3600' } });
}
