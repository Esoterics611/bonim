<!--
	Line up an attached recording: where in the file the guide pressed Go live. Then the marks,
	and every paragraph's place in the replay, line up with it. Works without a script as a time typed in.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { clock } from '#lib/app/lesson/replay.svelte.ts';

	let { cohortId, liveId, start }: { cohortId: string; liveId: string; start: number } = $props();
	let audio: HTMLAudioElement | undefined = $state();
	let at = $state(untrack(() => clock(Math.max(0, -start))));
	let src = $state('');
	onMount(async () => {
		const r = await fetch(`/api/recording/links?cohort=${cohortId}&live=${liveId}`).catch(() => null);
		if (r?.ok) src = ((await r.json()) as { sound: string | null }).sound ?? '';
	});
</script>

<p class="hint">{t('desk.recLineUpHint')}</p>
{#if src}
	<audio bind:this={audio} {src} controls preload="metadata"></audio>
	<button type="button" class="here" onclick={() => audio && (at = clock(audio.currentTime))}>{t('desk.recUseHere')}</button>
{/if}
<label class="field">
	<span>{t('desk.recLineUp')}</span>
	<input name="at" bind:value={at} inputmode="numeric" dir="ltr" required />
</label>

<style>
	.hint {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	audio {
		width: 100%;
	}
	.here,
	.field input {
		min-height: var(--tap);
		font: inherit;
		font-size: 16px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		padding: 0 12px;
	}
	.here {
		align-self: flex-start;
		font-weight: 600;
		cursor: pointer;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	.field input {
		max-width: 10rem;
		text-align: start;
	}
</style>
