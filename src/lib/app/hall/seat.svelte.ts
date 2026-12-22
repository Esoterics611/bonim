// Where I sit in the hall: one table or pair room at a time, kept while I move between
// pages, so people can read the same page together. Anyone takes the lead; the others
// follow it to the same page and paragraph. Voices only, never recorded. LiveKit's script
// loads when someone sits down.

import { working } from '#lib/app/press.ts';
import type { Room } from 'livekit-client';
import { goto } from '$app/navigation';
import { t } from '#lib/app/i18n.ts';
import { toast } from '#lib/app/toast.svelte.ts';
import { micTrouble, type MicTrouble } from '#lib/app/live/sound.svelte.ts';
import { beat } from './presence.svelte.ts';

export interface Sitter {
	id: string;
	name: string;
	speaking: boolean;
	mic: boolean;
}

type Place = { path: string; block: string };
type Follow = { lead: string } | { place: Place; by: string };

class Seat {
	cohortId = $state('');
	/** The table or pair room, e.g. crew-aleph; '' when standing. */
	room = $state('');
	label = $state('');
	phase = $state<'out' | 'joining' | 'in'>('out');
	people = $state<Sitter[]>([]);
	mic = $state(false);
	/** False at the quiet table. */
	mayTalk = $state(false);
	/** Who leads now: the others' pages follow theirs. */
	lead = $state('');
	following = $state(true);
	/** What the server said about this room, e.g. it closes soon. */
	notice = $state('');
	closesAt = $state(0);
	/** The browser held back sound until a tap. */
	muted = $state(false);
	/** Why my microphone is not on, when it should be. */
	trouble = $state<'' | MicTrouble>('');
	/** The microphone is on and picks up nothing at all. */
	silent = $state(false);
	/** The line dropped and is being found again. */
	again = $state(false);
	me = '';

	#room: Room | null = null;
	#listening = false;
	#place: Place = { path: '', block: '' };

	get leading() {
		return !!this.me && this.lead === this.me;
	}
	name = (uid: string) => this.people.find((p) => p.id === uid)?.name ?? '';

	/** Sit down. Returns the reason in words if the server said no. */
	async sit(cohortId: string, room: string, label: string, me: string): Promise<string | null> {
		if (this.room === room && this.cohortId === cohortId && this.phase !== 'out') return null;
		await this.getUp();
		this.me = me;
		this.phase = 'joining';
		const res = await working(fetch('/api/hall/room', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cohortId, room }) })).catch(() => null);
		const got = (await res?.json().catch(() => null)) as { token?: string; url?: string; mic?: boolean; error?: string } | null;
		if (!res?.ok || !got?.token || !got.url) {
			this.phase = 'out';
			return got?.error ?? '';
		}
		const lk = await import('livekit-client');
		const r = new lk.Room({ adaptiveStream: true, dynacast: true });
		const E = lk.RoomEvent;
		const refresh = () => {
			const speaking = new Set(r.activeSpeakers.map((p) => p.identity));
			if (speaking.has(this.me)) this.silent = false;
			this.people = [r.localParticipant, ...r.remoteParticipants.values()].map((p) => ({ id: p.identity, name: p.name || '', speaking: speaking.has(p.identity), mic: p.isMicrophoneEnabled }));
			if (this.lead && !this.people.some((p) => p.id === this.lead)) this.lead = '';
		};
		r.on(E.ParticipantConnected, () => {
			refresh();
			// Someone new: the lead tells them whom to follow, and where.
			if (this.leading) {
				this.#tell({ lead: this.me });
				this.#tell({ place: this.#place, by: this.me });
			}
		})
			.on(E.ParticipantDisconnected, refresh)
			.on(E.ActiveSpeakersChanged, refresh)
			.on(E.TrackMuted, refresh)
			.on(E.TrackUnmuted, refresh)
			.on(E.LocalTrackPublished, refresh)
			.on(E.TrackSubscribed, (track) => {
				if (track.kind === lk.Track.Kind.Audio) document.body.append(track.attach());
				refresh();
			})
			.on(E.TrackUnsubscribed, (track) => {
				if (track.kind === lk.Track.Kind.Audio) track.detach().forEach((el) => el.remove());
			})
			.on(E.AudioPlaybackStatusChanged, () => (this.muted = !r.canPlaybackAudio))
			.on(E.DataReceived, (payload, from, _kind, topic) => {
				const data = JSON.parse(new TextDecoder().decode(payload));
				if (topic === 'hall' && !from) {
					this.notice = data.notice === 'safe' ? '' : String(data.notice ?? '');
					this.closesAt = data.closesIn ? Date.now() + data.closesIn * 1000 : 0;
				}
				if (topic === 'follow' && from) this.#heard(data as Follow, from.identity);
			})
			.on(E.LocalAudioSilenceDetected, () => (this.silent = true))
			.on(E.Reconnecting, () => (this.again = true))
			.on(E.Reconnected, () => ((this.again = false), refresh()))
			.on(E.Disconnected, (why) => {
				if (this.#room !== r) return;
				this.#reset();
				// Never out in silence: one person sits in one place, and a lost line says so.
				if (why === lk.DisconnectReason.DUPLICATE_IDENTITY) toast(t('room.elsewhere'), 'refused', 12_000);
				else if (why !== lk.DisconnectReason.CLIENT_INITIATED && why !== lk.DisconnectReason.ROOM_DELETED) toast(t('room.dropped'), 'refused', 9000);
			});
		this.#room = r;
		if (!this.#listening) {
			this.#listening = true;
			addEventListener('pagehide', () => this.room && navigator.sendBeacon(`/api/hall/left?cohort=${encodeURIComponent(this.cohortId)}&room=${encodeURIComponent(this.room)}`));
		}
		try {
			await r.connect(got.url, got.token);
		} catch {
			this.#reset();
			return t('room.noConnect');
		}
		this.cohortId = cohortId;
		this.room = room;
		this.label = label;
		this.mayTalk = got.mic === true;
		this.phase = 'in';
		this.muted = !r.canPlaybackAudio;
		beat.sit(room);
		// Side by side at a stop starts quiet: microphones are off until someone turns theirs on.
		if (this.mayTalk && !room.startsWith('try-')) {
			try {
				await r.localParticipant.setMicrophoneEnabled(true);
				this.mic = true;
			} catch (e) {
				this.mic = false;
				this.trouble = micTrouble(e);
			}
		}
		refresh();
		return null;
	}

	async getUp() {
		const r = this.#room;
		const left = this.room && `/api/hall/left?cohort=${encodeURIComponent(this.cohortId)}&room=${encodeURIComponent(this.room)}`;
		this.#reset();
		await r?.disconnect();
		// The server looks at who is left (a room under 18 may have to close).
		if (left) navigator.sendBeacon(left);
	}

	#reset() {
		this.#room = null;
		this.phase = 'out';
		this.room = '';
		this.people = [];
		this.lead = '';
		this.mic = false;
		this.trouble = '';
		this.silent = this.again = false;
		this.notice = '';
		this.closesAt = 0;
		beat.sit('');
	}

	async toggleMic() {
		const r = this.#room;
		if (!r || !this.mayTalk) return;
		try {
			await r.localParticipant.setMicrophoneEnabled(!this.mic);
			this.mic = !this.mic;
			this.trouble = '';
			this.silent = false;
		} catch (e) {
			this.mic = false;
			this.trouble = micTrouble(e);
		}
	}

	/** After something else used the microphone: take it again. */
	async freshMic() {
		if (!this.#room || !this.mic) return;
		const mine = [...this.#room.localParticipant.audioTrackPublications.values()][0]?.audioTrack;
		await mine?.restartTrack().catch((e: unknown) => ((this.mic = false), (this.trouble = micTrouble(e))));
	}

	async hear() {
		await this.#room?.startAudio();
		this.muted = !(this.#room?.canPlaybackAudio ?? true);
	}

	/** I lead now: the others follow my page. */
	takeLead() {
		this.lead = this.me;
		this.#tell({ lead: this.me });
		this.#tell({ place: this.#place, by: this.me });
	}

	stopLeading() {
		if (!this.leading) return;
		this.lead = '';
		this.#tell({ lead: '' });
	}

	setFollowing(on: boolean) {
		this.following = on;
	}

	/** My page or paragraph changed. Told to the others when I lead. */
	moved(path: string, block = '') {
		if (path === this.#place.path && block === this.#place.block) return;
		this.#place = { path, block };
		if (this.leading) this.#tell({ place: this.#place, by: this.me });
	}

	#heard(data: Follow, from: string) {
		if ('lead' in data) {
			if (data.lead === from || data.lead === '') this.lead = data.lead;
			if (data.lead) this.following = true;
			return;
		}
		if (data.by !== this.lead || from !== this.lead || !this.following) return;
		const { path, block } = data.place;
		if (!path.startsWith('/')) return;
		this.#place = { path, block };
		if (location.pathname !== path) {
			void goto(block ? `${path}#b-${block}` : path);
			return;
		}
		if (block) document.getElementById(`b-${block}`)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}

	#tell(data: Follow) {
		void this.#room?.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(data)), { reliable: true, topic: 'follow' }).catch(() => {});
	}
}

export const seat = new Seat();
