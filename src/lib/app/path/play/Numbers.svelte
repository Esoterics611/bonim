<!-- numbers: people on a line, one of them moves. design/path/try.png -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { below, mean, median, rowsOf, short, type Numbers } from '#lib/domain/play.ts';
	import Result from './Result.svelte';

	let { play }: { play: Numbers } = $props();
	// svelte-ignore state_referenced_locally
	let v = $state(play.move);
	const id = $props.id();
	// Moved before the script arrived, on a slow connection: take it from where the hand left it.
	const early = typeof document === 'undefined' ? null : (document.getElementById(id) as HTMLInputElement | null)?.valueAsNumber;
	onMount(() => {
		if (early !== null && early !== undefined && Number.isFinite(early)) v = early;
	});

	const W = 326;
	const LINE = 150;
	const least = $derived(Math.min(play.from, ...play.values));
	const most = $derived(Math.max(play.to, ...play.values));
	const x = (n: number) => 22 + ((n - least) * (W - 38)) / (most - least);
	const rows = $derived(rowsOf(play.values.map(x), 10.8));
	/** The one that moves stands above whoever is under it. */
	const up = $derived(Math.min(LINE - 72, ...play.values.map((n, i) => (Math.abs(x(n) - x(v)) < 15 ? LINE - 56 - rows[i] * 22 : LINE))));
	const all = $derived([...play.values, v]);
	const avg = $derived(mean(all));
	const mid = $derived(median(all));
	const shows = (s: Numbers['show'][number]) => play.show.includes(s);
	// The large number: how many are below when that is asked, or the first of what is shown.
	const big = $derived(
		shows('below')
			? { n: String(below(all, avg)), text: t('try.below', { of: all.length }) }
			: play.show[0] === 'median'
				? { n: short(mid), text: t('try.median') }
				: { n: short(avg), text: t('try.mean') }
	);
	/** A label stays inside the drawing. */
	const beside = (at: number, room: number) => (at + room > W ? { x: at - 8, anchor: 'end' as const } : { x: at + 8, anchor: 'start' as const });
	const midAt = $derived(beside(x(mid), 90));
	const avgAt = $derived(beside(x(avg) + 14, 110));
</script>

<div class="card">
	<svg viewBox="0 0 {W} 202" direction="ltr" aria-hidden="true" focusable="false">
		{#each play.values as n, i (i)}<rect x={x(n) - 6.5} y={LINE - 24 - rows[i] * 22} width="13" height="20" rx="6.5" class="person" />{/each}
		<rect x={x(v) - 7.5} y={up} width="15" height="24" rx="7.5" class="mover" />
		<text x={Math.min(W - 12, Math.max(12, x(v)))} y={up - 10} text-anchor="middle" class="moverText">{v}</text>
		{#if shows('median')}
			<path d="M{x(mid)} 4V{LINE - 4}" class="mid" />
			<text x={midAt.x} y="16" text-anchor={midAt.anchor} class="midText">{t('try.medianAt', { n: short(mid) })}</text>
		{/if}
		<rect x="0" y={LINE - 4} width={W} height="4" class="line" />
		{#if shows('mean')}
			<path d="M{x(avg)} {LINE + 2}l15 22h-30z" class="line" />
			<text x={avgAt.x} y={LINE + 42} text-anchor={avgAt.anchor} class="avgText">{t('try.meanAt', { n: short(avg) })}</text>
		{/if}
	</svg>
	<label for={id}>{play.label}</label>
	<input {id} type="range" min={play.from} max={play.to} step="1" bind:value={v} dir="ltr" />
</div>
<Result n={big.n} text={big.text} note={play.note} />

<style>
	.card {
		padding: 18px 8px 10px;
		border-radius: 26px;
		background: var(--p-ground);
	}
	svg {
		display: block;
		inline-size: 100%;
		max-inline-size: 420px;
		margin-inline: auto;
	}
	.person {
		fill: var(--f);
	}
	.mover {
		fill: var(--f-phys);
	}
	.line {
		fill: var(--p-ink);
	}
	.mid {
		stroke: var(--f-econ-ink);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	text {
		font-size: 15px;
		font-weight: 700;
	}
	.moverText {
		fill: var(--f-phys-ink);
	}
	.midText {
		fill: var(--f-econ-ink);
		font-size: 14.5px;
	}
	.avgText {
		fill: var(--p-ink);
		font-size: 17px;
		font-weight: 900;
	}
	label {
		display: block;
		padding-inline: 12px;
		font-size: 15px;
		font-weight: 500;
	}
	input {
		display: block;
		box-sizing: border-box;
		inline-size: calc(100% - 24px);
		block-size: 44px;
		margin: 0 12px;
		accent-color: var(--f-phys);
	}
</style>
