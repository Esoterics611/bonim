<!-- A member's חיבור. On the screen: a page to read. On paper: an A5 book with a cover, the
     contents and a chapter to a page, page numbers at the foot. One page for both. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { brand } from '#lib/config/brand.ts';
	import Button from '#lib/ui/Button.svelte';

	let { data }: PageProps = $props();
	const w = $derived(data.work);
	const date = (s: string) => new Date(s).toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
</script>

<PlaceTitle title={w.title} />
<svelte:head>{@html `<style>@page { size: A5; margin: 18mm 15mm 20mm; @bottom-center { content: counter(page); font: 9pt Rubik, sans-serif; } } @page cover { @bottom-center { content: none; } }</style>`}</svelte:head>

{#if data.mine}
	<div class="mine">
		<p>{w.on ? t('work.isOn') : t('work.isOff')}</p>
		<Button href="/me/work">{t('work.edit')}</Button>
	</div>
{/if}

<article class="book">
	<header class="cover">
		<p class="eyebrow">{w.course}</p>
		<h1>{w.title}</h1>
		<p class="by">{w.author}</p>
		<p class="when">{w.cohort}{#if w.publishedAt} · {date(w.publishedAt)}{/if}</p>
		<div class="go">
			<Button tone="main" onclick={() => print()}>{t('work.print')}</Button>
			<Button href="/w/{w.link}/file">{t('work.download')}</Button>
		</div>
	</header>

	{#if w.chapters.length > 1}
		<nav class="toc" aria-label={t('work.contents')}>
			<h2>{t('work.contents')}</h2>
			<ol>{#each w.chapters as c, i (c.key)}<li><a href="#ch-{c.key}"><span>{i + 1}</span>{c.title}</a></li>{/each}</ol>
		</nav>
	{/if}

	{#if w.opening}<section class="opening" dir="auto">{@html w.opening}</section>{/if}

	{#each w.chapters as c, i (c.key)}
		<section class="chapter" id="ch-{c.key}">
			<p class="n">{t('work.chapter', { n: i + 1 })}</p>
			<h2>{c.title}</h2>
			{#if c.html}<div class="text" dir="auto">{@html c.html}</div>{:else if c.why}<p class="text">{c.why}</p>{/if}
			<p class="meta">
				{#if c.readBy}{t('record.readBy', { name: c.readBy })}{/if}{#if c.url}{c.readBy ? ' · ' : ''}<a href={c.url} rel="noopener" dir="ltr">{c.key} ↗</a>{/if}
			</p>
		</section>
	{/each}

	<footer class="colophon">{t('work.colophon', { brand: brand.name.he, course: w.course })}</footer>
</article>

<style>
	.mine {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		background: var(--ink);
		color: var(--paper);
		padding: 10px 20px;
	}
	.mine p {
		margin: 0;
	}
	.book {
		max-width: 38rem;
		margin-inline: auto;
		padding: 0 20px 48px;
	}
	.cover {
		padding: 40px 0 28px;
		border-block-end: 3px solid var(--ink);
	}
	.eyebrow,
	.when {
		margin: 0;
		color: var(--muted);
		font-size: 15px;
	}
	h1 {
		font-family: var(--font-page);
		font-size: 46px;
		line-height: 1.05;
		margin: 10px 0 12px;
	}
	.by {
		font-size: 20px;
		font-weight: 600;
		margin: 0 0 4px;
	}
	.go {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		margin-block-start: 20px;
	}
	.toc h2 {
		font-size: 18px;
		margin: 24px 0 8px;
	}
	.toc ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.toc a {
		display: flex;
		gap: 12px;
		min-block-size: var(--tap);
		align-items: center;
		color: inherit;
		text-decoration: none;
		border-block-end: 1px solid var(--rule);
	}
	.toc span {
		font-family: var(--font-page);
		font-weight: 700;
		inline-size: 1.5em;
	}
	.opening,
	.text {
		font-family: var(--font-page);
		font-size: 20px;
		line-height: 1.7;
	}
	.opening {
		margin-block: 24px;
		font-style: italic;
	}
	.chapter {
		padding-block: 28px 8px;
	}
	.chapter .n {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	.chapter h2 {
		font-family: var(--font-page);
		font-size: 30px;
		line-height: 1.15;
		margin: 4px 0 12px;
	}
	.opening :global(p),
	.text :global(p) {
		margin: 0 0 14px;
	}
	.text :global(:not(figure) > blockquote) {
		margin: 12px 0;
		padding-inline-start: 14px;
		border-inline-start: 3px solid var(--guide);
	}
	.text :global(pre) {
		font-size: 14px;
		background: var(--ground);
		padding: 10px;
		overflow: auto;
	}
	.meta {
		color: var(--muted);
		font-size: 15px;
	}
	.meta a {
		color: var(--member);
	}
	.colophon {
		margin-block-start: 40px;
		padding-block-start: 14px;
		border-block-start: 1px solid var(--rule);
		color: var(--muted);
		font-size: 14px;
	}
	@media print {
		:global(.demo),
		.mine,
		.go {
			display: none !important;
		}
		:global(main) {
			padding: 0 !important;
		}
		.book {
			max-width: none;
			padding: 0;
		}
		.cover {
			page: cover;
			block-size: 165mm;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			border: 0;
		}
		h1 {
			font-size: 30pt;
		}
		.toc {
			break-before: page;
		}
		.toc a {
			min-block-size: 0;
			padding-block: 2mm;
		}
		.opening {
			break-before: page;
			font-size: 11pt;
		}
		.chapter {
			break-before: page;
			padding: 0;
		}
		.chapter h2 {
			font-size: 18pt;
			break-after: avoid;
		}
		.text {
			font-size: 11pt;
			line-height: 1.55;
		}
		.text :global(p) {
			orphans: 3;
			widows: 3;
		}
		.colophon {
			font-size: 8pt;
		}
	}
</style>
