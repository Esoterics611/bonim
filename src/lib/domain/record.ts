// The record (phase 10): a member's work as a page they can show, at /r/<address>. Off until the
// member turns it on. Shipped work, who read it, scores only if they want; never points.
// records/{address} claims an address for one person. Under 18 is post-MVP. Pure.

import { Refused } from './types.ts';
import type { User } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';

/** Latin letters, digits and hyphens: it goes in a link. */
export const RECORD_ADDRESS = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
const TAKEN = new Set(['admin', 'desk', 'bonim', 'record', 'records', 'new', 'me', 'api']);

export const recordPath = (address: string) => `records/${address}`;

/** records/{address}: whose address it is. Read and written only by the server. */
export interface RecordClaim {
	address: string;
	userId: string;
	at: string;
}

export type RecordCommand = { type: 'setRecord'; address: string; on: boolean; scores: boolean; was?: string };
export const RECORD_TYPES = new Set<string>(['setRecord']);

export function recordNeeds(cmd: RecordCommand, actor: Actor): string[] {
	return [`users/${actor.uid}`, recordPath(cmd.address), ...(cmd.was && cmd.was !== cmd.address ? [recordPath(cmd.was)] : [])];
}

export function applyRecord(state: Docs, actor: Actor, cmd: RecordCommand, now: string): Result {
	const user = state[`users/${actor.uid}`] as User | null;
	if (!user) throw new Refused('refused.noUser');
	if (user.ageBand !== 'adult') throw new Refused('refused.cornerAdult');
	const before = user.record?.address;
	// `was` is what the server read before: a stale form changes nothing.
	if ((cmd.was ?? undefined) !== before) throw new Refused('refused.badInput');
	const claim = state[recordPath(cmd.address)] as RecordClaim | null;
	if ((claim && claim.userId !== actor.uid) || TAKEN.has(cmd.address)) throw new Refused('refused.recordTaken');
	const docs: Record<string, object | null> = {
		[`users/${actor.uid}`]: { ...user, record: { address: cmd.address, on: cmd.on, scores: cmd.scores, at: now } },
		...(claim ? {} : { [recordPath(cmd.address)]: { address: cmd.address, userId: actor.uid, at: now } satisfies RecordClaim })
	};
	if (before && before !== cmd.address) docs[recordPath(before)] = null;
	return { docs, events: [] };
}

export function parseRecord(c: Record<string, unknown>, bad: () => never): RecordCommand | null {
	if (c.type !== 'setRecord') return null;
	const address = typeof c.address === 'string' ? c.address.trim().toLowerCase() : '';
	if (!RECORD_ADDRESS.test(address)) throw new Refused('refused.recordAddress');
	if (typeof c.on !== 'boolean' || typeof c.scores !== 'boolean') bad();
	const was = typeof c.was === 'string' && RECORD_ADDRESS.test(c.was) ? c.was : undefined;
	return { type: 'setRecord', address, on: c.on, scores: c.scores, ...(was ? { was } : {}) };
}
