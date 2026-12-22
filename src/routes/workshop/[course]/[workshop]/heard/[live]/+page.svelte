<!-- An evening heard by the page: tap a paragraph, hear the moment they spoke about it. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Replay from '#lib/app/lesson/Replay.svelte';
	import { clock, type ReplayPlayer } from '#lib/app/lesson/replay.svelte.ts';

	let { data }: PageProps = $props();
	let player = $state<ReplayPlayer | null>(null);
	const words = $derived(new Map(data.lessons.flatMap((l) => l.blocks.map((b) => [b.mark, b.html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)] as const))));
	const playing = $derived(player?.playing || player?.pos ? player.block : null);
</script>

<PlaceTitle title={t('ws.heardTitle')} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href={data.back}>{t('ws.backTo')}</a>
		<div><p class="kind">{t('ws.heardTitle')}</p><h1 dir="auto">{data.title}</h1></div>
		<p>{t('ws.heardHint')}</p>
		<Replay view={data.view} cohortId={data.cohortId} title={data.title} name={(uid) => data.names[uid] ?? ''} text={(id) => words.get(id) ?? ''} bind:player />
		{#each data.lessons as l (l.id)}
			<article class="white text" dir="auto">
				<h2>{l.title}</h2>
				{#each l.blocks as b (b.id)}
					{const at = $derived(player?.times.get(b.mark)?.[0])}
					<div class={['b', { on: playing === b.mark, has: at !== undefined }]}>
						{@html b.html}
						{#if at !== undefined}<button class="play" onclick={() => player?.play(at, b.mark)}>{t('replay.playFrom', { time: clock(at) })}</button>{/if}
					</div>
				{/each}
				<p><a href={l.href}>{t('ws.writeThere')}</a></p>
			</article>
		{/each}
	</div>
</div>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 33px;
		line-height: 1.05;
	}
	h2 {
		font-size: 22px;
	}
	.b {
		padding: 6px 10px;
		border-radius: 14px;
	}
	.has {
		border-inline-start: 5px solid var(--f);
	}
	.on {
		background: #ffebb0;
	}
	.play {
		min-block-size: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 700 15px var(--font-ui);
		text-decoration: underline;
		cursor: pointer;
	}
</style>
