<!-- The three places, as the black pill at the bottom of a phone (atlas/PATH.md section 6). -->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/app/i18n.ts';

	// Who is here opens the hall, and What I made opens Me, until phases 22 and 23.
	const PLACES = [
		{ key: 'path.place.path', href: '/path' },
		{ key: 'path.place.here', href: '/hall' },
		{ key: 'path.place.made', href: '/me' }
	] as const;
	const on = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<nav aria-label={t('nav.label')}>
	{#each PLACES as p (p.href)}<a href={p.href} aria-current={on(p.href) ? 'page' : undefined}>{t(p.key)}</a>{/each}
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
