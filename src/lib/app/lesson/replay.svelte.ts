// The replay of a live session on the lesson page (atlas/LIVE_SESSION.md, "Replay").
// Sound only is one file for the whole session: it plays with the screen locked and can be kept
// on the phone. The picture is one file per piece, played one after another on the same clock.
// Links to the files last 20 minutes; new ones are asked for before they run out.

import { send } from '#lib/app/send.ts';
import { blockAt, playTimes } from '#lib/domain/recording.ts';
import type { ReplayView } from './types.ts';

type Links = { expires: number; sound: string | null; pictures: ({ hd: string; sd: string } | null)[] };

export const SPEEDS = [1, 1.25, 1.5, 2] as const;
const PICTURE = 'bonim.replayPicture';
const PLACE = (liveId: string) => `bonim.replay.${liveId}`;
/** Kept sounds live here; the service worker keeps this cache too. */
export const SOUNDS = 'sounds';

/** mm:ss, or h:mm:ss past an hour. Numbers are never mirrored. */
export function clock(seconds: number): string {
	const s = Math.max(0, Math.floor(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const two = (n: number) => String(n).padStart(2, '0');
	return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

export class ReplayPlayer {
	playing = $state(false);
	/** Seconds into the replay. */
	pos = $state(0);
	speed = $state<(typeof SPEEDS)[number]>(1);
	picture = $state(false);
	/** The paragraph a tap started from, while the replay is still in it. */
	from = $state<string | null>(null);
	/** Saved on this device: null when not, a number while saving. */
	kept = $state<'no' | 'yes' | number>('no');
	problem = $state('');
	caughtUp = $state(false);
	heard = $state(false);

	readonly times: Map<string, number[]>;
	readonly total: number;
	readonly hasPicture: boolean;
	audio: HTMLAudioElement | null = null;
	video: HTMLVideoElement | null = null;
	#links: Links | null = null;
	#keptUrl: string | null = null;
	#piece = -1;
	/** Where the tapped paragraph starts: `from` holds while the sound is there or after. */
	#fromAt = 0;
	#saved = 0;
	#sent = new Set<string>();
	#renewing = false;

	constructor(
		readonly view: ReplayView,
		readonly cohortId: string,
		readonly meta: { title: string; artist: string },
		readonly words: { notLoading: string; offline: string }
	) {
		const rec = view.live.recording;
		this.times = playTimes(view.live.marks, rec.pieces);
		this.total = rec.seconds;
		this.hasPicture = rec.pieces.some((p) => p.video);
		this.caughtUp = !!view.me?.caughtUpAt;
		this.heard = !!view.me?.heardAt;
		if (typeof localStorage !== 'undefined') {
			this.pos = Math.min(Number(localStorage.getItem(PLACE(view.live.id))) || 0, this.total);
			this.picture = this.hasPicture && localStorage.getItem(PICTURE) === 'yes';
		}
	}

	get ready() {
		return this.view.live.recording.state === 'ready' && this.total > 0;
	}
	get soundKey() {
		return `/recordings/${this.cohortId}/${this.view.live.id}/${this.view.live.recording.sound}`;
	}
	/** The paragraph live at this place in the replay: the page follows it. */
	get block(): string | null {
		// A seek can land a moment before the place asked for: a tapped paragraph stays the one playing.
		const at = this.from !== null && this.pos < this.#fromAt ? this.#fromAt : this.pos;
		return blockAt(this.view.live.marks, this.view.live.recording.pieces, at);
	}

	/** Bind the two players once they are on the page. */
	bind(audio: HTMLAudioElement, video: HTMLVideoElement) {
		this.audio = audio;
		this.video = video;
		for (const el of [audio, video]) {
			el.addEventListener('timeupdate', () => this.#tick(el));
			el.addEventListener('play', () => (this.playing = true, this.#session()));
			el.addEventListener('pause', () => ((this.playing = false), this.#remember(true)));
			el.addEventListener('ended', () => this.#ended(el));
			el.addEventListener('error', () => this.playing && void this.#recover());
		}
		void this.#checkKept();
		// Links in hand before the first tap, so the tap itself starts the sound.
		if (this.ready && navigator.onLine) void this.#fresh();
		this.#actions();
	}

	async toggle() {
		if (this.playing) this.#el()?.pause();
		else await this.play(this.pos);
	}

	/**
	 * Play from a place in the replay. `from`: the paragraph a tap started on.
	 * With the links in hand, the file is set and played in the same moment as the tap:
	 * a phone lets sound start only from a tap.
	 */
	async play(at: number, from: string | null = null) {
		if (!this.ready) return;
		this.pos = Math.max(0, Math.min(at, this.total - 0.25));
		this.#fromAt = Math.max(0, at);
		this.from = from;
		this.problem = '';
		let target = this.#target();
		if (!target) {
			if (!(await this.#fresh())) return;
			target = this.#target();
			if (!target) return;
		}
		this.#start(target);
	}

	seek(at: number) {
		const was = this.playing;
		this.from = null;
		if (was) void this.play(at);
		else {
			this.pos = Math.max(0, Math.min(at, this.total));
			this.#remember(true);
		}
	}

	nextSpeed() {
		this.speed = SPEEDS[(SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length];
		const el = this.#el();
		if (el) el.playbackRate = this.speed;
	}

	async setPicture(on: boolean) {
		if (on === this.picture || (on && !this.hasPicture)) return;
		const was = this.playing;
		this.#el()?.pause();
		this.picture = on;
		this.#piece = -1;
		localStorage.setItem(PICTURE, on ? 'yes' : 'no');
		if (was) await this.play(this.pos, this.from);
	}

	// ── Keeping the sound on this device ──────────────────────────────

	async keep(page: string) {
		if (this.kept !== 'no' || !(await this.#fresh())) return;
		try {
			this.kept = 0;
			const r = await fetch(this.#links!.sound!);
			if (!r.ok || !r.body) throw new Error('not saved');
			const size = Number(r.headers.get('content-length')) || 0;
			const chunks: Uint8Array[] = [];
			let got = 0;
			const reader = r.body.getReader();
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				chunks.push(value);
				got += value.length;
				if (size) this.kept = Math.min(99, Math.round((got / size) * 100));
			}
			const cache = await caches.open(SOUNDS);
			const blob = new Blob(chunks as BlobPart[], { type: 'audio/mp4' });
			await cache.put(this.soundKey, new Response(blob, { headers: { 'content-type': 'audio/mp4' } }));
			this.#keptUrl = URL.createObjectURL(blob);
			// The page too, so the text is there with the sound.
			const pageAnswer = await fetch(page, { headers: { accept: 'text/html' } });
			if (pageAnswer.ok) await (await caches.open('pages')).put(page, pageAnswer);
			this.kept = 'yes';
		} catch {
			this.kept = 'no';
			throw new Error('not saved');
		}
	}

	async forget() {
		await (await caches.open(SOUNDS)).delete(this.soundKey);
		if (this.#keptUrl) URL.revokeObjectURL(this.#keptUrl);
		this.#keptUrl = null;
		this.kept = 'no';
	}

	// ── Caught up ─────────────────────────────────────────────────────

	/** Played to the end, or wrote on the page after: tell the server, which checks both. */
	async catchUp(questionId: string | null, heard: boolean) {
		const key = `${heard}/${questionId}`;
		if (this.caughtUp || this.#sent.has(key)) return;
		this.#sent.add(key);
		const r = await send({ type: 'catchUp', cohortId: this.cohortId, liveId: this.view.live.id, ...(heard ? { heard: true as const } : {}), ...(questionId ? { questionId } : {}) }, this.words.offline);
		if (!r.ok) return this.#sent.delete(key);
		if (heard) this.heard = true;
		if (questionId && this.heard) this.caughtUp = true;
	}
	/** Set by the page: my latest question or answer on this lesson since the session began. */
	mine: string | null = null;

	// ── Inside ────────────────────────────────────────────────────────

	#el() {
		return this.picture ? this.video : this.audio;
	}

	/** Where each piece begins in the replay. */
	#starts() {
		let acc = 0;
		return this.view.live.recording.pieces.map((p) => {
			const at = acc;
			acc += p.seconds;
			return at;
		});
	}

	async #checkKept() {
		if (typeof caches === 'undefined' || !this.view.live.recording.sound) return;
		const hit = await (await caches.open(SOUNDS)).match(this.soundKey);
		if (!hit) return;
		this.#keptUrl = URL.createObjectURL(await hit.blob());
		this.kept = 'yes';
	}

	/** Links that hold for five more minutes at least. Offline with the sound kept: none needed. */
	async #fresh(): Promise<boolean> {
		if (this.#links && this.#links.expires - Date.now() / 1000 > 300) return true;
		const r = await fetch(`/api/recording/links?cohort=${this.cohortId}&live=${this.view.live.id}`).catch(() => null);
		if (!r?.ok) {
			this.problem = r ? this.words.notLoading : this.words.offline;
			return false;
		}
		this.#links = (await r.json()) as Links;
		return true;
	}

	/** The player, file and place for `pos`, without waiting. Null when links are needed first. */
	#target(): { el: HTMLMediaElement; src: string; offset: number; piece: number } | null {
		const audio = this.audio;
		const video = this.video;
		if (!audio || !video) return null;
		const fresh = this.#links && this.#links.expires - Date.now() / 1000 > 60 ? this.#links : null;
		if (!this.picture) {
			const src = this.kept === 'yes' && this.#keptUrl ? this.#keptUrl : fresh?.sound;
			return src ? { el: audio, src, offset: this.pos, piece: -1 } : null;
		}
		if (!fresh) return null;
		const starts = this.#starts();
		const i = Math.max(0, starts.findLastIndex((x) => x <= this.pos + 0.001));
		// A piece with sound alone plays from the sound file in the picture's place.
		const files = fresh.pictures[i];
		const src = files ? (matchMedia('(min-width: 1180px)').matches ? files.hd : files.sd) : fresh.sound;
		if (!src) return null;
		return { el: video, src, offset: files ? Math.max(0, this.pos - starts[i]) : this.pos, piece: i };
	}

	#start(t: { el: HTMLMediaElement; src: string; offset: number; piece: number }) {
		(t.el === this.audio ? this.video : this.audio)?.pause();
		this.#piece = t.piece;
		if (t.el.getAttribute('src') !== t.src) t.el.src = t.src;
		const seek = () => (t.el.currentTime = t.offset);
		if (t.el.readyState >= 1) seek();
		else t.el.addEventListener('loadedmetadata', seek, { once: true });
		t.el.playbackRate = this.speed;
		t.el.play().catch(() => (this.playing = false));
	}

	#tick(el: HTMLMediaElement) {
		if (el !== this.#el() || !this.playing) return;
		const starts = this.#starts();
		const pieces = this.view.live.recording.pieces;
		const files = this.picture ? this.#links?.pictures[this.#piece] : null;
		this.pos = this.picture && files ? starts[this.#piece] + el.currentTime : el.currentTime;
		if (this.picture && !files && this.#piece >= 0 && this.pos >= starts[this.#piece] + pieces[this.#piece].seconds) this.#ended(el);
		if (this.from && this.block !== this.from) this.from = null;
		this.#remember(false);
		this.#position();
		// Before the links run out, take new ones and carry on from here.
		if (!this.#renewing && this.#links && this.kept !== 'yes' && this.#links.expires - Date.now() / 1000 < 300) {
			this.#renewing = true;
			this.#links = null;
			void this.play(this.pos, this.from).finally(() => (this.#renewing = false));
		}
	}

	#ended(el: HTMLMediaElement) {
		if (el !== this.#el()) return;
		const last = this.view.live.recording.pieces.length - 1;
		if (this.picture && this.#piece < last) {
			void this.play(this.#starts()[this.#piece + 1], this.from);
			return;
		}
		this.playing = false;
		this.pos = this.total;
		this.#remember(true);
		void this.catchUp(this.mine, true);
	}

	async #recover() {
		this.#links = null;
		this.problem = this.words.notLoading;
		await new Promise((r) => setTimeout(r, 2000));
		await this.play(this.pos, this.from);
	}

	#remember(now: boolean) {
		if (!now && Date.now() - this.#saved < 5000) return;
		this.#saved = Date.now();
		localStorage.setItem(PLACE(this.view.live.id), String(Math.floor(this.pos)));
	}

	// ── The lock screen ───────────────────────────────────────────────

	#session() {
		if (!('mediaSession' in navigator)) return;
		navigator.mediaSession.metadata = new MediaMetadata({
			title: this.meta.title,
			artist: this.meta.artist,
			artwork: [
				{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
				{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
			]
		});
		this.#position();
	}

	#position() {
		if (!('mediaSession' in navigator) || !this.total) return;
		try {
			navigator.mediaSession.setPositionState({ duration: this.total, playbackRate: this.speed, position: Math.min(this.pos, this.total) });
		} catch {
			/* some browsers refuse a position while loading */
		}
	}

	#actions() {
		if (!('mediaSession' in navigator)) return;
		const ms = navigator.mediaSession;
		const marks = [...new Set([...this.times.values()].flat())].sort((a, b) => a - b);
		const set = (a: MediaSessionAction, f: MediaSessionActionHandler) => {
			try {
				ms.setActionHandler(a, f);
			} catch {
				/* not offered on this device */
			}
		};
		set('play', () => void this.play(this.pos, this.from));
		set('pause', () => this.#el()?.pause());
		set('seekbackward', (d) => this.seek(this.pos - (d.seekOffset ?? 10)));
		set('seekforward', (d) => this.seek(this.pos + (d.seekOffset ?? 30)));
		set('seekto', (d) => d.seekTime !== undefined && this.seek(d.seekTime));
		// Paragraph by paragraph.
		set('previoustrack', () => this.seek(marks.filter((m) => m < this.pos - 3).at(-1) ?? 0));
		set('nexttrack', () => {
			const next = marks.find((m) => m > this.pos + 1);
			if (next !== undefined) this.seek(next);
		});
	}
}
