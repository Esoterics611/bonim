<!-- The three places, as the black pill at the bottom of a phone (atlas/PATH.md section 6). -->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/app/i18n.ts';

	import { isOn, PLACES } from './places.ts';

	/** Guides also have the desk. */
	let { desk = false }: { desk?: boolean } = $props();
</script>

<nav aria-label={t('nav.label')} class={{ five: desk }}>
	{#each PLACES as p (p.href)}<a href={p.href} aria-current={isOn(p.href, page.url.pathname) ? 'page' : undefined}>{t(p.key)}</a>{/each}
	{#if desk}<a href="/desk" aria-current={isOn('/desk', page.url.pathname) ? 'page' : undefined}>{t('path.desk')}</a>{/if}
</nav>

<style>
	nav {
		display: flex;
		gap: 4px;
		padding: 5px;
		border-radius: 29px;
		background: #15131f;
	}
	a {
		flex: 1;
		display: grid;
		place-items: center;
		min-block-size: 48px;
		border-radius: 24px;
		color: #ffffff;
		font-size: 15.5px;
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}
	/* Four places, and the desk for a guide. */
	a {
		padding-inline: 4px;
		font-size: 15px;
	}
	.five a {
		font-size: 14px;
	}
	a[aria-current='page'] {
		background: #ffffff;
		color: #15131f;
	}
	a:focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
		border-radius: 24px;
	}
</style>
