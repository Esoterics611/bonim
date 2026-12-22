<!-- What I made: the same path, looking back. design/path/made.png -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Nights from './Nights.svelte';
	import Thumb from '#lib/app/path/Thumb.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	let { data }: PageProps = $props();
	const m = $derived(data.made);
	const ROW = 230;
	const x = (i: number) => (i % 2 ? 90 : 300);
	const top = (i: number) => 20 + i * ROW;
	const ticks = (n: number) => Math.min(n, 1);
	let sharing = $state(false);
	const book = $derived(m.books.find((b) => b.on) ?? m.books[0]);
	const count = (one: string, many: string, n: number) => (n === 1 ? one : many);
</script>

<PlaceTitle title={t('path.place.made')} />

<div class="made">
	<header>
		<div>
			<h1>{t('path.place.made')}</h1>
			<p>{[count(t('made.work1'), t('made.works', { n: m.works.length }), m.works.length), count(t('made.try1'), t('made.tries', { n: m.tries }), m.tries), count(t('made.field1'), t('made.fields', { n: m.fields }), m.fields)].join(', ')}</p>
			{#if data.reviews || data.average !== null}<p>{[...(data.reviews ? [data.reviews === 1 ? t('made.read1') : t('made.read', { n: data.reviews })] : []), ...(data.average !== null ? [t('made.average', { n: data.average })] : [])].join(' ')}</p>{/if}
			{#if m.thanks}<p>{m.thanks === 1 ? t('made.helped1') : t('made.helped', { n: m.thanks })}</p>{/if}
		</div>
		<button class="share" onclick={() => (sharing = true)}>{t('made.share')}</button>
	</header>

	{#if data.asks.length}<Nights asks={data.asks} />{/if}

	{#if m.works.length}
		<div class="stage" style:block-size="{m.works.length * ROW + 40}px">
			<svg viewBox="0 0 390 {m.works.length * ROW + 40}" aria-hidden="true">
				{#each m.works as w, i (w.cohortId + w.key)}
					{const y = $derived(top(i))}
					{const next = $derived(m.works[i + 1])}
					<g style:--f="var(--f-{w.field})" style:--on="var(--f-{w.field}-on)">
						<path d={next ? `M${x(i)} ${y + 100}V${y + 178}C${x(i)} ${y + 212} ${x(i + 1)} ${y + 200} ${x(i + 1)} ${y + ROW + 30}` : `M${x(i)} ${y + 100}V${y + ROW}`} class="line" />
					</g>
				{/each}
				{#each m.works as w, i (w.cohortId + w.key)}
					{const y = $derived(top(i))}
					<g style:--f="var(--f-{w.field})" style:--on="var(--f-{w.field}-on)">
						<rect x={x(i) - 29} {y} width="58" height="122" rx="29" class="full" />
						{#if ticks(w.tries)}<circle cx={x(i)} cy={y + 178} r="21" class="full" /><path d="M{x(i) - 8} {y + 178}l6 6.4 10.6-12.4" class="tick" />{/if}
					</g>
				{/each}
			</svg>
			<ol>
				{#each m.works as w, i (w.cohortId + w.key)}
					<li class={{ right: i % 2 }} style:inset-block-start="{top(i)}px">
						<a href="/made/{w.key}?c={w.cohortId}">
							<Thumb thumb={w.thumb} field={w.field} />
							<b dir="auto">{w.title}</b>
							<span>{[w.voiced ? t('made.voiced') : t('made.explained'), ...(w.reader ? [t('made.readBy', { name: w.reader })] : [])].join(' ')}</span>
						</a>
					</li>
				{/each}
			</ol>
		</div>
	{:else}
		<div class="empty">
			<svg viewBox="0 0 390 170" aria-hidden="true"><path d="M195 170V120" class="line" style:--f="var(--p-card)" /><rect x="166" y="8" width="58" height="122" rx="29" class="dashed" /></svg>
			<h2>{t('made.empty')}</h2>
			{#if data.before.length}
				<p>{t('made.before')}</p>
				<ul>{#each data.before as b (b.link)}<li><a href="/w/{b.link}" dir="auto"><b>{b.title}</b> {b.author}</a></li>{/each}</ul>
			{/if}
			<a class="share" href="/path">{t('try.back')}</a>
		</div>
	{/if}

	<nav class="quiet" aria-label={t('made.quiet')}>
		{#if m.works.length}<a href="/made/strip">{t('made.print')}</a>{/if}
		<a href="/made/more#points">{t('made.points')}</a>
		<a href="/made/more#notices">{t('made.notices')}</a>
		<a href="/made/more#hours">{t('made.hours')}</a>
		<a href="/made/more#account">{t('made.data')}</a>
	</nav>
</div>

<Sheet bind:open={sharing} title={t('made.share')} closeLabel={t('app.close')}>
	<ul class="ways">
		{#if data.adult}<li><a href="/made/more#share"><b>{t('made.record')}</b><span>{data.record ? t('made.openAt', { at: `/r/${data.record}` }) : t('made.closed')}</span></a></li>{/if}
		<li><a href="/me/work"><b>{t('made.book')}</b><span>{book?.on ? t('made.bookOn', { title: book.title }) : t('made.bookOff')}</span></a></li>
		<li><a href="/me/work"><b>{t('made.shelves')}</b><span>{book?.library && book.shelf ? t('made.onBoth') : book?.shelf ? t('made.onShelf') : book?.library ? t('made.onLibrary') : t('made.onNone')}</span></a></li>
		<li><a href="/me/corner"><b>{t('me.corner')}</b><span>{t('me.cornerHint')}</span></a></li>
		{#if data.asks.some((a) => a.state === 'yes')}<li><a href="#night" onclick={() => (sharing = false)}><b>{t('night.invite')}</b><span>{t('night.inviteSays')}</span></a></li>{/if}
		{#if m.works.length}<li><a href="/made/strip"><b>{t('made.print')}</b><span>{t('made.printSays')}</span></a></li>{/if}
	</ul>
</Sheet>

<style>
	.made {
		max-inline-size: 440px;
		margin-inline: auto;
		padding: max(26px, env(safe-area-inset-top)) 0 20px;
		font-family: var(--font-ui);
		color: var(--p-ink);
	}
	:global(body):has(.made) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding-inline: 24px;
	}
	h1 {
		font: 900 33px/1.05 var(--font-ui);
		letter-spacing: 0;
	}
	h2 {
		font: 700 22px/1.25 var(--font-ui);
	}
	p {
		margin: 4px 0 0;
		font-size: 15.5px;
	}
	.share {
		flex: none;
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 20px;
		border: 0;
		border-radius: 23px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 15.5px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.stage {
		position: relative;
		inline-size: 390px;
		margin: 14px auto 0;
		margin-inline-start: calc(50% - 195px);
	}
	.stage > svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
	}
	.line {
		fill: none;
		stroke: var(--f);
		stroke-width: 22;
		stroke-linecap: round;
	}
	.full {
		fill: var(--f);
	}
	.tick {
		fill: none;
		stroke: var(--on);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dashed {
		fill: none;
		stroke: var(--f-stat);
		stroke-width: 4;
		stroke-dasharray: 7 6;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	/* The words stand across from the capsule: its lane is a fixed place in the drawing. */
	ol li {
		position: absolute;
		left: 40px;
		inline-size: 172px;
	}
	ol li.right {
		left: 184px;
	}
	ol a {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	ol b {
		display: block;
		margin-block-start: 5px;
		font-size: 17.5px;
		line-height: 1.18;
	}
	ol span {
		font-size: 14.5px;
	}
	.empty {
		display: grid;
		justify-items: center;
		gap: 14px;
		padding: 10px 24px;
		text-align: center;
	}
	.empty svg {
		inline-size: 100%;
	}
	.empty li a {
		display: block;
		min-block-size: 44px;
		align-content: center;
	}
	.quiet {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 18px;
		padding: 26px 24px 0;
		font-size: 15px;
	}
	.quiet a {
		display: flex;
		align-items: center;
		min-block-size: 44px;
	}
	.ways a {
		display: grid;
		align-content: center;
		min-block-size: 60px;
		border-block-end: 2px solid var(--p-ground);
		color: inherit;
		text-decoration: none;
	}
	.ways b {
		font-size: 17.5px;
	}
	.ways span {
		font-size: 14.5px;
	}
	:is(a, button):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 3px;
		border-radius: 12px;
	}
</style>
