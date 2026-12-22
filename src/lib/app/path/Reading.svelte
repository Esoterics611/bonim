<!--
	A section of a book, as it was written: its text, tables and examples across a white page, the
	chapter's sections on one side and what people say about each paragraph on the other. The text
	keeps its own language and direction; the app around it keeps its own.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import type { TryPage } from '#lib/server/try.ts';
	import PairLine from '../lesson/PairLine.svelte';
	import '../lesson/prose.css';
	import Talk from './Talk.svelte';

	/** `taste`: the one section anyone may read. Its words, with no conversation and no way into the others. */
	let { found, q, end, taste = null }: { found: TryPage; q: string; end: Snippet; taste?: { href: string } | null } = $props();
	const page = $derived(found.page);
	const blocks = $derived(page.blocks.filter((b) => b.kind !== 'portion'));
	const at = $derived(page.tries.findIndex((x) => x.at === found.try.at));
	const lang = $derived(page.fallback ? 'en' : 'he');
	const dir = $derived(page.fallback ? 'ltr' : 'rtl');
	const chapter = $derived(`${page.lesson.n}. ${page.lesson.title}`);
	/** Under the exercise itself, and at the end of the chapter. */
	const makeNow = $derived(!!found.work && (at === page.tries.length - 1 || /^(practice|capstone)/i.test(found.try.title)));

	/** The book answers this question right under it. */
	const solved = (i: number) => blocks[i + 1]?.kind === 'reveal';

	/** Whose conversation is open, and which paragraph was touched last (a phone). */
	let open = $state<string | null>(null);
	let near = $state<string | null>(null);
	function touch(e: MouseEvent, id: string) {
		if ((e.target as Element).closest('a, button, input, textarea, summary, label, .talk') || getSelection()?.toString()) return;
		near = near === id ? null : id;
	}
</script>

{#snippet sections()}
	<ol>
		{#each page.tries as s, i (s.at)}
			<li class={{ done: s.done, on: i === at }}>
				<svelte:element this={taste ? 'span' : 'a'} class="s" href={taste ? undefined : `/path/${page.course.id}/${page.lesson.id}/${s.at}${q}`} aria-current={i === at ? 'page' : undefined}><i aria-hidden="true"></i><span>{s.title}</span></svelte:element>
			</li>
		{/each}
	</ol>
{/snippet}

<header {dir}>
	<div class="across">
		<div class="title">
			<div class="top" dir="rtl">
				<a href={taste?.href ?? '/path'}>{t(taste ? 'see.back' : 'try.back')}</a>
				{#if found.here.length}
					<span class="here"><i aria-hidden="true">{[...found.here[0]][0]}</i>{found.here.length === 1 ? t('try.hereOne', { name: found.here[0] }) : t('try.hereMore', { name: found.here[0], n: found.here.length - 1 })}</span>
				{/if}
			</div>
			<p {lang}>{chapter}</p>
			<h1 {lang}>{found.try.title}</h1>
			<p><bdi>{found.try.minutes === 1 ? t('read.time1') : t('read.time', { n: found.try.minutes })}</bdi></p>
		</div>
	</div>
</header>
<div class="sheet" {dir}>
	<div class="across">
		<nav class="side" aria-label={t('read.chapter')}>
			<p dir="rtl">{t('read.chapter')}</p>
			<div {lang}>{@render sections()}</div>
			{#if found.work}<a class="work" dir="rtl" href={found.work.href}>{t('read.toWork')}</a>{/if}
		</nav>
		<div class="text">
			<details class="where">
				<summary dir="rtl">{t('read.where', { n: at + 1, of: page.tries.length })}</summary>
				<div {lang}>{@render sections()}</div>
			</details>
			{#each blocks as b, i (b.id)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div class={['block', `kind-${b.kind}`, { open: open === b.id }]} id="b-{b.id}" onclick={(e) => taste || touch(e, b.id)}>
					{#if b.kind === 'discuss'}
						<div class="ask">
							<p class="kicker" dir="rtl">{t(solved(i) ? 'read.solve' : 'page.discuss')}</p>
							<div class="prose" {lang}>{@html b.html}</div>
							{#if !taste && (page.pair || page.guide)}<div dir="rtl"><PairLine blockId={b.id} answer={solved(i)} /></div>{/if}
						</div>
					{:else}<div class="prose" {lang}>{@html b.html}</div>{/if}
					{#if b.kind !== 'heading' && !taste}<Talk blockId={b.id} near={near === b.id} bind:open />{/if}
				</div>
			{/each}
			{#if makeNow && found.work}
				<section class="make" dir="rtl">
					<h2>{t('read.work')}</h2>
					<div class="prose" {dir} {lang}>{@html found.work.html}</div>
					<a href={found.work.href}>{t('read.write')}</a>
				</section>
			{/if}
			<div class={['end', { second: makeNow }]} dir="rtl">{@render end()}</div>
			{#if !taste}<a class="whole" dir="rtl" href="/learn/{page.course.id}/{page.lesson.id}{q}#b-{found.try.at}">{t('try.whole')}</a>{/if}
		</div>
	</div>
</div>

<style>
	header {
		background: var(--f);
		color: var(--on);
	}
	.across {
		box-sizing: border-box;
		max-inline-size: 700px;
		margin-inline: auto;
		padding-inline: 20px;
	}
	header .across {
		padding-block: max(12px, env(safe-area-inset-top)) 46px;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-block-size: 44px;
		margin-block-end: 14px;
		font-size: 15.5px;
		font-weight: 500;
	}
	.top a {
		display: grid;
		align-content: center;
		min-block-size: 44px;
		color: inherit;
		text-decoration: none;
	}
	.here {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.here i {
		display: grid;
		place-items: center;
		inline-size: 28px;
		block-size: 28px;
		border-radius: 50%;
		background: var(--on);
		color: var(--f);
		font-size: 12px;
		font-style: normal;
		font-weight: 700;
	}
	header p {
		margin: 0;
		font-size: 15.5px;
		font-weight: 500;
	}
	h1 {
		margin: 6px 0 10px;
		font: 900 34px/1.08 var(--font-ui);
		letter-spacing: 0;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.sheet {
		margin-block-start: -24px;
		padding-block: 26px max(48px, env(safe-area-inset-bottom));
		border-radius: 28px 28px 0 0;
		background: var(--paper);
		color: var(--ink);
	}
	.text {
		min-inline-size: 0;
		font: 400 18px/1.62 var(--font-ui);
	}
	.text :global(.prose p) {
		margin-block: 0;
	}
	.text :global(.prose p + p) {
		margin-block-start: 10px;
	}
	.text :global(.prose .aside-title) {
		margin-block-end: 8px;
	}
	.text :global(.prose a) {
		color: var(--f-ink);
		text-underline-offset: 3px;
	}
	.block {
		position: relative;
		margin-block-start: 18px;
		scroll-margin-block-start: 24px;
	}
	.kind-heading {
		margin-block-start: 14px;
	}
	.kind-heading + .block:not(.kind-heading) {
		margin-block-start: 8px;
	}

	/* The chapter's sections: small circles, as on the path. */
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li .s {
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding-block: 7px;
		color: var(--ink-soft);
		font: 500 15px/1.35 var(--font-ui);
		text-decoration: none;
	}
	li a.s:hover {
		color: var(--ink);
	}
	li i {
		flex: none;
		box-sizing: border-box;
		inline-size: 12px;
		block-size: 12px;
		border: 2.5px solid var(--rule-strong);
		border-radius: 50%;
		translate: 0 1px;
	}
	.done i {
		border-color: var(--f);
		background: var(--f);
	}
	.on i {
		border-color: var(--guide);
		background: var(--guide);
	}
	.on .s {
		color: var(--ink);
		font-weight: 700;
	}
	.side {
		display: none;
	}
	.where {
		margin-block-end: 22px;
		border-radius: 20px;
		background: var(--ground);
	}
	.where summary {
		display: flex;
		align-items: center;
		min-block-size: 48px;
		justify-content: space-between;
		padding-inline: 18px;
		font: 500 15.5px var(--font-ui);
		cursor: pointer;
		list-style: none;
	}
	.where summary::-webkit-details-marker {
		display: none;
	}
	.where summary::after {
		content: '';
		inline-size: 8px;
		block-size: 8px;
		border: solid currentcolor;
		border-width: 0 2.5px 2.5px 0;
		rotate: 45deg;
		translate: 0 -2px;
	}
	.where[open] summary::after {
		rotate: -135deg;
	}
	.where div {
		padding: 0 18px 12px;
	}
	.where li .s {
		min-block-size: 30px;
	}

	/* A question for the two of us, where the book asks it. */
	.ask {
		padding: 18px 20px 20px;
		border-radius: 20px;
		background: var(--guide-weak);
	}
	.kicker {
		margin: 0 0 8px;
		font-size: 15px;
		font-weight: 700;
	}
	.make {
		margin-block-start: 34px;
		padding: 22px 22px 24px;
		border-radius: 24px;
		background: var(--f);
		color: var(--on);
	}
	.make h2 {
		margin: 0 0 8px;
		font: 900 24px/1.15 var(--font-ui);
	}
	.make > a {
		display: grid;
		place-items: center;
		min-block-size: 50px;
		margin-block-start: 18px;
		border-radius: 25px;
		background: var(--on);
		color: var(--f);
		font: 700 17px var(--font-ui);
		text-decoration: none;
	}
	.end {
		margin-block-start: 34px;
	}
	/* Beside the work itself, going on is the quieter of the two. */
	.second {
		margin-block-start: 14px;
	}
	.second > :global(button.go) {
		background: var(--pale);
		color: var(--p-ink);
	}
	.whole {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		margin-block-start: 10px;
		color: inherit;
		font: 500 15.5px var(--font-ui);
	}
	:is(a, summary):focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
		border-radius: 12px;
	}
	header a:focus-visible {
		outline-color: var(--on);
	}

	@media (min-width: 760px) {
		h1 {
			font-size: 46px;
		}
	}
	@media (min-width: 1180px) {
		.across {
			display: grid;
			grid-template-columns: 232px minmax(0, 680px) 280px;
			column-gap: 52px;
			justify-content: center;
			max-inline-size: none;
			padding-inline: 32px;
		}
		.title,
		.text {
			grid-column: 2;
		}
		.sheet {
			padding-block-start: 44px;
		}
		.where {
			display: none;
		}
		.side {
			display: block;
			grid-column: 1;
			grid-row: 1;
			align-self: start;
			position: sticky;
			inset-block-start: 28px;
			max-block-size: calc(100dvh - 56px);
			overflow: auto;
		}
		.side > p {
			margin: 0 0 8px;
			color: var(--muted);
			font-size: 14px;
			font-weight: 500;
			text-align: end;
		}
		.work {
			display: grid;
			place-items: center;
			min-block-size: 44px;
			margin-block-start: 16px;
			border-radius: 22px;
			background: var(--f);
			color: var(--on);
			font: 700 15px var(--font-ui);
			text-decoration: none;
		}
		/* The conversation stands past the end of the lines, in either direction. */
		.block > :global(.talk) {
			left: calc(100% + 52px);
		}
		.sheet[dir='rtl'] .block > :global(.talk) {
			left: auto;
			right: calc(100% + 52px);
		}
	}
</style>
