<!--
	The wheel of 22 letters, in the member's hands (first lesson of חכמת הצירוף).
	Guess, then turn or fold, then see. Works with a finger, a mouse, and the slider under it by keyboard.
	Drawn by the server too, so it is there before any script runs.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut, cubicOut } from 'svelte/easing';
	import { t } from '#lib/app/i18n.ts';
	import type { Scene } from './index.ts';
	import { ALL, LETTERS, N, alone, angle, foldAngle, foldAt, found, pairs, partner, row } from './gates.ts';

	let { scene, key, ondone }: { scene: Scene; key: string; ondone?: (key: string) => void } = $props();

	const C = 220;
	const R = 172;
	const DISC = 200;
	const at = (deg: number, r: number) => {
		const a = ((deg - 90) * Math.PI) / 180;
		return { x: +(C + r * Math.cos(a)).toFixed(2), y: +(C + r * Math.sin(a)).toFixed(2) };
	};
	const spot = LETTERS.map((_, x) => at(angle(x), R));
	/** A line between two letters that stops short of both, so the letters stay clear. */
	const between = (a: number, b: number, gap = 21) => {
		const p = spot[a], q = spot[b];
		const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
		const g = Math.min(gap, d / 2 - 4) / d;
		return { x1: p.x + (q.x - p.x) * g, y1: p.y + (q.y - p.y) * g, x2: q.x - (q.x - p.x) * g, y2: q.y - (q.y - p.y) * g };
	};

	const inner = LETTERS.map((_, x) => at(angle(x), R - 33));

	let still = $state(false);
	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	const ms = (n: number) => (still ? 0 : n);

	/** The fold the wheel stands on. */
	let s = $state(11);
	/** The line's angle keeps growing past half a turn, so it never spins back the long way. */
	const line = new Tween(foldAngle(11), { duration: 320, easing: cubicOut });
	const ends = $derived({ a: at(line.current, DISC + 12), b: at(line.current + 180, DISC + 12) });
	function turn(to: number, jump = false) {
		const next = ((to % N) + N) % N;
		if (next === s) return;
		let d = foldAngle(next) - (((line.target % 180) + 180) % 180);
		if (d > 90) d -= 180;
		if (d < -90) d += 180;
		s = next;
		void line.set(line.target + d, { duration: ms(jump ? 0 : 320) });
	}

	const folds = $state<number[]>([]);
	const seen = $derived(new Set(folds));
	const total = $derived(found(seen));
	const keep = (f: number) => !seen.has(f) && folds.push(f);

	// ── Count: guess, then every gate draws itself ──────────────────────
	let guessed = $state<number | null>(null);
	const drawn = new Tween(0, { easing: cubicInOut });
	const every = LETTERS.flatMap((_, a) => LETTERS.slice(a + 1).map((_, i): [number, number] => [a, a + 1 + i]));
	function guess(n: number) {
		guessed = n;
		ondone?.(key);
		void drawn.set(ALL, { duration: ms(2600) });
	}

	// ── Fold: who does this letter land on? ─────────────────────────────
	let asked = $state(0);
	let told = $state<number | null>(null);
	const fold = new Tween(0, { easing: cubicInOut });
	let folding = $state(false);
	async function land(x: number) {
		if (folding || told !== null) return;
		folding = true;
		await fold.set(1, { duration: ms(900) });
		told = x;
		keep(s);
		folding = false;
	}
	async function again() {
		told = null;
		await fold.set(0, { duration: ms(420) });
		turn(s + 7);
		asked = (asked + 5) % N;
		if (partner(asked, s) === asked) asked = (asked + 1) % N;
	}

	// ── Alone: which two have nobody? ───────────────────────────────────
	let picked = $state<number[]>([]);
	const lone = $derived(alone(s));
	const right = $derived(picked.length === 2 && picked.every((x) => lone.includes(x)));

	// ── Mine: turn until your two letters meet ──────────────────────────
	const met = $derived(picked.length === 2 && partner(picked[0], s) === picked[1]);

	let touched = $state<number | null>(null);
	let running = $state(false);
	async function rest() {
		running = true;
		for (let i = 0; i < N; i++) {
			turn(s + 1);
			keep(s);
			await new Promise((r) => setTimeout(r, ms(150)));
		}
		running = false;
	}

	// A new paragraph sets a new scene. What was found stays found.
	$effect(() => {
		void key;
		untrack(() => {
			if (scene.s !== undefined) turn(scene.s);
			void fold.set(0, { duration: 0 });
			folding = false;
			told = null;
			picked = [];
			touched = null;
			asked = 0;
		});
	});

	const turns = $derived(['sums', 'all', 'code', 'mine'].includes(scene.mode));
	const chords = $derived(scene.mode === 'look' || scene.mode === 'count' || scene.mode === 'fold' || (scene.mode === 'mine' && !met) ? [] : pairs(s));
	const mates = $derived(scene.mode === 'alone' && !right ? [] : lone);
	const web = $derived(scene.mode === 'all' ? [...seen].flatMap((f) => pairs(f)) : []);

	function tapLetter(x: number) {
		if (scene.mode === 'fold') void land(x);
		else if (scene.mode === 'alone' || scene.mode === 'mine') {
			if (picked.includes(x)) picked = picked.filter((p) => p !== x);
			else picked = picked.length === 2 ? [x] : [...picked, x];
		} else touched = touched === x ? null : x;
	}
	const pressable = $derived(['sums', 'row', 'fold', 'alone', 'mine', 'code'].includes(scene.mode));

	// ── Turning by hand ─────────────────────────────────────────────────
	let svg: SVGSVGElement | undefined = $state();
	let held = $state(false);
	function drag(e: PointerEvent) {
		if (!held || !svg) return;
		const b = svg.getBoundingClientRect();
		const deg = (Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180) / Math.PI;
		const next = foldAt(deg);
		if (next !== s) {
			turn(next);
			keep(next);
		}
	}
	function grab(e: PointerEvent) {
		if (!turns || running) return;
		held = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		drag(e);
	}

	// Half a disc on one side of the line, for the fold.
	const half = $derived.by(() => {
		const a = at(line.current, DISC);
		const b = at(line.current + 180, DISC);
		return { over: `M${a.x} ${a.y}A${DISC} ${DISC} 0 0 1 ${b.x} ${b.y}Z`, under: `M${b.x} ${b.y}A${DISC} ${DISC} 0 0 1 ${a.x} ${a.y}Z` };
	});
	const side = (x: number) => {
		const d = (((angle(x) - line.target) % 360) + 360) % 360;
		return d < 0.01 || Math.abs(d - 180) < 0.01 || d > 359.99 ? 'line' : d < 180 ? 'over' : 'under';
	};
	const axis = $derived.by(() => {
		const a = (line.current * Math.PI) / 180;
		return `${Math.sin(a).toFixed(4)}, ${(-Math.cos(a)).toFixed(4)}, 0`;
	});
	const lifting = $derived(scene.mode === 'fold' && fold.current > 0);

	const L = (x: number) => LETTERS[x];
	const ask = $derived.by(() => {
		switch (scene.mode) {
			case 'look': return t('wheel.look');
			case 'count': return guessed === null ? t('wheel.count') : guessed === ALL ? t('wheel.count.right') : guessed > ALL ? t('wheel.count.twice') : t('wheel.count.few');
			case 'row': return t('wheel.row');
			case 'sums': return touched === null ? t('wheel.sums') : side(touched) === 'line' ? t('wheel.sums.alone', { a: L(touched) }) : t('wheel.sums.pair', { a: L(touched), b: L(partner(touched, s)) });
			case 'fold': return told === null ? t('wheel.fold', { a: L(asked) }) : told === partner(asked, s) ? t('wheel.fold.right', { a: L(asked), b: L(partner(asked, s)) }) : t('wheel.fold.wrong', { a: L(asked), b: L(partner(asked, s)) });
			case 'alone': return right ? t('wheel.alone.right') : picked.length === 2 ? t('wheel.alone.wrong') : t('wheel.alone');
			case 'all': return total === ALL ? t('wheel.all.done') : t('wheel.all');
			case 'code': return t('wheel.code');
			case 'mine': return picked.length < 2 ? t('wheel.mine') : met ? t('wheel.mine.met', { a: L(picked[0]), b: L(picked[1]), row: s + 1 }) : t('wheel.mine.turn', { a: L(picked[0]), b: L(picked[1]) });
		}
	});
	const sum = $derived.by(() => {
		if (scene.mode !== 'sums' || touched === null || side(touched) === 'line') return '';
		const b = partner(touched, s);
		const n = touched + b;
		return `${touched} + ${b} = ${n}${n >= N ? ` → ${n - N}` : ''}`;
	});
</script>

{#snippet letter(x: number, cls = '')}
	<text x={spot[x].x} y={spot[x].y} class={['l', cls]} text-anchor="middle" dominant-baseline="central">{L(x)}</text>
{/snippet}

<section class="wheel" aria-label={t('wheel.label')}>
	<p class="ask" aria-live="polite">{ask}</p>

	<div class="room"><div class="table">
		<svg bind:this={svg} viewBox="0 0 440 440" class={{ turns, held }} role="img" aria-label={`${t('wheel.rowName', { row: s + 1 })}: ${row(s).join(' ')}`} onpointerdown={grab} onpointermove={drag} onpointerup={() => (held = false)} onpointercancel={() => (held = false)}>
			<circle cx={C} cy={C} r={DISC} class="disc" />
			{#each web as [a, b] (`${a}-${b}`)}<line x1={spot[a].x} y1={spot[a].y} x2={spot[b].x} y2={spot[b].y} class="web" />{/each}
			{#if scene.mode === 'count'}
				{#each every.slice(0, Math.round(drawn.current)) as [a, b] (`${a}-${b}`)}<line x1={spot[a].x} y1={spot[a].y} x2={spot[b].x} y2={spot[b].y} class="gate" />{/each}
			{/if}
			{#key s}
				{#each chords as [a, b] (a)}
					<line {...between(a, b)} class={['chord', { hot: touched === a || touched === b }]} />
				{/each}
			{/key}
			{#if !['look', 'count', 'row'].includes(scene.mode)}
				<line x1={ends.a.x} y1={ends.a.y} x2={ends.b.x} y2={ends.b.y} class="axis" />
				{#if turns}<circle cx={ends.a.x} cy={ends.a.y} r="13" class="knob" /><circle cx={ends.b.x} cy={ends.b.y} r="13" class="knob" />{/if}
			{/if}
			{#if met}<line {...between(picked[0], picked[1])} class="chord hot" />{/if}
			{#each LETTERS as _, x (x)}
				<g class={['spot', { lone: mates.includes(x), on: picked.includes(x) || touched === x || (scene.mode === 'fold' && x === asked), hush: lifting && side(x) === 'over' }]}>
					<circle cx={spot[x].x} cy={spot[x].y} r="20" class="dot" />
					{@render letter(x)}
					{#if scene.mode === 'sums'}<text x={inner[x].x} y={inner[x].y} class="place" text-anchor="middle" dominant-baseline="central">{x}</text>{/if}
				</g>
			{/each}
		</svg>

		{#if lifting}
			<!-- The half that lifts, and its yellow back coming down on the letters it meets. -->
			<svg viewBox="0 0 440 440" class="flap" aria-hidden="true" style:transform="rotate3d({axis}, {fold.current * 180}deg)">
				<path d={half.over} class="front" />
				{#each LETTERS as _, x (x)}{#if side(x) === 'over'}{@render letter(x)}{/if}{/each}
			</svg>
			<svg viewBox="0 0 440 440" class="flap" aria-hidden="true" style:transform="rotate3d({axis}, {fold.current * 180 - 180}deg)">
				<path d={half.under} class="back" />
				{#each LETTERS as _, x (x)}{#if side(x) === 'under'}<text x={spot[x].x} y={spot[x].y} class="two" text-anchor="middle" dominant-baseline="central">{L(x) + L(partner(x, s))}</text>{/if}{/each}
			</svg>
		{/if}

		{#if pressable && !lifting}
			<!-- Real buttons over the letters: a finger, a keyboard and a screen reader all find them. -->
			{#each LETTERS as l, x (x)}
				<button type="button" class="hit" style:left="{(spot[x].x / 440) * 100}%" style:top="{(spot[x].y / 440) * 100}%" aria-pressed={picked.includes(x) || touched === x} aria-label={l} onclick={() => tapLetter(x)}></button>
			{/each}
		{/if}
		{#if scene.mode === 'count' && guessed !== null}<p class="big">{Math.round(drawn.current)}</p>{/if}
		{#if sum}<p class="sum" dir="ltr">{sum}</p>{/if}
	</div></div>

	<div class="foot">
		{#if scene.mode === 'count' && guessed === null}
			<div class="choices">{#each [44, 231, 462] as n (n)}<button type="button" onclick={() => guess(n)}>{n}</button>{/each}</div>
		{:else if scene.mode === 'fold' && told !== null}
			<button type="button" class="go" onclick={again}>{t('wheel.again')}</button>
		{:else if turns}
			<label class="turner">
				<span>{t('wheel.rowName', { row: s + 1 })}</span>
				<input type="range" min="0" max={N - 1} value={s} disabled={running} aria-label={t('wheel.turn')} oninput={(e) => (turn(+e.currentTarget.value), keep(s))} />
			</label>
		{/if}
		{#if ['row', 'code', 'all'].includes(scene.mode)}
			<p class={['row', { mono: scene.mode === 'code' }]}>{#each row(s) as g (g)}<span>{g}</span>{/each}</p>
		{/if}
		{#if scene.mode === 'all'}
			<div class="tally">
				<p><b>{total}</b> {t('wheel.of', { n: ALL })}</p>
				{#if total < ALL}<button type="button" class="go" disabled={running} onclick={rest}>{t('wheel.rest')}</button>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.wheel {
		--stage: #16150f;
		--cream: #f4f1e4;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		block-size: 100%;
		padding: 16px 16px 14px;
		background: var(--stage);
		color: var(--cream);
		font-family: var(--font-ui);
		user-select: none;
	}
	.ask {
		margin: 0;
		min-block-size: 2.5em;
		display: grid;
		place-items: center;
		text-align: center;
		text-wrap: balance;
		font-size: 17px;
		font-weight: 600;
		line-height: 1.25;
	}
	/* The wheel is the largest square the room allows. */
	.room {
		flex: 1 1 0;
		min-block-size: 0;
		inline-size: 100%;
		display: grid;
		place-items: center;
		container-type: size;
	}
	.table {
		position: relative;
		inline-size: min(94cqi, 94cqb, 620px);
		aspect-ratio: 1;
		perspective: 1100px;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		overflow: visible;
	}
	.turns {
		cursor: grab;
		touch-action: none;
	}
	.held {
		cursor: grabbing;
	}
	.disc {
		fill: #211f17;
		stroke: #3d3a2d;
	}
	.l {
		fill: var(--cream);
		font-family: var(--font-page);
		font-weight: 700;
		font-size: 27px;
	}
	.dot {
		fill: transparent;
		transition: fill var(--fast) var(--ease);
	}
	.on .dot {
		fill: #aeb8ff;
	}
	.on .l {
		fill: #16150f;
	}
	.lone .dot {
		fill: #ff8a7a;
	}
	.lone .l {
		fill: #16150f;
	}
	.hush {
		opacity: 0;
	}
	.place {
		fill: #b7b29d;
		font-size: 14px;
		font-weight: 600;
		paint-order: stroke;
		stroke: #211f17;
		stroke-width: 8px;
	}
	.web {
		stroke: #ffce1f;
		stroke-width: 0.8;
		opacity: 0.38;
	}
	.gate {
		stroke: #ffce1f;
		stroke-width: 0.9;
		opacity: 0.55;
	}
	.chord {
		stroke: #ffce1f;
		stroke-width: 3;
		stroke-linecap: round;
		animation: in 260ms var(--ease-out);
	}
	.chord.hot {
		stroke: #ffffff;
		stroke-width: 6;
	}
	@keyframes in {
		from {
			opacity: 0;
		}
	}
	.axis {
		stroke: #aeb8ff;
		stroke-width: 2.5;
		stroke-dasharray: 7 7;
	}
	.knob {
		fill: #aeb8ff;
		stroke: var(--stage);
		stroke-width: 4;
	}
	.flap {
		position: absolute;
		inset: 0;
		backface-visibility: hidden;
		pointer-events: none;
	}
	.front {
		fill: #2d2a1f;
	}
	.back {
		fill: #ffce1f;
	}
	.two {
		fill: #16150f;
		font-family: var(--font-page);
		font-weight: 700;
		font-size: 25px;
	}
	.hit {
		position: absolute;
		inline-size: max(11.5%, 36px);
		aspect-ratio: 1;
		translate: -50% -50%;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;
	}
	.hit:focus-visible {
		outline: 3px solid #aeb8ff;
	}
	@media (hover: hover) {
		.hit:hover {
			background: rgb(174 184 255 / 0.22);
		}
	}
	.big,
	.sum {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: auto;
		inline-size: fit-content;
		block-size: fit-content;
		padding: 2px 18px;
		border-radius: 14px;
		background: var(--stage);
		pointer-events: none;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.big {
		font-size: 60px;
		color: #ffce1f;
	}
	.sum {
		font-size: 24px;
	}
	.foot {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		inline-size: 100%;
		min-block-size: 48px;
	}
	.choices {
		display: flex;
		gap: 10px;
	}
	button:not(.hit) {
		min-block-size: var(--tap);
		padding: 0 22px;
		border: 0;
		border-radius: var(--r-pill);
		background: var(--cream);
		color: #16150f;
		font: inherit;
		font-size: 17px;
		font-weight: 700;
		cursor: pointer;
	}
	button.go {
		background: #ffce1f;
	}
	button:disabled {
		opacity: 0.5;
	}
	.turner {
		display: flex;
		align-items: center;
		gap: 14px;
		inline-size: min(100%, 420px);
		font-size: 15px;
		font-weight: 600;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.turner input {
		flex: 1;
		min-inline-size: 0;
		block-size: 32px;
		accent-color: #ffce1f;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 2px 12px;
		margin: 0;
		font-family: var(--font-page);
		font-size: 20px;
		font-weight: 700;
		line-height: 1.3;
	}
	.row.mono {
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 16px;
		font-weight: 500;
		color: #ffe37a;
	}
	.tally {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.tally p {
		margin: 0;
		font-size: 15px;
	}
	.tally b {
		font-size: 26px;
		color: #ffce1f;
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 1180px) {
		.wheel {
			padding: 28px 24px 24px;
		}
		.ask {
			font-size: 23px;
			max-inline-size: 24em;
		}
		.foot {
			min-block-size: 112px;
			justify-content: flex-start;
		}
	}
	@media (max-width: 759px) {
		.row:not(.mono):not(:last-child) {
			display: none;
		}
		.wheel {
			gap: 4px;
			padding: 10px 12px 8px;
		}
		.ask {
			font-size: 15.5px;
			min-block-size: 2.4em;
		}
		.row {
			font-size: 16px;
			gap: 0 9px;
		}
		.row.mono {
			font-size: 13.5px;
		}
		.big {
			font-size: 42px;
		}
		.foot {
			gap: 4px;
			min-block-size: 44px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.chord {
			animation: none;
		}
	}
</style>
