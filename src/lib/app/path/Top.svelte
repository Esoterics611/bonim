<!-- The top bar on a computer: the page's name or the path, the places, and what this page adds. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/app/i18n.ts';
	import { isOn, PLACES } from './places.ts';

	/** `title`: on the path itself, whose it is, in place of the button that leads there. */
	let { title, inNow, desk = false, children }: { title?: string; inNow?: number; desk?: boolean; children?: Snippet } = $props();
</script>

<header>
	{#if title}<h1 dir="auto">{title}</h1>{/if}
	<nav aria-label={t('nav.label')}>
		{#each PLACES as p (p.href)}
			{#if !title || p.href !== '/path'}<a href={p.href} aria-current={isOn(p.href, page.url.pathname) ? 'page' : undefined}>{p.href === '/here' && inNow ? t('path.hereNow', { n: inNow }) : t(p.key)}</a>{/if}
		{/each}
		{#if desk}<a href="/desk" aria-current={isOn('/desk', page.url.pathname) ? 'page' : undefined}>{t('path.desk')}</a>{/if}
	</nav>
	<span class="space"></span>
	{@render children?.()}
</header>

<style>
	header {
		display: flex;
		align-items: center;
		gap: 22px;
		min-block-size: 92px;
		padding: 0 28px;
		background: var(--p-ground);
		color: var(--p-ink);
	}
	h1 {
		font-family: var(--font-ui);
		font-size: 30px;
		font-weight: 900;
		letter-spacing: 0;
	}
	nav {
		display: flex;
		gap: 6px;
	}
	a {
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 16px;
		border-radius: 23px;
		background: var(--p-card);
		font-size: 16px;
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}
	a[aria-current] {
		background: var(--p-ink);
		color: var(--p-on-ink);
	}
	a:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 23px;
	}
	.space {
		flex: 1;
	}
</style>
