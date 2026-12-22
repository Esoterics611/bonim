<!--
	The path lying down, for a computer: right is behind, left is ahead, a band for each field, and
	my partner's thin line across it. As on the phone, the links laid over the drawing are the real thing.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Field } from '#lib/domain/types.ts';
	import type { Stop } from '#lib/domain/path.ts';
	import { drawAcross, drawTheirs, WIDE, type TheirStop } from './draw.ts';
	import { fieldName } from './words.ts';

	type Shown = Stop & { href?: string; note?: string };
	let { stops, bands, theirs = null, away = false, first = false }: { stops: Shown[]; bands: Field[]; theirs?: TheirStop[] | null; away?: boolean; first?: boolean } = $props();
	const d = $derived(drawAcross(stops, bands));
	const line = $derived(theirs ? drawTheirs(theirs, d) : null);

	// Opens with now in the middle, when the path is wider than the screen.
	let box: HTMLElement | undefined = $state();
	$effect(() => {
		void d.reach;
		if (!box) return;
		const el = box;
		// Whenever it gets its size: at first, or when the window grows into this layout.
		const seen = new ResizeObserver(() => (el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2));
		seen.observe(el);
		return () => seen.disconnect();
	});
</script>

<!-- A path of one course has one band: it gets room of its own around the line. -->
<div class="map" style:height="{d.height}px" style:--room="{Math.max(0, 3 - d.bands.length) * 48}px">
	<div class="bands" aria-hidden="true">
		{#each d.bands as f (f)}<div style:--pale="var(--f-{f}-pale)" style:color="var(--f-{f}-ink)"><b>{fieldName(f)}</b></div>{/each}
	</div>
	<!-- Left to right only for the scrolling: now is in the middle either way. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" dir="ltr" bind:this={box} tabindex="0" role="region" aria-label={t('path.list')}>
		<div class="inner" style:min-width="{2 * d.reach}px">
			<svg width="1" height={d.height} aria-hidden="true" focusable="false">
				<path d="M0 {-Math.max(0, 3 - d.bands.length) * 48}V{d.height + Math.max(0, 3 - d.bands.length) * 48}" class="now-line" />
				{#if line}
					<path d={line.d} class="theirs" />
					{#each line.dots as p, i (i)}<circle cx={p.x} cy={p.y} r="8" class="their-dot" />{/each}
				{/if}
				{#each d.lines as l (l.key)}<path d={l.d} fill="none" stroke-width={WIDE.line} stroke-linecap="round" style:stroke="var(--f-{l.field}{l.ahead ? '-pale' : ''})" />{/each}
				{#each d.marks as m (m.stop.key)}
					{const s = $derived(m.stop)}
					<g transform="translate({m.x} {m.y})" style:--f="var(--f-{s.field})" style:--on="var(--f-{s.field}-on)" style:--pale="var(--f-{s.field}-pale)">
						{#if s.state === 'now'}
							<circle r="39.9" class="halo" />
							{#if away}
								<circle r="25" class="ring" /><path d="M-6 -9V9M6 -9V9" class="bars" />
							{:else}
								<circle r="27.5" class="full" />
								{#if s.act === 'rest'}<circle r="7" class="on" />{:else}<path d="M7 -10v20l-17 -10Z" class="on" />{/if}
							{/if}
						{:else if s.kind === 'try'}
							{#if s.state === 'past'}<circle r="19" class="full" /><path d="M-6 0l4.5 5 8 -9.5" class="tick" />{:else}<circle r="17" class="ring" />{/if}
						{:else}
							<rect x={-m.half} y="-25.6" width={2 * m.half} height="51.3" rx="25.6" class={['cap', { full: s.state === 'past' && !s.left }]} stroke-dasharray={s.state === 'next' && (s.kind === 'lab' || first) ? '8 7' : undefined} />
						{/if}
					</g>
				{/each}
			</svg>
			<ol dir="rtl">
				{#each d.marks as m (m.stop.key)}
					{const s = $derived(m.stop as Shown)}
					<li style:left="calc(50% + {m.x}px)" style:top="{m.y}px" aria-current={s.state === 'now' ? 'step' : undefined}>
						<svelte:element this={s.href ? 'a' : 'span'} class="stop" href={s.href} title={s.title}>
							<span class="hit" style:width="{2 * Math.max(22, m.half)}px"></span>
							<span class="sr">{t(`path.${s.state}` as Key)}: {s.kind === 'try' || s.kind === 'step' ? '' : `${t(`path.kind.${s.kind}`)}, `}{fieldName(s.field)}. {s.title}{s.note ? `, ${s.note}` : ''}</span>
							{#if s.kind === 'workshop' || s.kind === 'lab'}
								<b class="name" aria-hidden="true" style:width="{2 * m.half - 20}px" style:color={s.state === 'past' && !s.left ? `var(--f-${s.field}-on)` : undefined}>{s.title}</b>
								{#if s.note}<span class="note" aria-hidden="true">{s.note}</span>{/if}
							{:else if m.row}
								<b class="row" aria-hidden="true" style:left="{m.row.dx}px" style:width="{m.row.width}px">{m.row.text}</b>
							{/if}
						</svelte:element>
					</li>
				{/each}
			</ol>
		</div>
	</div>
	<!-- Before the first paint and before any other script: now in the middle. -->
	{@html '<script>(function(){var s=document.currentScript.previousElementSibling;while(s&&s.className.indexOf("scroll")<0)s=s.previousElementSibling;if(s)s.scrollLeft=(s.scrollWidth-s.clientWidth)/2})()</' + 'script>'}
</div>

<style>
	.map {
		position: relative;
		margin-block: var(--room);
	}
	.bands div {
		position: relative;
		block-size: 86px;
		padding-inline: 20px;
		box-sizing: border-box;
	}
	/* A field's band: its pale, a third of it. */
	.bands div::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--pale);
		opacity: 0.34;
	}
	.bands div:first-child::before {
		inset-block-start: calc(-1 * var(--room));
	}
	.bands div:last-child::before {
		inset-block-end: calc(-1 * var(--room));
	}
	.bands div:first-child b {
		inset-block-start: calc(-1 * var(--room));
	}
	.bands b {
		position: relative;
		font-size: 15px;
		line-height: 1.8;
	}
	.scroll {
		position: absolute;
		inset: calc(-1 * var(--room)) 0;
		box-sizing: border-box;
		padding-block: var(--room);
		overflow: auto hidden;
		scrollbar-width: thin;
	}
	.scroll:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: -3px;
	}
	.inner {
		position: relative;
		block-size: 100%;
	}
	svg {
		position: absolute;
		left: 50%;
		top: 0;
		overflow: visible;
	}
	.now-line {
		stroke: var(--p-ink);
		stroke-width: 2.5;
		stroke-dasharray: 2 7;
	}
	.theirs {
		fill: none;
		stroke: var(--p-ink);
		stroke-width: 5;
		stroke-linecap: round;
		stroke-dasharray: 1 11;
	}
	.their-dot {
		fill: var(--p-ground);
		stroke: var(--p-ink);
		stroke-width: 3;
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
	.ring,
	.cap {
		fill: var(--p-ground);
		stroke: var(--f);
		stroke-width: 5;
	}
	.cap.full {
		fill: var(--f);
	}
	.tick,
	.bars {
		fill: none;
		stroke: var(--on);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.bars {
		stroke: var(--p-ink);
		stroke-width: 4.5;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		position: absolute;
	}
	.stop {
		color: var(--p-ink);
		text-decoration: none;
		font-size: 15px;
		line-height: 1.2;
		text-align: center;
	}
	.hit,
	.name,
	.note,
	.row {
		position: absolute;
		left: 0;
		top: 0;
		transform: translate(-50%, -50%);
	}
	.hit {
		block-size: 52px;
		border-radius: 26px;
	}
	.stop:focus-visible {
		outline: none;
	}
	.stop:focus-visible .hit {
		outline: 3px solid var(--p-ink);
		outline-offset: 4px;
	}
	.name {
		overflow: hidden;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}
	.note {
		top: 40px;
		padding: 1px 8px;
		border-radius: 10px;
		background: var(--p-ground);
		font-size: 14.5px;
		font-weight: 500;
		white-space: nowrap;
	}
	.row {
		top: 24px;
		transform: translate(-50%, 0);
		text-wrap: balance;
	}
	.sr {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
