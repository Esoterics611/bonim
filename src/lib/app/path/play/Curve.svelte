<!-- curve: one dial, and the curve it draws. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { curveAt, short, type Curve } from '#lib/domain/play.ts';
	import Result from './Result.svelte';

	let { play }: { play: Curve } = $props();
	// svelte-ignore state_referenced_locally
	let d = $state(play.start);
	const id = $props.id();
	// Moved before the script arrived, on a slow connection: take it from where the hand left it.
	const early = typeof document === 'undefined' ? null : (document.getElementById(id) as HTMLInputElement | null)?.valueAsNumber;
	onMount(() => {
		if (early !== null && early !== undefined && Number.isFinite(early)) d = early;
	});
	const W = 326;
	const H = 190;
	const X = (x: number) => 30 + (x / play.x) * (W - 40);
	const Y = (y: number) => H - 26 - (y / play.y) * (H - 40);
	const now = $derived(curveAt(play, d));
	// Inside the drawing only: a curve that leaves it is cut at its edge.
	const line = $derived(
		now.points
			.filter((p) => p.y >= -play.y * 0.01 && p.y <= play.y)
			.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(Math.max(0, p.y)).toFixed(1)}`)
			.join('')
	);
	const mark = $derived(play.show === 'reach' ? { x: now.shown, y: 0 } : now.points.reduce((a, b) => (b.y > a.y ? b : a), now.points[0]));
</script>

<div class="card">
	<svg viewBox="0 0 {W} {H}" direction="ltr" aria-hidden="true" focusable="false">
		<path d="M30 8V{H - 26}H{W - 8}" class="axes" />
		<text x="34" y="16">{play.yLabel}</text>
		<text x="34" y={H - 8}>{play.xLabel}</text>
		<text x="26" y={Y(0) + 4} text-anchor="end">0</text>
		<text x="26" y={Y(play.y) + 8} text-anchor="end">{short(play.y)}</text>
		<text x={X(play.x)} y={H - 8} text-anchor="end">{short(play.x)}</text>
		<path d={line} class="curve" />
		{#if play.show !== 'end' && mark}<circle cx={X(Math.min(play.x, mark.x))} cy={Y(Math.min(play.y, Math.max(0, mark.y)))} r="8" class="dot" />{/if}
	</svg>
	<label for={id}>{play.dial}: <b dir="ltr">{short(d)}</b></label>
	<input {id} type="range" min={play.from} max={play.to} step={play.step} bind:value={d} dir="ltr" />
</div>
<Result n={short(now.shown)} text={play.result} note={play.note} />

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
	.axes {
		fill: none;
		stroke: var(--p-ink);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.curve {
		fill: none;
		stroke: var(--f);
		stroke-width: 6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dot {
		fill: var(--p-ground);
		stroke: var(--p-ink);
		stroke-width: 4;
	}
	text {
		fill: var(--p-ink);
		font-size: 14px;
		font-weight: 500;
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
		accent-color: var(--f);
	}
</style>
