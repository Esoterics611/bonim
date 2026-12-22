// Presence that tells the truth (ARCHITECTURE.md, Presence). An open page beats every
// 30 seconds with the server's time; closing it says "gone" at once when it can. Readers
// treat a minute without a beat as gone. Firestore loads after the page text, on first use.

import { hall } from './firebase.ts';

export const BEAT_MS = 30_000;
export const GONE_AFTER_MS = 60_000;

export interface Here {
	uid: string;
	/** The page they have open: a path, with #b-<paragraph> on a lesson. */
	where: string;
	/** The paragraph's number on that page, from 1. */
	para?: number;
	/** The table or pair room they sit at. */
	table?: string;
	/** What they want, in one line. */
	say?: string;
	/** When the server last heard from them, in ms. */
	at: number;
}

/** My own beat: one per tab, for the cohort of the page I am on. */
class Beat {
	#cohort = $state('');
	/** The cohort I am present in now. */
	get cohort() {
		return this.#cohort;
	}
	/** What I want, in one line, while I am in. */
	line = $state('');
	#where = '';
	#para = 0;
	#table = '';
	#timer: ReturnType<typeof setInterval> | null = null;
	#listening = false;

	#soon: ReturnType<typeof setTimeout> | null = null;

	/** I am on this page now. A new paragraph is told within a few seconds, not at every scroll. */
	at(cohortId: string, where: string, para = 0) {
		const moved = cohortId !== this.#cohort;
		if (moved && this.#cohort) this.#gone();
		this.#cohort = cohortId;
		if (!moved && where === this.#where && para === this.#para) return;
		const samePage = !moved && where.split('#')[0] === this.#where.split('#')[0];
		this.#where = where;
		this.#para = para;
		if (!samePage || !this.#timer) return this.#start();
		this.#soon ??= setTimeout(() => {
			this.#soon = null;
			void this.#send();
		}, 3000);
	}

	/** I moved to another page of the site: told only once I am present in a cohort. */
	go(where: string) {
		if (this.#cohort && where.split('#')[0] !== this.#where.split('#')[0]) this.at(this.#cohort, where);
	}

	say(line: string) {
		this.line = line.trim().slice(0, 120);
		if (this.#cohort) void this.#send();
	}

	/** I sat down at a table or a pair room, or got up (''). */
	sit(table: string) {
		if (table === this.#table) return;
		this.#table = table;
		if (this.#cohort) void this.#send();
	}

	#start() {
		if (!this.#listening) {
			this.#listening = true;
			addEventListener('pagehide', () => this.#gone());
			document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.#cohort && void this.#send());
		}
		void this.#send();
		if (this.#timer) clearInterval(this.#timer);
		this.#timer = setInterval(() => void this.#send(), BEAT_MS);
	}

	async #send() {
		const cohort = this.#cohort;
		try {
			const { db, f, uid } = await hall();
			await f.setDoc(f.doc(db, `cohorts/${cohort}/presence/${uid}`), {
				at: f.serverTimestamp(),
				where: this.#where.slice(0, 200),
				...(this.#para ? { para: this.#para } : {}),
				...(this.#table ? { table: this.#table } : {}),
				...(this.line ? { say: this.line } : {})
			});
		} catch {
			// No connection: the beat stops and others see me gone, which is true.
		}
	}

	/** Gone now: the server deletes my presence even as the page closes. */
	#gone() {
		if (!this.#cohort) return;
		navigator.sendBeacon(`/api/hall/gone?cohort=${encodeURIComponent(this.#cohort)}`);
		if (this.#timer) clearInterval(this.#timer);
		this.#timer = null;
		this.#cohort = '';
		this.#where = '';
		this.#para = 0;
	}
}

export const beat = new Beat();

/** Everyone in the cohort with a page open, updated as they come and go. */
export class Presence {
	people = $state<Record<string, Here>>({});
	#now = $state(Date.now());

	/** Alive: heard from within the last minute. */
	get here(): Here[] {
		return Object.values(this.people).filter((p) => this.#now - p.at < GONE_AFTER_MS);
	}
	of = (uid: string): Here | null => {
		const p = this.people[uid];
		return p && this.#now - p.at < GONE_AFTER_MS ? p : null;
	};

	/** Start listening; returns the stop. */
	watch(cohortId: string): () => void {
		let stop = () => {};
		let stopped = false;
		const tick = setInterval(() => (this.#now = Date.now()), 10_000);
		void hall()
			.then(({ db, f }) => {
				if (stopped) return;
				stop = f.onSnapshot(
					f.collection(db, `cohorts/${cohortId}/presence`),
					(snap) => {
						const next: Record<string, Here> = {};
						for (const d of snap.docs) {
							const x = d.data({ serverTimestamps: 'estimate' });
							next[d.id] = { uid: d.id, where: String(x.where ?? ''), para: x.para, table: x.table, say: x.say, at: x.at?.toMillis?.() ?? 0 };
						}
						this.#now = Date.now();
						this.people = next;
					},
					() => {}
				);
			})
			.catch(() => {});
		return () => {
			stopped = true;
			clearInterval(tick);
			stop();
		};
	}
}
