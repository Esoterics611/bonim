// The sound check: is my microphone picking me up, do I hear, and does sound get through to the
// voice server. Each is tried for real, and says in words what to do when it fails.
import type { Key } from '#lib/i18n/index.ts';

/** Open from anywhere (Shell.svelte draws it). */
export const soundCheck = $state({ open: false });

export type MicTrouble = 'denied' | 'missing' | 'busy' | 'other';
export function micTrouble(e: unknown): MicTrouble {
	const name = (e as { name?: string } | null)?.name ?? '';
	if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
	if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing';
	return name === 'NotReadableError' || name === 'AbortError' ? 'busy' : 'other';
}
export const MIC_SAYS: Record<MicTrouble, Key> = { denied: 'sound.denied', missing: 'sound.missing', busy: 'sound.busy', other: 'sound.micOther' };

/** How loud a microphone is, 0 to 1, many times a second. Returns how to stop. */
export function loudness(stream: MediaStream, on: (level: number) => void): () => void {
	const ctx = new AudioContext();
	void ctx.resume();
	const ear = ctx.createAnalyser();
	ear.fftSize = 1024;
	ctx.createMediaStreamSource(stream).connect(ear);
	const wave = new Float32Array(ear.fftSize);
	const timer = setInterval(() => {
		ear.getFloatTimeDomainData(wave);
		const rms = Math.sqrt(wave.reduce((a, x) => a + x * x, 0) / wave.length);
		on(Math.min(1, rms * 6));
	}, 80);
	return () => {
		clearInterval(timer);
		void ctx.close();
	};
}

/** Three short notes, loud enough to notice and never harsh. */
export function playNotes(): void {
	const ctx = new AudioContext();
	void ctx.resume();
	[392, 523, 659].forEach((hz, i) => {
		const at = ctx.currentTime + i * 0.28;
		const tone = ctx.createOscillator();
		const level = ctx.createGain();
		level.gain.setValueAtTime(0.0001, at);
		level.gain.exponentialRampToValueAtTime(0.25, at + 0.03);
		level.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
		tone.frequency.value = hz;
		tone.connect(level).connect(ctx.destination);
		tone.start(at);
		tone.stop(at + 0.5);
		if (i === 2) tone.onended = () => void ctx.close();
	});
}

export type LineState = 'trying' | 'ok' | 'server' | 'signal' | 'sound';
/** Reach the voice server, then carry sound to it, as sitting at a table does. */
export async function tryLine(): Promise<LineState> {
	const res = await fetch('/api/hall/check', { method: 'POST' }).catch(() => null);
	const got = (await res?.json().catch(() => null)) as { token?: string; url?: string } | null;
	if (!res?.ok || !got?.token || !got.url) return 'server';
	const { ConnectionCheck, CheckStatus } = await import('livekit-client');
	const check = new ConnectionCheck(got.url, got.token);
	if ((await check.checkWebsocket()).status === CheckStatus.FAILED) return 'signal';
	return (await check.checkWebRTC()).status === CheckStatus.FAILED ? 'sound' : 'ok';
}
