// Talk in the browser. Messages are read with listeners and written straight to Firestore,
// where the rules check the author, the length, the server's time and the pace: one message
// every 3 seconds, through a pace document written in the same batch. A guide hides a
// message through the server, which keeps it as it was.

import { hall } from './firebase.ts';

export const PACE_MS = 3000;
export const EDIT_MS = 15 * 60_000;
export const MAX_BODY = 4000;

export interface Said {
	id: string;
	authorId: string;
	body: string;
	at: number;
	editedAt?: number;
	files?: { path: string; kind: 'image' | 'file'; name: string }[];
	replyTo?: string;
	hidden: boolean;
	/** Not yet confirmed by the server. */
	pending: boolean;
}

const ms = (v: unknown) => (v as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now();

/** The last messages of one channel, kept up to date. */
export class Channel {
	messages = $state<Said[]>([]);
	ready = $state(false);
	failed = $state(false);

	watch(cohortId: string, channel: string, limit = 100): () => void {
		let stop = () => {};
		let stopped = false;
		void hall()
			.then(({ db, f }) => {
				if (stopped) return;
				const q = f.query(f.collection(db, `cohorts/${cohortId}/channels/${channel}/messages`), f.orderBy('at'), f.limitToLast(limit));
				stop = f.onSnapshot(
					q,
					{ includeMetadataChanges: true },
					(snap) => {
						this.messages = snap.docs.map((d) => {
							const x = d.data({ serverTimestamps: 'estimate' });
							return {
								id: d.id,
								authorId: String(x.authorId),
								body: String(x.body ?? ''),
								at: ms(x.at),
								editedAt: x.editedAt ? ms(x.editedAt) : undefined,
								files: x.files,
								replyTo: x.replyTo,
								hidden: !!x.hiddenBy,
								pending: d.metadata.hasPendingWrites
							};
						});
						this.ready = true;
					},
					() => (this.failed = true)
				);
			})
			.catch(() => (this.failed = true));
		return () => {
			stopped = true;
			stop();
		};
	}
}

let lastSent = 0;
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');
const wait = (n: number) => new Promise((r) => setTimeout(r, n));

/** Send a message. Waits for the pace first, so a quick second message is late, not lost. */
export async function say(cohortId: string, channel: string, said: { body: string; files?: Said['files']; replyTo?: string }): Promise<'sent' | 'refused' | 'offline'> {
	const { db, f, uid } = await hall();
	for (let attempt = 0; attempt < 2; attempt++) {
		const left = lastSent + PACE_MS + 250 - Date.now();
		if (left > 0) await wait(left);
		lastSent = Date.now();
		const id = newId();
		const b = f.writeBatch(db);
		b.set(f.doc(db, `cohorts/${cohortId}/channels/${channel}/messages/${id}`), {
			id,
			authorId: uid,
			body: said.body,
			at: f.serverTimestamp(),
			...(said.files?.length ? { files: said.files } : {}),
			...(said.replyTo ? { replyTo: said.replyTo } : {})
		});
		b.set(f.doc(db, `cohorts/${cohortId}/pace/${uid}`), { at: f.serverTimestamp(), channel, message: id });
		try {
			await b.commit();
			return 'sent';
		} catch (e) {
			const code = (e as { code?: string }).code;
			if (code === 'unavailable') return 'offline';
			// Another tab may have just sent one: wait out the pace once, then give up.
			if (code !== 'permission-denied' || attempt === 1) return 'refused';
		}
	}
	return 'refused';
}

/** Change my own words, within 15 minutes. */
export async function edit(cohortId: string, channel: string, id: string, body: string): Promise<boolean> {
	const { db, f } = await hall();
	try {
		await f.updateDoc(f.doc(db, `cohorts/${cohortId}/channels/${channel}/messages/${id}`), { body, editedAt: f.serverTimestamp() });
		return true;
	} catch {
		return false;
	}
}

// ── What I have read, kept on this device ──────────────────────────
const readKey = (c: string, ch: string) => `bonim.read.${c}.${ch}`;
export const readUntil = (c: string, ch: string) => Number(localStorage.getItem(readKey(c, ch)) ?? 0);
export const markRead = (c: string, ch: string, at = Date.now()) => localStorage.setItem(readKey(c, ch), String(at));
