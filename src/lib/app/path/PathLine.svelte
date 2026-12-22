<!--
	The path, climbing (phone). The drawing is decoration; the real thing is the ordered list of
	links laid over it, whose words are the drawing's own labels. Complete with no script.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Stop } from '#lib/domain/path.ts';
	import { drawUp, PHONE, type Mark } from './draw.ts';

	type Shown = Stop & { href?: string; note?: string };
	let {
		stops,
		faces = [],
		first = false,
		away = false,
		bend
	}: {
		stops: Shown[];
		faces?: string[];
		first?: boolean;
		away?: boolean;
		/** Changing direction: workshops ahead are picked or dragged, and nothing is a link. */
		bend?: { picked?: string; pick: (key: string) => void; drag: (key: string, over: string) => void };
	} = $props();

	let stage: HTMLElement | undefined = $state();
	let dragging = $state('');
	let moved = false; // a drag is not also a press
	const moves = (s: Stop) => !!bend && s.state === 'next' && s.kind !== 'try';
	/** With a mouse: a workshop dragged past another takes its place, and the path redraws. */
	function dragged(e: PointerEvent, key: string) {
		if (dragging !== key || !stage) return;
		const y = e.clientY - stage.getBoundingClientRect().top - d.nowY;
		const all = d.marks.filter((m) => moves(m.stop));
		const over = all.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));
		if (over.stop.key === key) return;
		moved = true;
		bend!.drag(key, over.stop.key);
	}

	const d = $derived(drawUp(stops));
	// The line turns to the side of the tag: the tag steps aside.
	const turns = $derived((d.marks[d.marks.findIndex((m) => m.stop.state === 'now') + 1]?.x ?? 0) > PHONE.lanes[1]);
	const said = (s: Stop) => t(`path.${s.state}` as Key);
	const field = (s: Stop) => t(`field.${s.field}` as Key);
</script>

{#snippet words(m: Mark)}
	{const s = $derived(m.stop as Shown)}
	<span class="hit"></span>
	<span class="sr">{said(s)}: {s.kind === 'try' || s.kind === 'step' ? '' : `${t(`path.kind.${s.kind}`)}, `}{field(s)}. {#if !m.label || m.label.text !== s.title}{s.title}{/if}</span>
	{#if m.label}
		<span class={['label', m.side, s.kind]} style:width="{m.label.width}px" style:top="{m.label.dy}px">
			<span class="name" dir="auto">{s.kind === 'workshop' && s.state === 'next' ? t('path.workshop', { title: m.label.text }) : m.label.text}</span>
			{#if s.note}<span class="note">{s.note}</span>{/if}
		</span>
	{/if}
{/snippet}

<div class={['stage', { bending: !!bend }]} bind:this={stage} style:height="{d.height}px" style:--now="{d.nowY}px">
	<div class={['dots', { none: !!bend }]} id="now" aria-hidden="true"></div>
	<svg width={PHONE.width} height="1" aria-hidden="true" focusable="false">
		{#each d.lines as l (l.key)}
			<path d={l.d} style:d="path('{l.d}')" fill="none" stroke-width={PHONE.line} stroke-linecap="round" style:stroke="var(--f-{l.field}{l.ahead ? '-pale' : ''})" />
		{/each}
		{#each d.marks as m (m.stop.key)}
			{const s = $derived(m.stop)}
			<g style:transform="translate({m.x}px, {m.y}px)" style:--f="var(--f-{s.field})" style:--on="var(--f-{s.field}-on)" style:--pale="var(--f-{s.field}-pale)">
				{#if s.state === 'now'}
					<circle r="32.3" class="halo" />
					{#if away}
						<circle r="19" class="ring" />
						<path d="M-5 -7V7M5 -7V7" class="bars" />
					{:else}
						<circle r="21.2" class="full" />
						{#if s.act === 'rest'}<circle r="6" class="on" />{:else}<path d="M6.8 -8.5v17l-14.4 -8.5Z" class="on" />{/if}
					{/if}
				{:else if s.kind === 'try'}
					{#if s.state === 'past'}
						<circle r="17" class="full" />
						<path d="M-6.5 0l4.8 5.1 8.5 -9.9" class="tick" />
					{:else}<circle r="15" class="ring" />{/if}
				{:else if s.kind === 'lab'}
					<rect x="-28" y="-33" width="56" height="66" rx="28" class={['cap', { full: s.state === 'past' }]} stroke-dasharray={s.state === 'past' ? undefined : '7 6'} />
				{:else}
					<rect x="-21.2" y="-41" width="42.4" height="82" rx="21.2" class={['cap', { full: s.state === 'past' && !s.left }]} stroke-dasharray={first ? '7 6' : undefined} />
					<!-- Got up from: it stays half filled. -->
					{#if s.left}<path d="M-21.2 0H21.2V19.8A21.2 21.2 0 0 1 -21.2 19.8Z" class="full" />{/if}
				{/if}
			</g>
		{/each}
	</svg>

	<ol aria-label={t('path.list')}>
		{#each d.marks as m (m.stop.key)}
			{const s = $derived(m.stop as Shown)}
			<li style:inset-inline-start="{PHONE.width - m.x}px" style:top="calc(var(--now) + {m.y}px)" aria-current={s.state === 'now' ? 'step' : undefined}>
				{#if moves(s)}
					<button
						type="button"
						data-kind={s.kind}
						aria-pressed={bend!.picked === s.key}
						class={{ dragging: dragging === s.key }}
						onclick={() => !moved && bend!.pick(s.key)}
						onpointerdown={(e) => {
							moved = false;
							if (e.pointerType !== 'mouse') return;
							dragging = s.key;
							e.currentTarget.setPointerCapture(e.pointerId);
						}}
						onpointermove={(e) => dragged(e, s.key)}
						onpointerup={() => (dragging = '')}
						onpointercancel={() => (dragging = '')}>{@render words(m)}</button
					>
				{:else if bend || !s.href}
					<span class="still" data-kind={s.kind}>{@render words(m)}</span>
				{:else}
					<a href={s.href} data-kind={s.kind}>{@render words(m)}</a>
				{/if}
			</li>
		{/each}
	</ol>

	{#if !away && !bend}<b class={['tag', { far: turns }]} aria-hidden="true">{t('path.now')}</b>{/if}
	{#if faces.length}
		<a class="faces" href="/here" aria-label={t('path.alsoHere', { names: faces.join(', ') })}>
			<span class="heads" aria-hidden="true">
				{#each faces.slice(0, 3) as name, i (i)}<span class="face" style:--f="var(--f-{(['stat', 'econ', 'hist'] as const)[i]})">{[...name][0]}</span>{/each}
			</span>
			<span aria-hidden="true">{t('path.also')}</span>
		</a>
	{/if}
</div>

<style>
	.stage {
		position: relative;
		inline-size: 390px;
		/* Narrower or wider than the drawing: it stays in the middle, and only the dots reach the edges. */
		margin-inline: calc(50% - 195px);
		/* A short future: now still stands a little below the middle. */
		margin-block-start: max(0px, calc(53.5dvh - 110px - var(--now)));
	}
	svg {
		/* The drawing's middle is now. */
		position: absolute;
		inset-inline: 0;
		inset-block-start: var(--now);
		display: block;
		max-inline-size: none;
		overflow: visible;
	}
	/* Bending: the stops slide along (260 ms). Off under reduced motion, in layout.css. */
	.bending svg :is(g, path),
	.bending li {
		transition:
			transform 260ms var(--ease),
			d 260ms var(--ease),
			inset-inline-start 260ms var(--ease),
			top 260ms var(--ease);
	}
	.dots {
		position: absolute;
		inset-block-start: calc(var(--now) - 1px);
		inset-inline-start: calc(195px - 50vw);
		inline-size: 100vw;
		block-size: 2px;
	}
	/* The dots stop short of the circle, as in home.png; the path itself runs through. */
	.dots::before,
	.dots::after {
		content: '';
		position: absolute;
		inset-block: 0;
		left: 0;
		inline-size: calc(50vw - 73px);
		background: repeating-linear-gradient(to left, var(--p-ink) 0 2px, transparent 2px 8px);
	}
	.dots::after {
		left: calc(50vw + 39px);
		inline-size: calc(50vw - 39px);
	}
	.halo {
		fill: var(--pale);
	}
	.full {
		fill: var(--f);
	}
	.on {
		fill: var(--on);
	}
	.ring {
		fill: var(--p-ground);
		stroke: var(--f);
		stroke-width: 4.1;
	}
	.bars {
		stroke: var(--p-ink);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.tick {
		fill: none;
		stroke: var(--on);
		stroke-width: 2.9;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cap {
		fill: var(--p-ground);
		stroke: var(--f);
		stroke-width: 4.4;
	}
	.cap.full {
		fill: var(--f);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		position: absolute;
	}
	li button {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
	}
	li button[aria-pressed='true'] .hit {
		outline: 3px solid var(--p-ink);
		outline-offset: 5px;
	}
	@media (hover: hover) {
		li button {
			cursor: grab;
		}
		li button.dragging {
			cursor: grabbing;
		}
	}
	li :is(a, button, .still) {
		color: var(--p-ink);
		text-decoration: none;
	}
	.hit {
		position: absolute;
		inset: -22px;
		inline-size: 44px;
		block-size: 44px;
		border-radius: 22px;
	}
	/* Tries stand 42 px apart: the targets touch and never overlap. */
	[data-kind='try'] .hit {
		inset-block-start: -21px;
		block-size: 42px;
	}
	[data-kind='workshop'] .hit,
	[data-kind='lab'] .hit {
		inset-block-start: -43px;
		block-size: 86px;
	}
	li :is(a, button):focus-visible {
		outline: none;
	}
	li :is(a, button):focus-visible .hit {
		outline: 3px solid var(--p-ink);
		outline-offset: 3px;
	}
	.sr {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.label {
		position: absolute;
		transform: translateY(-50%);
		font-size: 15px;
		font-weight: 500;
		line-height: 1.15;
		text-wrap: balance;
	}
	.label.left {
		right: 34px;
		text-align: right;
	}
	.label.lab.left {
		right: 42px;
	}
	.label.right {
		left: 34px;
		text-align: left;
	}
	.label.lab.right {
		left: 42px;
	}
	.name {
		display: block;
	}
	.workshop .name {
		font-size: 17px;
		font-weight: 700;
	}
	.lab .name {
		font-size: 16px;
		font-weight: 700;
	}
	.note {
		display: block;
		margin-block-start: 3px;
		font-size: 14.5px;
		font-weight: 400;
	}
	.tag {
		position: absolute;
		left: 238px;
		top: calc(var(--now) - 29px);
		padding: 3px 10px;
		border-radius: 12px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font-size: 15px;
		line-height: 1.2;
	}
	.tag.far {
		left: 318px;
	}
	.dots.none {
		visibility: hidden;
	}
	.faces {
		position: absolute;
		left: 8px;
		top: calc(var(--now) + 2px);
		min-block-size: 44px;
		padding-inline: 8px;
		display: flex;
		align-items: center;
		gap: 9px;
		color: var(--p-ink);
		font-size: 14.5px;
		font-weight: 500;
		text-decoration: none;
	}
	.heads {
		display: flex;
	}
	.face {
		display: grid;
		place-items: center;
		inline-size: 28px;
		block-size: 28px;
		border-radius: 50%;
		background: var(--f);
		color: #ffffff;
		font-size: 12px;
		font-weight: 700;
		box-shadow: 0 0 0 2.5px var(--p-ground);
	}
	.face + .face {
		margin-inline-start: -7px;
	}
</style>
