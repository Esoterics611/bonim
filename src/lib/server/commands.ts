// The one writer. Runs a Command in a Firestore transaction:
// read what it needs, apply the pure domain function, write only what changed.
// Takes the database as an argument so the emulator test can run it without SvelteKit.

import { forgetLessons } from './kept-lessons.ts';
import { randomBytes } from 'node:crypto';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { applyCommand, needs, type Actor, type Command, type Docs } from '#lib/domain/commands.ts';
import { changedPaths } from '#lib/domain/diff.ts';
import type { Notice } from '#lib/domain/types.ts';
import { deliver } from './push.ts';

/** A request id from the browser: letters, digits, - and _. */
export const REQUEST_ID = /^[A-Za-z0-9_-]{8,64}$/;
/** How long a request id is remembered. A TTL policy on `expireAt` (collection group `ids`) removes it after. */
const REMEMBER_MS = 7 * 24 * 60 * 60 * 1000;

export interface Ran {
	/** Documents written, by path. */
	paths: string[];
	/** True when this request id was already done: nothing was written this time. */
	repeated: boolean;
}

/** A Firestore-style id: 20 letters and digits. */
export function newId(): string {
	const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	return [...randomBytes(20)].map((b) => abc[b % abc.length]).join('');
}

export async function runCommand(
	db: Firestore,
	actor: Actor,
	requestId: string,
	cmd: Command,
	clock: { now: () => string; newId: () => string } = { now: () => new Date().toISOString(), newId }
): Promise<Ran> {
	if (!REQUEST_ID.test(requestId)) throw new Error('Bad request id');
	if (!/^[A-Za-z0-9-]{1,128}$/.test(actor.uid)) throw new Error('Bad uid');
	// Each person's ids live under their own document, so two people's ids never meet.
	const requestRef = db.doc(`requests/${actor.uid}/ids/${requestId}`);

	let notices: [string, Notice][] = [];
	const ran = await db.runTransaction(async (tx) => {
		notices = [];
		// All reads first: Firestore transactions read before they write.
		const seen = await tx.get(requestRef);
		if (seen.exists) return { paths: (seen.get('paths') as string[]) ?? [], repeated: true };

		const read = needs(cmd, actor);
		const snaps = read.length ? await tx.getAll(...read.map((p) => db.doc(p))) : [];
		const state: Docs = {};
		snaps.forEach((snap, i) => (state[read[i]] = snap.exists ? snap.data() : null));

		// A second look, when what was read names more to read (a workshop's lessons, a card in hand).
		const more = needs(cmd, actor, state).filter((p) => !(p in state));
		if (more.length) (await tx.getAll(...more.map((p) => db.doc(p)))).forEach((snap, i) => (state[more[i]] = snap.exists ? snap.data() : null));

		const now = clock.now();
		const result = applyCommand(state, actor, cmd, now, clock.newId);

		const paths = changedPaths(state, result.docs);
		notices = paths.filter((p) => /^(users|cohorts)\/[^/]+\/notices\//.test(p)).map((p) => [p, result.docs[p] as Notice]);
		for (const path of paths) {
			const doc = result.docs[path];
			const ref = db.doc(path);
			if (doc === null) tx.delete(ref);
			// A document the command did not read must be new: create() fails rather than overwrite.
			else if (!(path in state)) tx.create(ref, doc);
			else tx.set(ref, doc);
		}
		for (const { cohortId, event } of result.events) {
			tx.create(db.doc(`cohorts/${cohortId}/events/${event.id}`), event);
		}
		tx.create(requestRef, {
			uid: actor.uid,
			type: cmd.type,
			at: now,
			paths,
			expireAt: Timestamp.fromMillis(Date.parse(now) + REMEMBER_MS)
		});
		return { paths, repeated: false };
	});
	forgetLessons(db, ran.paths);
	// To the phones, after the command is safe. Never awaited by the person who sent it.
	if (notices.length) void deliver(db, notices);
	return ran;
}
