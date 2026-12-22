// Send a Command from a page to POST /api/command. Questions and answers written with
// no connection wait in this browser and go when it is back: the request id makes a
// second sending harmless.

import { working } from './press.ts';
import type { Command } from '#lib/domain/commands.ts';

export type Sent = { ok: true } | { ok: false; queued: true } | { ok: false; queued?: false; message: string };
export interface Waiting {
	requestId: string;
	command: Command;
}

const KEY = 'bonim.outbox';

export function newRequestId(): string {
	const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	return [...crypto.getRandomValues(new Uint8Array(20))].map((b) => abc[b % abc.length]).join('');
}

export function waiting(): Waiting[] {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Waiting[];
	} catch {
		return [];
	}
}

function keep(items: Waiting[]) {
	localStorage.setItem(KEY, JSON.stringify(items));
}

async function post(item: Waiting): Promise<Response> {
	return fetch('/api/command', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(item)
	});
}

/** Send now. With `queue`, a missing connection keeps it for later instead of failing. */
export const send = (command: Command, offlineMessage: string, queue = false): Promise<Sent> => working(sendNow(command, offlineMessage, queue));

async function sendNow(command: Command, offlineMessage: string, queue: boolean): Promise<Sent> {
	const item = { requestId: newRequestId(), command };
	let res: Response;
	try {
		if (queue && !navigator.onLine) throw new Error('offline');
		res = await post(item);
	} catch {
		if (!queue) return { ok: false, message: offlineMessage };
		keep([...waiting(), item]);
		return { ok: false, queued: true };
	}
	if (res.ok) return { ok: true };
	const body = (await res.json().catch(() => null)) as { message?: string } | null;
	return { ok: false, message: body?.message ?? res.statusText };
}

/** Send what is waiting, in order. Stops at the first missing connection. Returns refusals. */
export async function flush(): Promise<string[]> {
	const refused: string[] = [];
	let items = waiting();
	while (items.length) {
		let res: Response;
		try {
			res = await post(items[0]);
		} catch {
			break;
		}
		if (!res.ok && res.status >= 500) break;
		if (!res.ok) refused.push(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? res.statusText);
		items = items.slice(1);
		keep(items);
	}
	return refused;
}
