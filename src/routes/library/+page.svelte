<!--
	The public shelf: what members made and published, each a small book of their own (phase 17).
	For anyone, signed in or not.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data }: PageProps = $props();
</script>

<PlaceTitle title={t('shelf.title')} />
<PlaceHeader eyebrow={t('shelf.eyebrow')} title={t('shelf.title')} />

<div class="shelf">
	<p class="sub">{t('shelf.sub')}</p>
	{#if data.failed}
		<State kind="failed" text={t('shelf.failed')} />
	{:else if data.works.length}
		<ul>
			{#each data.works as w (w.link)}
				<li>
					<a class="book" href="/w/{w.link}">
						<span class="course" dir="auto">{w.course}</span>
						<strong dir="auto">{w.title}</strong>
						<span class="by" dir="auto">{t('shelf.by', { name: w.author, n: w.chapters })}</span>
						{#if w.opening}<span class="opening" dir="auto">{w.opening}{w.opening.length >= 220 ? '…' : ''}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<State kind="empty" text={t('shelf.empty')} />
	{/if}
	<p><a href="/">{t('shelf.home')}</a></p>
</div>

<style>
	.shelf {
		max-width: 46rem;
		padding-inline: var(--gutter);
	}
	.sub {
		color: var(--ink-soft);
		margin: 0 0 16px;
	}
	ul {
		list-style: none;
		margin: 0 0 20px;
		padding: 0;
		display: grid;
		gap: 12px;
	}
	.book {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 18px 20px;
		border-radius: var(--r-card);
		background: var(--paper);
		box-shadow: var(--sh-1);
		border-inline-start: 4px solid var(--source-edge);
		text-decoration: none;
		color: inherit;
	}
	.course {
		font-size: var(--t-xs);
		font-weight: 700;
		color: var(--source-edge);
	}
	strong {
		font-family: var(--font-page);
		font-size: 22px;
		line-height: 1.2;
	}
	.by {
		font-size: var(--t-sm);
		color: var(--muted);
	}
	.opening {
		margin-top: 6px;
		font-family: var(--font-page);
		line-height: 1.6;
		color: var(--ink-soft);
	}
</style>
