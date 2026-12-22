<!--
	The replay bar (design/before/PagePhone.png): under the title, black, a yellow play button, what is
	playing, the place, the time. It stays at the top while the page scrolls under it.
	Under the bar: speed, the picture, the jump list, and keeping the sound on this device.
	The play button and the times are never mirrored in Hebrew.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { jumpList } from '#lib/domain/recording.ts';
	import type { LiveSession } from '#lib/domain/types.ts';
	import { clock, ReplayPlayer } from './replay.svelte.ts';
	import type { ReplayView } from './types.ts';

	let {
		view,
		cohortId,
		title,
		name,
		text,
		player = $bindable()
	}: { view: ReplayView; cohortId: string; title: string; name: (uid: string) => string; text: (blockId: string) => string; player?: ReplayPlayer | null } = $props();

	// Made once: the page makes a new player when the recording changes (LessonView keys it).
	const date = untrack(() => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long' }).format(new Date(view.live.startedAt ?? Date.now())));
	const p = untrack(() => new ReplayPlayer(view, cohortId, { title, artist: t('replay.session', { date }) }, { notLoading: t('replay.notLoading'), offline: t('app.offline') }));
	player = p;

	let audio: HTMLAudioElement | undefined = $state();
	let video: HTMLVideoElement | undefined = $state();
	let jumping = $state(false);
	// The bar stays at the top while the page scrolls: whatever the page scrolls to lands under it, not behind it.
	let height = $state(0);
	$effect(() => {
		const root = document.documentElement.style;
		root.scrollPaddingBlockStart = `${height + 12}px`;
		return () => root.removeProperty('scroll-padding-block-start');
	});
	onMount(() => {
		if (audio && video) p.bind(audio, video);
		return () => {
			audio?.pause();
			video?.pause();
		};
	});

	const done = $derived(p.total ? Math.min(100, (p.pos / p.total) * 100) : 0);
	const label = $derived(p.from ? t('replay.fromHere') : !p.playing && p.pos === 0 ? t('replay.tapParagraph') : t('replay.session', { date }));
	const jumps = $derived(p.ready ? jumpList(view.live as unknown as LiveSession) : []);

	async function keep() {
		try {
			await p.keep(location.pathname + location.search);
		} catch {
			toast(t('replay.keepFailed'), 'refused');
		}
	}
</script>

<section class="replay" aria-label={t('replay.player')} data-state={view.live.recording.state} data-live={view.live.id} bind:offsetHeight={height}>
	{#if !p.ready}
		<p class="making" role="status">{t('replay.making')}</p>
	{:else}
		<!-- svelte-ignore a11y_media_has_caption -->
		<video bind:this={video} class={{ shown: p.picture }} playsinline preload="auto" aria-label={t('replay.player')}></video>
		<audio bind:this={audio} preload="auto"></audio>
		<div class="bar">
			<button class="play" aria-label={p.playing ? t('replay.pause') : t('replay.play')} onclick={() => p.toggle()}>
				{#if p.playing}
					<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></svg>
				{:else}
					<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
				{/if}
			</button>
			<div class="mid">
				<span class="label" aria-live="polite">{label}</span>
				<span class="track"><span class="fill" style:width="{done}%"></span></span>
				<input
					class="seek"
					type="range"
					min="0"
					max={Math.floor(p.total)}
					step="1"
					value={Math.floor(p.pos)}
					aria-label={t('replay.place')}
					aria-valuetext={clock(p.pos)}
					oninput={(e) => p.seek(Number(e.currentTarget.value))}
				/>
			</div>
			<span class="time" dir="ltr">{clock(p.pos)}</span>
		</div>
		<div class="more">
			<button class="pill" aria-label="{t('replay.speed')} {p.speed}×" onclick={() => p.nextSpeed()}><span dir="ltr">{p.speed}×</span></button>
			{#if p.hasPicture}
				<button class="pill" aria-pressed={p.picture} onclick={() => p.setPicture(!p.picture)}>{p.picture ? t('replay.soundOnly') : t('replay.picture')}</button>
			{/if}
			{#if jumps.length}<button class="pill" onclick={() => (jumping = true)}>{t('replay.jump')}</button>{/if}
			{#if p.kept === 'yes'}
				<button class="pill kept" onclick={() => p.forget()}>{t('replay.kept')} · {t('replay.forget')}</button>
			{:else if typeof p.kept === 'number'}
				<span class="pill quiet" role="status">{t('replay.keeping', { pct: p.kept })}</span>
			{:else}
				<button class="pill" onclick={keep}>{t('replay.keep')}</button>
			{/if}
			{#if p.caughtUp}<span class="pill done">{t('replay.caughtUp')}</span>{/if}
		</div>
		{#if p.heard && !p.caughtUp}<p class="hint">{t('replay.writeOne')}</p>{/if}
		{#if p.problem}<p class="hint" role="status">{p.problem}</p>{/if}
	{/if}
</section>

<Sheet bind:open={jumping} title={t('replay.jump')} closeLabel={t('app.close')}>
	{#if jumping}
	<ol class="jumps">
		{#each jumps as j, i (i)}
			<li>
				<button
					class={['jump', j.kind]}
					onclick={() => {
						jumping = false;
						void p.play(j.at, j.kind === 'paragraph' ? j.blockId : null);
					}}
				>
					<span class="at" dir="ltr">{clock(j.at)}</span>
					<span class="what">
						{#if j.kind === 'paragraph'}{text(j.blockId)}{:else if j.kind === 'aloud'}{t('replay.aloud', { name: name(j.userId) })}{:else}{t('replay.screen')}{/if}
					</span>
				</button>
			</li>
		{/each}
	</ol>
	{/if}
</Sheet>

<style>
	/* The bar keeps the design's own colours, day and night. */
	.replay {
		position: sticky;
		inset-block-start: 0;
		z-index: 5;
		margin-block: 0 16px;
		background: #15131f;
		color: #fff;
	}
	.making {
		margin: 0;
		padding: 12px 20px;
		background: var(--ground);
		color: var(--ink);
	}
	video {
		display: none;
		width: 100%;
		max-height: 40vh;
		background: #000;
	}
	video.shown {
		display: block;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 20px;
	}
	.play {
		flex: none;
		width: var(--tap);
		height: var(--tap);
		border-radius: 50%;
		border: 0;
		background: #ffb300;
		color: #15131f;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.mid {
		flex: 1;
		min-width: 0;
		position: relative;
		display: flex;
		flex-direction: column;
	}
	.label {
		font-size: 14px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.track {
		display: block;
		height: 5px;
		background: #5c594d;
		border-radius: 3px;
		margin-block-start: 7px;
	}
	.fill {
		display: block;
		height: 100%;
		background: #ffb300;
		border-radius: 3px;
	}
	/* The whole middle is the place to tap or drag; the drawn bar shows where. */
	.seek {
		position: absolute;
		inset-inline: 0;
		inset-block: -6px;
		width: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.mid:has(.seek:focus-visible) .track {
		outline: 2px solid #ffb300;
		outline-offset: 3px;
	}
	.time {
		flex: none;
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 0 20px 10px;
	}
	.pill {
		min-height: 32px;
		padding: 0 12px;
		border: 1px solid #5c594d;
		border-radius: 16px;
		background: none;
		color: #fff;
		font: inherit;
		font-size: 13px;
		display: inline-flex;
		align-items: center;
		cursor: pointer;
		position: relative;
	}
	/* 32 px drawn, 44 px to touch. */
	button.pill::after {
		content: '';
		position: absolute;
		inset: -6px 0;
	}
	.pill[aria-pressed='true'],
	.pill.done {
		background: #ffb300;
		border-color: #ffb300;
		color: #15131f;
	}
	.pill.quiet {
		color: #ddd;
	}
	.hint {
		margin: 0;
		padding: 0 20px 10px;
		font-size: 13px;
		color: #eee;
	}
	.jumps {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.jump {
		display: flex;
		gap: 14px;
		width: 100%;
		min-height: var(--tap);
		padding: 10px 0;
		border: 0;
		border-block-end: 1px solid var(--rule);
		background: none;
		color: var(--ink);
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.at {
		flex: none;
		min-width: 52px;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
	}
	.what {
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.jump.aloud .what {
		color: var(--member);
	}
	@media (min-width: 1180px) {
		video {
			max-height: 50vh;
		}
	}
</style>
