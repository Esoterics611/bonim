// The live session in the browser: what the server streams (the session, chat, names) and the
// LiveKit room. LiveKit's script loads only when someone joins, so the page stays light, and the
// page, chat and hands keep working if video never arrives.

import { MIC_SAYS, micTrouble } from './sound.svelte.ts';
import { t } from '#lib/app/i18n.ts';
import { toast } from '#lib/app/toast.svelte.ts';
import { working } from '#lib/app/press.ts';
import type { Room, RemoteTrack, RemoteTrackPublication, Track } from 'livekit-client';
import { send } from '#lib/app/send.ts';
import type { Command } from '#lib/domain/commands.ts';
import type { LiveSession, Message } from '#lib/domain/types.ts';
import type { ReplayView } from '#lib/app/lesson/types.ts';
import { Recorder } from './recorder.svelte.ts';

export type Phase = 'out' | 'check' | 'joining' | 'in' | 'again' | 'failed';
export interface Person {
	id: string;
	name: string;
	speaking: boolean;
	mic: boolean;
	cam: boolean;
}

/** A live command without the cohort and session, which the room fills in. */
type Bare<T> = T extends unknown ? Omit<T, 'cohortId' | 'liveId'> : never;

const SOUND_ONLY = 'bonim.soundOnly';
const FOLLOW = 'bonim.following';

export class LiveRoom {
	live = $state<LiveSession | null>(null);
	chat = $state<Message[]>([]);
	names = $state<Record<string, string>>({});
	phase = $state<Phase>('out');
	people = $state<Person[]>([]);
	/** The big picture: the guide's screen if shared, else the guide's camera. */
	big = $state<Track | null>(null);
	/** Up to three small pictures: whoever has the floor, then who is speaking. */
	small = $state<{ id: string; track: Track }[]>([]);
	mic = $state(false);
	cam = $state(false);
	sharing = $state(false);
	soundOnly = $state(false);
	poor = $state(false);
	following = $state(true);
	problem = $state('');
	/** The browser held back sound until a tap. */
	muted = $state(false);
	/** The replay of this lesson's last session, as the server streams it. */
	replay = $state<ReplayView | null>(null);
	/** Guides only: whose voice may be recorded, by uid. */
	voices = $state<Record<string, boolean>>({});
	/** My voice may be recorded. Changeable in the room. */
	voice = $state(false);
	/** The guide's recorder. Members have none. */
	readonly recorder: Recorder | null;

	#room: Room | null = null;
	#leaving = false;
	#tries = 0;

	constructor(
		readonly cohortId: string,
		readonly me: string,
		readonly guide: boolean,
		readonly offline: string,
		voice = false
	) {
		this.voice = voice;
		this.recorder = guide && typeof window !== 'undefined' ? new Recorder(cohortId) : null;
		if (typeof localStorage !== 'undefined') {
			this.soundOnly = localStorage.getItem(SOUND_ONLY) === 'yes';
			this.following = localStorage.getItem(FOLLOW) !== 'no';
		}
	}

	update(d: { live: LiveSession | null; chat: Message[]; names: Record<string, string>; replay?: ReplayView | null; voices?: Record<string, boolean> }) {
		const ended = this.live && (!d.live || d.live.id !== this.live.id);
		this.live = d.live;
		this.chat = d.chat;
		this.names = d.names;
		this.replay = d.replay ?? null;
		this.voices = d.voices ?? {};
		this.recorder?.setLive(d.live);
		this.recorder?.setVoices(this.voices);
		if (ended && this.phase !== 'out') void this.leave();
	}

	/** Whether my voice may go into recordings. Someone who says no can still speak. */
	async setVoice(on: boolean) {
		const r = await send({ type: 'setVoice', voiceMayBeRecorded: on }, this.offline);
		if (r.ok) this.voice = on;
		return r;
	}

	/** The guide meant to record this session: kept across a reload or a crash. */
	get #wantRecording() {
		return !!this.live && localStorage.getItem(`bonim.recording.${this.live.id}`) === 'on';
	}
	set #wantRecording(on: boolean) {
		if (!this.live) return;
		if (on) localStorage.setItem(`bonim.recording.${this.live.id}`, 'on');
		else localStorage.removeItem(`bonim.recording.${this.live.id}`);
	}

	/** Another guide's browser records this session: one recorder per session. */
	get recordedByOther() {
		const by = this.live?.recording?.by;
		return !!by && by !== this.me;
	}

	async startRecording() {
		if (!this.recorder || !this.#room || this.recordedByOther) return;
		this.#wantRecording = true;
		await this.recorder.start(this.#room);
	}

	async stopRecording() {
		this.#wantRecording = false;
		await this.recorder?.stop();
	}

	name = (uid: string) => this.names[uid] ?? '';
	get guideId() {
		return this.live?.guideId ?? '';
	}
	get handUp() {
		return !!this.live?.hands.some((h) => h.userId === this.me);
	}
	get mayShare() {
		return this.guide || !!this.live?.sharers.includes(this.me);
	}

	command(c: Bare<Extract<Command, { liveId: string }>>) {
		if (!this.live) return Promise.resolve({ ok: false as const, message: '' });
		return send({ ...c, cohortId: this.cohortId, liveId: this.live.id } as Command, this.offline);
	}

	setFollowing(on: boolean) {
		this.following = on;
		localStorage.setItem(FOLLOW, on ? 'yes' : 'no');
	}

	async say(body: string, picture?: string): Promise<string | null> {
		if (!this.live) return null;
		const r = await working(fetch('/api/live/chat', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ cohortId: this.cohortId, liveId: this.live.id, body, ...(picture ? { picture } : {}) })
		})).catch(() => null);
		if (!r) return this.offline;
		return r.ok ? null : ((await r.json().catch(() => ({}))) as { message?: string }).message ?? this.offline;
	}

	// ── The room ──────────────────────────────────────────────────

	async join(devices: { mic?: string; cam?: string; useMic: boolean; useCam: boolean }) {
		if (!this.live) return;
		this.#last = devices;
		this.#leaving = false;
		this.phase = this.phase === 'again' ? 'again' : 'joining';
		this.problem = '';
		const r = await working(fetch('/api/live/token', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ cohortId: this.cohortId, liveId: this.live.id })
		})).catch(() => null);
		const got = r ? ((await r.json().catch(() => ({}))) as { ok?: boolean; url?: string; token?: string; message?: string }) : null;
		if (!got?.ok || !got.url || !got.token) {
			this.problem = got?.message ?? this.offline;
			// Refused by the rules: stop. Lost connection: try again by itself.
			if (r && r.status !== 503 && r.status >= 400 && r.status < 500) this.phase = 'failed';
			else this.#again(devices);
			return;
		}
		const lk = await import('livekit-client');
		const room = new lk.Room({
			adaptiveStream: true,
			dynacast: true,
			publishDefaults: { simulcast: true },
			audioCaptureDefaults: devices.mic ? { deviceId: devices.mic } : undefined,
			videoCaptureDefaults: devices.cam ? { deviceId: devices.cam } : undefined
		});
		this.#room = room;
		const E = lk.RoomEvent;
		const refresh = () => this.#refresh();
		room
			.on(E.ParticipantConnected, refresh)
			.on(E.ParticipantDisconnected, refresh)
			.on(E.ActiveSpeakersChanged, refresh)
			.on(E.TrackSubscribed, (track: RemoteTrack) => {
				if (track.kind === lk.Track.Kind.Audio) document.body.append(track.attach());
				refresh();
			})
			.on(E.TrackUnsubscribed, (track: RemoteTrack) => {
				if (track.kind === lk.Track.Kind.Audio) track.detach().forEach((el) => el.remove());
				refresh();
			})
			.on(E.AudioPlaybackStatusChanged, () => (this.muted = !room.canPlaybackAudio))
			.on(E.TrackMuted, refresh)
			.on(E.TrackUnmuted, refresh)
			.on(E.LocalTrackPublished, refresh)
			.on(E.LocalTrackUnpublished, refresh)
			.on(E.TrackPublished, (pub: RemoteTrackPublication) => {
				if (this.soundOnly && pub.kind === lk.Track.Kind.Video) pub.setSubscribed(false);
			})
			.on(E.ConnectionQualityChanged, (q, p) => {
				if (p.identity === this.me) this.poor = q === lk.ConnectionQuality.Poor || q === lk.ConnectionQuality.Lost;
			})
			.on(E.Reconnecting, () => (this.phase = 'again'))
			.on(E.Reconnected, () => ((this.phase = 'in'), refresh()))
			.on(E.Disconnected, (reason) => {
				this.#room = null;
				void this.recorder?.stop();
				const final = [lk.DisconnectReason.CLIENT_INITIATED, lk.DisconnectReason.ROOM_DELETED, lk.DisconnectReason.PARTICIPANT_REMOVED, lk.DisconnectReason.DUPLICATE_IDENTITY];
				if (reason === lk.DisconnectReason.DUPLICATE_IDENTITY) toast(t('room.elsewhere'), 'refused', 12_000);
				if (this.#leaving || (reason !== undefined && final.includes(reason))) {
					this.#reset();
					return;
				}
				this.#again(devices);
			});
		try {
			await room.connect(got.url, got.token);
		} catch {
			this.#room = null;
			this.#again(devices);
			return;
		}
		this.#tries = 0;
		this.phase = 'in';
		// Sound first: a camera that fails must not keep anyone out.
		if (devices.useMic) this.mic = await this.#sound(() => room.localParticipant.setMicrophoneEnabled(true));
		if (devices.useCam) this.cam = await this.#enable(() => room.localParticipant.setCameraEnabled(true));
		if (this.soundOnly) this.setSoundOnly(true);
		refresh();
		// Back after a reload, a crash or a lost connection: the recording goes on in a new segment.
		if (this.recorder && this.live?.state === 'live' && (this.#wantRecording || this.live.recording?.on) && !this.recordedByOther) await this.startRecording();
	}

	/** The microphone, and never a silent failure: the words say what to do. */
	async #sound(on: () => Promise<unknown>): Promise<boolean> {
		try {
			await on();
			return true;
		} catch (e) {
			toast(t(MIC_SAYS[micTrouble(e)]), 'refused', 9000);
			return false;
		}
	}

	async #enable(on: () => Promise<unknown>): Promise<boolean> {
		try {
			await on();
			return true;
		} catch {
			return false;
		}
	}

	/** Lost: come back without asking, waiting a little longer each time. */
	#again(devices: Parameters<LiveRoom['join']>[0]) {
		if (this.#leaving) return;
		this.phase = 'again';
		const wait = Math.min(30_000, 1000 * 2 ** this.#tries++);
		setTimeout(() => !this.#leaving && this.phase === 'again' && void this.join({ ...devices, useMic: devices.useMic && this.mic !== false, useCam: devices.useCam && this.cam }), wait);
	}

	/** After a tap: play the sound the browser held back. */
	async hear() {
		await this.#room?.startAudio();
		this.muted = !(this.#room?.canPlaybackAudio ?? true);
	}

	#last: Parameters<LiveRoom['join']>[0] | null = null;
	/** Back from the pairs: in again as I was, without choosing a microphone twice. */
	async rejoin() {
		if (this.#last && this.phase === 'out') await this.join(this.#last);
	}

	async leave() {
		this.#leaving = true;
		await this.recorder?.stop();
		await this.#room?.disconnect();
		this.#reset();
	}

	#reset() {
		this.#room = null;
		this.phase = 'out';
		this.people = [];
		this.big = null;
		this.small = [];
		this.mic = this.cam = this.sharing = false;
	}

	async toggleMic() {
		const p = this.#room?.localParticipant;
		if (p) this.mic = (await this.#sound(() => p.setMicrophoneEnabled(!this.mic))) ? !this.mic : false;
	}

	async toggleCam() {
		const p = this.#room?.localParticipant;
		if (p) this.cam = (await this.#enable(() => p.setCameraEnabled(!this.cam))) ? !this.cam : false;
	}

	/** One window only: never the whole screen, never this tab, so pictures and chat stay out. */
	async toggleShare(): Promise<'wholeScreen' | void> {
		const p = this.#room?.localParticipant;
		if (!p) return;
		const on = !this.sharing;
		this.sharing = (await this.#enable(() =>
			p.setScreenShareEnabled(on, { video: { displaySurface: 'window' }, selfBrowserSurface: 'exclude', surfaceSwitching: 'include', systemAudio: 'exclude' })
		))
			? on
			: false;
		// The browser only prefers a window. A whole screen would show pictures and chat: stop it.
		const surface = ([...p.trackPublications.values()].find((x) => x.source === 'screen_share')?.track?.mediaStreamTrack.getSettings() as { displaySurface?: string } | undefined)?.displaySurface;
		if (this.sharing && surface === 'monitor') {
			await p.setScreenShareEnabled(false);
			this.sharing = false;
			return 'wholeScreen';
		}
	}

	/** Stop receiving every picture. Stays until the member changes it. */
	setSoundOnly(on: boolean) {
		this.soundOnly = on;
		localStorage.setItem(SOUND_ONLY, on ? 'yes' : 'no');
		for (const p of this.#room?.remoteParticipants.values() ?? []) {
			for (const pub of p.trackPublications.values()) if (pub.kind === 'video') pub.setSubscribed(!on);
		}
		this.#refresh();
	}

	#refresh() {
		const room = this.#room;
		if (!room) return;
		const all = [room.localParticipant, ...room.remoteParticipants.values()];
		this.people = all.map((p) => ({
			id: p.identity,
			name: p.name || this.name(p.identity),
			speaking: p.isSpeaking,
			mic: p.isMicrophoneEnabled,
			cam: p.isCameraEnabled
		}));
		const track = (id: string, source: string) => {
			const p = all.find((x) => x.identity === id);
			const pub = p && [...p.trackPublications.values()].find((t) => t.source === source && !t.isMuted);
			return pub?.track ?? null;
		};
		const screenOf = all.find((p) => [...p.trackPublications.values()].some((t) => t.source === 'screen_share' && t.track));
		this.big = (screenOf && track(screenOf.identity, 'screen_share')) ?? track(this.guideId, 'camera');
		// While the guide shares, the guide's own view hides members' pictures.
		const floor = this.live?.floor;
		const ids = [...new Set([floor, ...room.activeSpeakers.map((s) => s.identity)])].filter((id): id is string => !!id && id !== this.guideId);
		this.small =
			this.sharing && this.guide
				? []
				: ids
						.flatMap((id) => {
							const tr = track(id, 'camera');
							return tr ? [{ id, track: tr as Track }] : [];
						})
						.slice(0, 3);
	}
}

/** An attachment: show a LiveKit track in a <video> element while it is on the page. */
export const show = (track: Track | null) => (el: HTMLMediaElement) => {
	track?.attach(el);
	return () => void track?.detach(el);
};
