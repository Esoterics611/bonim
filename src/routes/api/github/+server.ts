// POST /api/github: GitHub's webhooks for the crews' repositories (the GitHub App, or a webhook
// on the organization). Refused unless signed with GITHUB_WEBHOOK_SECRET. See github-hooks.ts.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { STAGE } from '$app/env/private';
import { db } from '#lib/server/firebase.ts';
import { LAPTOP_SECRET, runDelivery, signatureOk } from '#lib/server/github-hooks.ts';

const secret = process.env.GITHUB_WEBHOOK_SECRET || (STAGE === 'laptop' ? LAPTOP_SECRET : '');
const MAX_BYTES = 2_000_000;

export const POST: RequestHandler = async ({ request }) => {
	if (!secret) return json({ ok: false, error: 'not set up' }, { status: 503 });
	const body = await request.text();
	if (body.length > MAX_BYTES) return json({ ok: false }, { status: 413 });
	if (!signatureOk(secret, body, request.headers.get('x-hub-signature-256'))) return json({ ok: false, error: 'bad signature' }, { status: 401 });
	const event = request.headers.get('x-github-event') ?? '';
	const delivery = request.headers.get('x-github-delivery') ?? '';
	if (event === 'ping') return json({ ok: true, ping: true });
	let payload: Record<string, unknown>;
	try {
		payload = JSON.parse(body);
	} catch {
		return json({ ok: false }, { status: 400 });
	}
	try {
		const ran = await runDelivery(db, delivery, event, payload);
		return json({ ok: true, ran });
	} catch (e) {
		// A refusal (a card that may not move) is an answer, not a failure: GitHub should not retry it.
		if ((e as Error).name === 'Refused') return json({ ok: true, refused: (e as Error).message });
		throw e;
	}
};
