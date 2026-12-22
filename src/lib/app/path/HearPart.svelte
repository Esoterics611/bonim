<!-- The guide on this try, from the lesson's recording: it starts where they spoke about it. -->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { clock } from '../lesson/replay.svelte.ts';
	let { cohortId, liveId, at }: { cohortId: string; liveId: string; at: number } = $props();
	let src = $state('');
	let busy = $state(false);
	async function open() {
		busy = true;
		const r = await working(fetch(`/api/recording/links?cohort=${cohortId}&live=${liveId}`)).catch(() => null);
		const got = r?.ok ? ((await r.json()) as { sound: string | null }) : null;
		busy = false;
		if (got?.sound) src = got.sound;
		else toast(t('app.offline'), 'refused');
	}
	const from = (el: HTMLAudioElement) => {
		el.addEventListener('loadedmetadata', () => (el.currentTime = at), { once: true });
	};
</script>

{#if src}<!-- svelte-ignore a11y_media_has_caption --><audio controls autoplay {src} aria-label={t('try.hear', { time: clock(at) })} {@attach from}></audio>
{:else}<button type="button" disabled={busy} onclick={open}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5Z" /></svg>{t('try.hear', { time: clock(at) })}</button>{/if}

<style>
	audio {
		inline-size: 100%;
		margin-block: 10px;
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-block-size: 46px;
		margin-block: 10px;
		padding-inline: 18px;
		border: 0;
		border-radius: 23px;
		background: var(--p-ground);
		color: var(--p-ink);
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
	path {
		fill: currentcolor;
	}
</style>
