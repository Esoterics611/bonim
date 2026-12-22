<!--
	Ten people on a plank (statistics, lesson 2). Move a person: the plank tips, and the average
	slides to where it balances again. The median stays with the middle person.
	Circles move with a finger, a mouse, or the arrow keys.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut, cubicOut } from 'svelte/easing';
	import { t } from '#lib/app/i18n.ts';
	import type { Scene } from './index.ts';
	import { PAY, TOP, below, mean, median, stack } from './spread.ts';
	import './stage.css';

	let { scene, key, ondone }: { scene: Scene; key: string; ondone?: (key: string) => void } = $props();

	const W = 600;
	const FLOOR = 292;
	const SIZE = 30;
	const X = (v: number) => 30 + (v * (W - 60)) / TOP;

	let still = $state(false);
	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	const ms = (n: number) => (still ? 0 : n);

	let pay = $state([...PAY]);
	const avg = $derived(mean(pay));
	const mid = $derived(median(pay));
	const xs = $derived(pay.map(X));
	const ups = $derived(stack(xs, SIZE));
	/** The support runs after the average; until it arrives, the plank leans. */
	const support = new Tween(12, { easing: cubicInOut });
	const lean = $derived(Math.max(-9, Math.min(9, (avg - support.current) * 2.4)));
	const settle = (d = 650) => support.set(avg, { duration: ms(d) });

	const lift = new Tween(18, { easing: cubicOut });
	$effect(() => {
		if (raising) pay[9] = lift.current;
	});
	let raising = $state(false);
	let guessed = $state<number | null>(null);
	async function guess(n: number) {
		guessed = n;
		raising = true;
		await lift.set(60, { duration: ms(900) });
		pay[9] = 60;
		raising = false;
		await settle(1100);
		ondone?.(key);
	}

	const start = $derived(scene.mode === 'middle' || scene.mode === 'order');
	const moved = $derived(pay.filter((p, i) => p !== PAY[i]).length);
	const goal = $derived(scene.mode === 'pull' ? avg >= 19.95 : scene.mode === 'order' ? mid >= 14 : false);

	$effect(() => {
		void key;
		untrack(() => {
			held = null;
			if (scene.mode === 'look' || scene.mode === 'even' || scene.mode === 'jump' || scene.mode === 'pull' || start) {
				if (scene.mode === 'jump' && guessed !== null) pay = [...PAY.slice(0, 9), 60];
				else pay = [...PAY];
			}
			void settle(350);
		});
	});

	const hands = $derived(['even', 'pull', 'middle', 'order', 'free'].includes(scene.mode) || (scene.mode === 'jump' && guessed !== null && !raising));
	let svg: SVGSVGElement | undefined = $state();
	let held = $state<number | null>(null);
	const put = (i: number, v: number) => {
		pay[i] = Math.max(0, Math.min(TOP - 2, Math.round(v)));
		void settle();
	};
	function move(e: PointerEvent) {
		if (held === null || !svg) return;
		const b = svg.getBoundingClientRect();
		put(held, ((((e.clientX - b.left) / b.width) * W - 30) * TOP) / (W - 60));
	}
	function keys(e: KeyboardEvent, i: number) {
		const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
		if (!d || !hands) return;
		e.preventDefault();
		put(i, pay[i] + d);
	}

	const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
	const showMid = $derived(['middle', 'order', 'free'].includes(scene.mode));
	const showAvg = $derived(scene.mode !== 'look');
	const ask = $derived.by(() => {
		switch (scene.mode) {
			case 'look': return t('plank.look');
			case 'even': return t('plank.even');
			case 'jump': return guessed === null ? t('plank.jump') : raising ? '' : guessed === 16 ? t('plank.jump.right') : guessed < 16 ? t('plank.jump.low') : t('plank.jump.high');
			case 'pull': return goal ? t(moved === 1 ? 'plank.pull.one' : 'plank.pull.many', { n: below(pay, avg) }) : t('plank.pull');
			case 'middle': return t('plank.middle');
			case 'order': return goal ? t('plank.order.done', { n: moved }) : t('plank.order');
			default: return t('plank.free');
		}
	});
</script>

<section class="play-stage" aria-label={t('plank.label')}>
	<p class="play-ask" aria-live="polite">{ask}</p>

	<div class="play-room">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<svg bind:this={svg} viewBox="0 0 {W} 400" onpointermove={move} onpointerup={() => (held = null)} onpointercancel={() => (held = null)}>
			{#if showMid}
				<line x1={X(mid)} x2={X(mid)} y1="58" y2={FLOOR} class="mid" />
				<text x={X(mid)} y="44" class="tag midtag" text-anchor="middle">{t('plank.median', { n: n1(mid) })}</text>
			{/if}
			<g style:transform="rotate({lean}deg)" style:transform-origin="{X(support.current)}px {FLOOR}px">
				<line x1="14" x2={W - 14} y1={FLOOR + 5} y2={FLOOR + 5} class="plank" />
				{#each [0, 10, 20, 30, 40, 50, 60] as v (v)}
					<line x1={X(v)} x2={X(v)} y1={FLOOR + 1} y2={FLOOR + 9} class="tick" />
				{/each}
				{#each pay as p, i (i)}
					<circle
						cx={xs[i]}
						cy={FLOOR - 1 - SIZE / 2 - ups[i]}
						r={SIZE / 2 - 1.5}
						class={['man', { hands, held: held === i, far: showAvg && p > avg }]}
						role="slider"
						tabindex={hands ? 0 : -1}
						aria-label={t('plank.person', { n: i + 1 })}
						aria-valuemin="0"
						aria-valuemax={TOP - 2}
						aria-valuenow={Math.round(p)}
						onkeydown={(e) => keys(e, i)}
						onpointerdown={(e) => {
							if (!hands) return;
							held = i;
							svg?.setPointerCapture(e.pointerId);
						}}
					/>
				{/each}
			</g>
			{#each [0, 20, 40, 60] as v (v)}<text x={X(v)} y={FLOOR + 96} class="num" text-anchor="middle">{v}</text>{/each}
			{#if showAvg}
				<path d="M{X(support.current)} {FLOOR + 9}l24 40h-48z" class="support" />
				<text x={Math.max(70, X(support.current))} y={FLOOR + 72} class="tag" text-anchor="middle">{t('plank.mean', { n: n1(support.current) })}</text>
			{/if}
		</svg>
	</div>

	<div class="play-foot">
		{#if scene.mode === 'jump' && guessed === null}
			<div class="play-choices">{#each [12, 16, 36] as n (n)}<button type="button" onclick={() => guess(n)}>{n}</button>{/each}</div>
		{:else if hands && moved}
			<button type="button" class="play-quiet" onclick={() => ((pay = [...PAY]), void settle())}>{t('plank.reset')}</button>
		{/if}
	</div>
</section>

<style>
	svg {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		touch-action: pan-y;
	}
	.plank {
		stroke: #f4f1e4;
		stroke-width: 9;
		stroke-linecap: round;
	}
	.tick {
		stroke: #16150f;
		stroke-width: 2;
	}
	.man {
		fill: #f4f1e4;
		transition: fill 200ms;
	}
	.man.far {
		fill: #ffce1f;
	}
	.man.hands {
		cursor: grab;
		touch-action: none;
	}
	.man.held {
		cursor: grabbing;
		stroke: #aeb8ff;
		stroke-width: 5;
	}
	.man:focus-visible {
		outline: none;
		stroke: #aeb8ff;
		stroke-width: 5;
	}
	.support {
		fill: #ffce1f;
	}
	.tag {
		fill: #ffce1f;
		font-size: 21px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.mid {
		stroke: #aeb8ff;
		stroke-width: 3;
		stroke-dasharray: 7 7;
	}
	.midtag {
		fill: #aeb8ff;
	}
	.num {
		fill: #b7b29d;
		font-size: 17px;
	}
</style>
