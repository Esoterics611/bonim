// Send the saved GitHub deliveries in scripts/webhooks to the running app, signed as GitHub signs them.
// With `npm run dev` running, this walks crew Aleph's card BON-7 from Next to Explain with nobody
// touching the board: branch, pull request, checks, approval, merge, and an issue that becomes a card.
//
//   npm run webhook:replay                    all of them, in order
//   npm run webhook:replay -- 04 02           some, in this order (late events: nothing moves back)
//   npm run webhook:replay -- --twice         each one twice (the second changes nothing)
//   npm run webhook:replay -- --forged        a wrong signature (refused with 401)
//   npm run webhook:replay -- --fresh         new delivery ids, as if GitHub sent them again for real
//
// URL and secret: WEBHOOK_URL (http://localhost:5173/api/github), GITHUB_WEBHOOK_SECRET (the laptop's).
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAPTOP_SECRET, sign } from '#lib/server/github-hooks.ts';

const dir = join(import.meta.dirname, 'webhooks');
const url = process.env.WEBHOOK_URL ?? 'http://localhost:5173/api/github';
const secret = process.env.GITHUB_WEBHOOK_SECRET || LAPTOP_SECRET;
const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const picked = args.filter((a) => !a.startsWith('--'));
const all = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const files = picked.length ? picked.map((p) => all.find((f) => f.startsWith(p)) ?? (console.error(`No saved delivery starts with ${p}`), process.exit(1))) : all;

for (const file of files) {
	const { event, delivery, payload } = JSON.parse(readFileSync(join(dir, file), 'utf8'));
	const body = JSON.stringify(payload);
	const id = flag('--fresh') ? randomUUID() : delivery;
	for (let i = 0; i < (flag('--twice') ? 2 : 1); i++) {
		const res = await fetch(url, {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'user-agent': 'GitHub-Hookshot/replay',
				'x-github-event': event,
				'x-github-delivery': id,
				'x-hub-signature-256': flag('--forged') ? sign('not-the-secret', body) : sign(secret, body)
			},
			body
		});
		console.log(`${file.padEnd(32)} ${event.padEnd(20)} ${res.status} ${await res.text()}`);
	}
}
