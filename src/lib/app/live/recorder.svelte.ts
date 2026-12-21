// The recorder in the guide's browser (atlas/LIVE_SESSION.md, "Recording: the plan").
//
// What goes in: the guide's camera or shared window, the guide's microphone, and the voices of
// members who said yes, mixed in Web Audio. Never a member's camera.
// A recorder cannot swap its picture (traps 1 and 9), so a share that starts or stops ends one
// segment and starts the next. Every 10 seconds a part is kept in this browser's own database
// (trap 4), then sent in the background. After a crash the page offers to send the rest.
// Supported for the guide in Chrome or Edge on a computer (trap 6).

import type { LocalTrackPublication, RemoteParticipant, RemoteTrackPublication, Room } from 'livekit-client';
import { send } from '#lib/app/send.ts';
import { inMix, RECORDING_LIMITS } from '#lib/domain/recording.ts';
import type { LiveSession, Segment } from '#lib/domain/types.ts';

interface Kept {
	key: string; // liveId/segmentId
	cohortId: string;
	liveId: string;
	segmentId: string;
	startWall: number;
	picture: Segment['picture'];
	mime: string;
	/** Parts made so far. */
	next: number;
	/** The server knows the segment. */
	started: boolean;
	/** Set when the recorder stopped: how many parts there are. */
	parts: number | null;
	last: boolean;
}
interface Part {
	key: string; // liveId/segmentId/00000
	seg: string;
	n: number;
	blob: Blob;
}

const DB = 'bonim-recorder';
function store<T>(name: 'segments' | 'parts', mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> {
	return new Promise((resolve, reject) => {
		const open = indexedDB.open(DB, 1);
		open.onupgradeneeded = () => {
			open.result.createObjectStore('segments', { keyPath: 'key' });
			open.result.createObjectStore('parts', { keyPath: 'key' });
		};
		open.onerror = () => reject(open.error);
		open.onsuccess = () => {
			const tx = open.result.transaction(name, mode);
			const req = f(tx.objectStore(name));
			tx.oncomplete = () => (open.result.close(), resolve(req.result as T));
			tx.onerror = () => (open.result.close(), reject(tx.error));
		};
	});
}
const all = <T>(name: 'segments' | 'parts') => store<T[]>(name, 'readonly', (s) => s.getAll());
const put = (name: 'segments' | 'parts', v: object) => store(name, 'readwrite', (s) => s.put(v));
const drop = (name: 'segments' | 'parts', key: string) => store(name, 'readwrite', (s) => s.delete(key));
/** Change one kept segment in one transaction, so two writers never undo each other. */
function update(key: string, f: (k: Kept) => Kept): Promise<void> {
	return new Promise((resolve, reject) => {
		const open = indexedDB.open(DB, 1);
		open.onerror = () => reject(open.error);
		open.onsuccess = () => {
			const tx = open.result.transaction('segments', 'readwrite');
			const s = tx.objectStore('segments');
			const get = s.get(key);
			get.onsuccess = () => get.result && s.put(f(get.result as Kept));
			tx.oncomplete = () => (open.result.close(), resolve());
			tx.onerror = () => (open.result.close(), reject(tx.error));
		};
	});
}

/** Chrome or Edge on a computer: the browsers the recorder is tested in. */
export function recorderSupported(): boolean {
	const ua = (navigator as Navigator & { userAgentData?: { mobile: boolean; brands: { brand: string }[] } }).userAgentData;
	return typeof MediaRecorder !== 'undefined' && !!ua && !ua.mobile && ua.brands.some((b) => /Chrom|Edge/.test(b.brand)) && MediaRecorder.isTypeSupported('video/webm');
}

export class Recorder {
	/** Recording now. */
	on = $state(false);
	/** Parts kept here and not yet sent. */
	left = $state(0);
	/** The recorder stopped by itself. */
	failed = $state(false);
	/** Segments left from before this page opened (a crash, a closed tab). */
	leftover = $state(0);
	readonly supported = recorderSupported();

	#room: Room | null = null;
	#lk: typeof import('livekit-client') | null = null;
	#live: LiveSession | null = null;
	#voices: Record<string, boolean> = {};
	#ctx: AudioContext | null = null;
	#mix: MediaStreamAudioDestinationNode | null = null;
	#sources = new Map<string, MediaStreamAudioSourceNode>();
	#rec: MediaRecorder | null = null;
	#seg: Kept | null = null;
	/** Writes of the running segment's parts, awaited before it is called finished. */
	#writing: Promise<unknown>[] = [];
	/** Segments end and start one after another, never two at once. */
	#turn: Promise<unknown> = Promise.resolve();
	#picture = '';
	#mine = new Set<string>();
	#resumed = new Set<string>();
	#pumping = false;
	#lock: { release(): Promise<void> } | null = null;
	#refresh = () => void this.#sync();
	#warn = (e: BeforeUnloadEvent) => {
		if (this.on || this.left) e.preventDefault();
	};

	constructor(readonly cohortId: string) {
		if (typeof indexedDB === 'undefined') return;
		void this.#count();
		addEventListener('beforeunload', this.#warn);
		addEventListener('online', () => void this.#pump());
		document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.on && void this.#wake());
	}

	/** Whose voices may be recorded changed: add or remove them from the mix. */
	setVoices(v: Record<string, boolean>) {
		this.#voices = v;
		this.#sync();
	}

	/** The session changed. The recorder never runs past its end. */
	setLive(live: LiveSession | null) {
		this.#live = live;
		if (this.on && live?.state !== 'live') void this.stop();
	}

	/** Start recording in this room. Needs a tap first: the sound mix starts only after one. */
	async start(room: Room) {
		const live = this.#live;
		if (!this.supported || this.on || !live || live.state !== 'live') return;
		this.#room = room;
		this.#lk = await import('livekit-client');
		this.failed = false;
		this.#ctx = new AudioContext();
		await this.#ctx.resume();
		this.#mix = this.#ctx.createMediaStreamDestination();
		const E = this.#lk.RoomEvent;
		for (const ev of [E.TrackSubscribed, E.TrackUnsubscribed, E.TrackMuted, E.TrackUnmuted, E.LocalTrackPublished, E.LocalTrackUnpublished, E.ParticipantDisconnected]) room.on(ev, this.#refresh);
		this.on = true;
		this.#picture = '';
		await this.#wake();
		this.#sync();
	}

	/** Stop: the last part is kept and sent, and the badge goes off for everyone. */
	async stop() {
		if (!this.on) return;
		this.on = false;
		const room = this.#room;
		if (room && this.#lk) {
			const E = this.#lk.RoomEvent;
			for (const ev of [E.TrackSubscribed, E.TrackUnsubscribed, E.TrackMuted, E.TrackUnmuted, E.LocalTrackPublished, E.LocalTrackUnpublished, E.ParticipantDisconnected]) room.off(ev, this.#refresh);
		}
		await (this.#turn = this.#turn.then(() => this.#endSegment(true)));
		// The server hears of every segment before the session can end; their parts may follow later.
		await this.#announce();
		this.#sources.forEach((s) => s.disconnect());
		this.#sources.clear();
		await this.#ctx?.close().catch(() => {});
		this.#ctx = this.#mix = null;
		this.#room = null;
		await this.#lock?.release().catch(() => {});
		this.#lock = null;
	}

	/** After a crash: finish sending what the last page kept. */
	async sendLeftover() {
		for (const k of await all<Kept>('segments')) {
			if (k.cohortId !== this.cohortId || this.#mine.has(k.key)) continue;
			// The recorder that made it is gone: what is kept is all there will be. It does not end
			// the recording: the guide may be recording again already. End session does that.
			await update(k.key, (x) => ({ ...x, parts: x.parts ?? x.next, last: false }));
			this.#resumed.add(k.key);
		}
		this.leftover = 0;
		await this.#pump();
	}

	// ── The mix and the picture ──────────────────────────────────────

	#sync() {
		const room = this.#room;
		const ctx = this.#ctx;
		const mix = this.#mix;
		const lk = this.#lk;
		if (!this.on || !room || !ctx || !mix || !lk) return;
		const guideId = room.localParticipant.identity;
		// The guide's own microphone, and each member's who said yes.
		const want = new Map<string, MediaStreamTrack>();
		const mic = (pubs: Iterable<LocalTrackPublication | RemoteTrackPublication>) => [...pubs].find((p) => p.source === lk.Track.Source.Microphone)?.track?.mediaStreamTrack;
		const own = mic(room.localParticipant.trackPublications.values());
		if (own) want.set(own.id, own);
		for (const p of room.remoteParticipants.values() as Iterable<RemoteParticipant>) {
			if (!inMix(p.identity, guideId, this.#voices)) continue;
			const t = mic(p.trackPublications.values());
			if (t) want.set(t.id, t);
		}
		for (const [id, node] of this.#sources) {
			if (!want.has(id)) {
				node.disconnect();
				this.#sources.delete(id);
			}
		}
		for (const [id, track] of want) {
			if (this.#sources.has(id)) continue;
			const node = ctx.createMediaStreamSource(new MediaStream([track]));
			node.connect(mix);
			this.#sources.set(id, node);
		}
		// The picture: a shared window while there is one, else the guide's camera, else none.
		const pubs = [...room.localParticipant.trackPublications.values()];
		const screen = pubs.find((p) => p.source === lk.Track.Source.ScreenShare && p.track && !p.isMuted)?.track?.mediaStreamTrack;
		const camera = pubs.find((p) => p.source === lk.Track.Source.Camera && p.track && !p.isMuted)?.track?.mediaStreamTrack;
		const video = screen ?? camera ?? null;
		const picture: Segment['picture'] = screen ? 'screen' : camera ? 'camera' : 'none';
		const key = video ? video.id : 'none';
		if (key !== this.#picture) {
			this.#picture = key;
			this.#turn = this.#turn.then(() => this.#endSegment(false)).then(async () => {
				if (this.on) await this.#startSegment(video, picture);
			});
		}
	}

	async #startSegment(video: MediaStreamTrack | null, picture: Segment['picture']) {
		const live = this.#live;
		const sound = this.#mix?.stream.getAudioTracks()[0];
		if (!live || !sound) return;
		const kept = await all<Kept>('segments');
		const used = [...(live.recording?.segments ?? []).map((s) => s.id), ...kept.filter((k) => k.liveId === live.id).map((k) => k.segmentId)];
		const n = used.reduce((m, id) => Math.max(m, Number(id.slice(1)) + 1), 0);
		const types = video ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'] : ['audio/webm;codecs=opus', 'audio/webm'];
		const mime = types.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
		const seg: Kept = { key: `${live.id}/s${n}`, cohortId: this.cohortId, liveId: live.id, segmentId: `s${n}`, startWall: Date.now(), picture, mime: mime.split(';')[0], next: 0, started: false, parts: null, last: false };
		const rec = new MediaRecorder(new MediaStream([...(video ? [video] : []), sound]), { mimeType: mime, videoBitsPerSecond: 2_500_000, audioBitsPerSecond: 128_000 });
		this.#seg = seg;
		this.#rec = rec;
		this.#mine.add(seg.key);
		await put('segments', seg);
		this.#writing = [];
		rec.ondataavailable = (e) => {
			if (!e.data.size) return;
			const n = seg.next++;
			const w = put('parts', { key: `${seg.key}/${String(n).padStart(5, '0')}`, seg: seg.key, n, blob: e.data } satisfies Part).then(() =>
				update(seg.key, (k) => ({ ...k, next: Math.max(k.next, n + 1) }))
			);
			this.#writing.push(w);
			void w.then(() => this.#count()).then(() => this.#pump());
		};
		rec.onerror = () => {
			this.failed = true;
			void this.stop();
		};
		rec.start(RECORDING_LIMITS.partSeconds * 1000);
		void this.#pump();
	}

	/** Stop the running segment; its last part is kept before this resolves. */
	async #endSegment(last: boolean) {
		const rec = this.#rec;
		const seg = this.#seg;
		this.#rec = this.#seg = null;
		if (!rec || !seg) return;
		if (rec.state !== 'inactive') {
			await new Promise<void>((resolve) => {
				rec.addEventListener('stop', () => setTimeout(resolve, 50), { once: true });
				rec.stop();
			});
		}
		// Every part is written before the segment says how many there are: then it can be finished.
		await Promise.allSettled(this.#writing);
		await update(seg.key, (k) => ({ ...k, parts: seg.next, last }));
		void this.#pump();
	}

	// ── Sending ──────────────────────────────────────────────────────

	async #count() {
		const kept = (await all<Kept>('segments')).filter((k) => k.cohortId === this.cohortId);
		const parts = await all<Part>('parts');
		const mine = new Set(kept.map((k) => k.key));
		this.left = parts.filter((p) => mine.has(p.seg)).length;
		this.leftover = kept.filter((k) => !this.#mine.has(k.key) && !this.#resumed.has(k.key)).length;
	}

	#sending = (k: Kept) => k.cohortId === this.cohortId && (this.#mine.has(k.key) || this.#resumed.has(k.key));

	/**
	 * Tell the server of each kept segment it has not heard of, before any parts: a few bytes each,
	 * so a slow connection never leaves a segment unknown when the guide ends the session.
	 * False when there is no connection.
	 */
	async #announce(): Promise<boolean> {
		for (const k of await all<Kept>('segments')) {
			if (k.started || !this.#sending(k)) continue;
			const r = await send({ type: 'startSegment', cohortId: k.cohortId, liveId: k.liveId, segmentId: k.segmentId, agoMs: Math.max(0, Date.now() - k.startWall), picture: k.picture, mime: k.mime || 'video/webm' }, '');
			if (!r.ok && !('message' in r && r.message)) return false;
			if (r.ok) await update(k.key, (x) => ({ ...x, started: true }));
			else await this.#forget(k); // the server will never take it
		}
		return true;
	}

	/** Send what is kept: every segment first, then each one's parts and that it is finished. */
	async #pump() {
		if (this.#pumping) return;
		this.#pumping = true;
		try {
			if (!(await this.#announce())) return; // no connection: later
			for (const k of await all<Kept>('segments')) {
				if (!k.started || !this.#sending(k)) continue;
				const ids = { cohortId: k.cohortId, liveId: k.liveId };
				const parts = (await all<Part>('parts')).filter((p) => p.seg === k.key).sort((a, b) => a.n - b.n);
				for (const p of parts) {
					const r = await fetch(`/api/recording/part?cohort=${k.cohortId}&live=${k.liveId}&segment=${k.segmentId}&n=${p.n}`, {
						method: 'POST',
						headers: { 'content-type': 'application/octet-stream' },
						body: p.blob
					}).catch(() => null);
					if (!r || r.status >= 500) return void setTimeout(() => void this.#pump(), 5000);
					await drop('parts', p.key); // sent, or never to be taken
					await this.#count();
				}
				const now = (await all<Kept>('segments')).find((x) => x.key === k.key);
				if (now?.parts == null) continue; // still recording
				if ((await all<Part>('parts')).some((p) => p.seg === k.key)) continue;
				const r = await send({ type: 'finishSegment', ...ids, segmentId: k.segmentId, parts: now.parts, last: now.last }, '');
				if (!r.ok && !('message' in r && r.message)) return;
				await drop('segments', k.key);
				this.#mine.delete(k.key);
			}
		} finally {
			this.#pumping = false;
			await this.#count();
		}
	}

	async #forget(k: Kept) {
		for (const p of (await all<Part>('parts')).filter((p) => p.seg === k.key)) await drop('parts', p.key);
		await drop('segments', k.key);
	}

	/** Keep the screen on while recording (trap 5). */
	async #wake() {
		const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock;
		this.#lock = (await wl?.request('screen').catch(() => null)) ?? null;
	}
}
