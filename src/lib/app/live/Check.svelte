<!--
	Before the room: choose a microphone and camera, see yourself, hear a test sound.
	If the browser was told no, say how to fix it on this kind of device, and let them in to listen.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { loudness, playNotes } from './sound.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	type Choice = { mic?: string; cam?: string; useMic: boolean; useCam: boolean };
	let { onjoin, onclose, voice = null, onvoice }: { onjoin: (c: Choice) => void; onclose: () => void; voice?: boolean | null; onvoice?: (e: Event) => void } = $props();

	let open = $state(true);
	let mics = $state<MediaDeviceInfo[]>([]);
	let cams = $state<MediaDeviceInfo[]>([]);
	let mic = $state('');
	let cam = $state('');
	let useMic = $state(true);
	let useCam = $state(true);
	let denied = $state(false);
	let stream: MediaStream | null = null;
	let level = $state(0);
	let quiet = () => {};
	let preview: HTMLVideoElement | undefined = $state();

	const device = /iPhone|iPad/.test(globalThis.navigator?.userAgent ?? '') ? 'iphone' : /Android/.test(globalThis.navigator?.userAgent ?? '') ? 'android' : 'computer';

	function stop() {
		quiet();
		quiet = () => {};
		level = 0;
		stream?.getTracks().forEach((tr) => tr.stop());
		stream = null;
	}

	async function look() {
		stop();
		if (!useMic && !useCam) return;
		try {
			stream = await navigator.mediaDevices.getUserMedia({
				audio: useMic ? (mic ? { deviceId: { exact: mic } } : true) : false,
				video: useCam ? (cam ? { deviceId: { exact: cam } } : { facingMode: 'user' }) : false
			});
			denied = false;
		} catch (e) {
			// A camera that is refused or missing must not take the sound with it.
			if (useCam && (e as DOMException).name !== 'NotAllowedError') {
				useCam = false;
				return look();
			}
			denied = (e as DOMException).name === 'NotAllowedError' || (e as DOMException).name === 'SecurityError';
			if (denied) useMic = useCam = false;
			return;
		}
		if (preview) preview.srcObject = useCam ? stream : null;
		if (stream.getAudioTracks().length) quiet = loudness(stream, (l) => (level = l));
		const all = await navigator.mediaDevices.enumerateDevices();
		mics = all.filter((d) => d.kind === 'audioinput' && d.deviceId);
		cams = all.filter((d) => d.kind === 'videoinput' && d.deviceId);
		mic ||= stream.getAudioTracks()[0]?.getSettings().deviceId ?? '';
		cam ||= stream.getVideoTracks()[0]?.getSettings().deviceId ?? '';
	}

	function join() {
		stop();
		open = false;
		onjoin({ mic: mic || undefined, cam: cam || undefined, useMic, useCam });
	}

	onMount(() => {
		void look();
		return stop;
	});
	$effect(() => {
		if (!open) (stop(), onclose());
	});
</script>

<Sheet bind:open title={t('live.check')} closeLabel={t('live.close')}>
	<div class="check">
		<!-- svelte-ignore a11y_media_has_caption -->
		<video bind:this={preview} autoplay playsinline muted class={{ off: !useCam }}></video>

		{#if denied}
			<div class="denied" role="alert">
				<p><b>{t('live.denied')}</b></p>
				<p>{t(device === 'iphone' ? 'live.deniedIphone' : device === 'android' ? 'live.deniedAndroid' : 'live.deniedComputer')}</p>
				<p>{t('live.listenOnly')}</p>
			</div>
		{:else}
			<label class="tick"><input type="checkbox" bind:checked={useMic} onchange={look} />{t('live.useMic')}</label>
			{#if useMic}<div class="meter" aria-hidden="true"><span style:inline-size="{Math.round(level * 100)}%"></span></div>{/if}
			{#if useMic && mics.length > 1}
				<label class="pick">{t('live.micFrom')}
					<select bind:value={mic} onchange={look}>{#each mics as d (d.deviceId)}<option value={d.deviceId}>{d.label || d.deviceId.slice(0, 8)}</option>{/each}</select>
				</label>
			{/if}
			<label class="tick"><input type="checkbox" bind:checked={useCam} onchange={look} />{t('live.useCam')}</label>
			{#if useCam && cams.length > 1}
				<label class="pick">{t('live.camFrom')}
					<select bind:value={cam} onchange={look}>{#each cams as d (d.deviceId)}<option value={d.deviceId}>{d.label || d.deviceId.slice(0, 8)}</option>{/each}</select>
				</label>
			{/if}
		{/if}
		{#if voice !== null}
			<label class="tick"><input type="checkbox" checked={voice} onchange={onvoice} />{t('live.voice')}</label>
			<p class="hint">{t('live.voiceNote')}</p>
		{/if}
		<Button onclick={playNotes}>{t('live.test')}</Button>
		<Button tone="main" wide onclick={join}>{t('live.enter')}</Button>
	</div>
</Sheet>

<style>
	.check {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	video {
		width: 100%;
		max-height: 240px;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		background: #3e3c33;
		border-radius: var(--r-card);
		transform: scaleX(-1);
	}
	video.off {
		display: none;
	}
	.tick,
	.pick {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: var(--tap);
	}
	.tick input {
		width: 22px;
		height: 22px;
	}
	/* It moves when I speak: my microphone hears me. */
	.meter {
		block-size: 12px;
		overflow: hidden;
		border-radius: 6px;
		background: var(--sunk);
	}
	.meter span {
		display: block;
		block-size: 100%;
		border-radius: 6px;
		background: var(--f-econ);
	}
	.hint {
		margin: -6px 0 0;
		font-size: 13px;
		color: var(--muted);
	}
	.pick {
		flex-direction: column;
		align-items: stretch;
		gap: 4px;
	}
	select {
		min-height: var(--tap);
		font: inherit;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		padding-inline: 10px;
	}
	.denied {
		background: var(--guide-weak);
		border-radius: var(--r-card);
		padding: 4px 14px;
	}
</style>
