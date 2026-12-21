<!--
	The frame around every place. On a computer: the yellow rail on the starting side.
	On a phone: the bar at the bottom. Hebrew mirrors it by itself (logical CSS).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { brand } from '#lib/config/brand.ts';
	import { PLACES, type Place } from '#lib/config/places.ts';
	import PlaceIcon from '#lib/ui/PlaceIcon.svelte';
	import { t } from './i18n.ts';
	import ReportSheet from './hall/ReportSheet.svelte';
	import RoomBar from './hall/RoomBar.svelte';
	import { seat } from './hall/seat.svelte.ts';
	import { beat } from './hall/presence.svelte.ts';

	let { children }: { children: Snippet } = $props();

	// A supporter's pages (/corner), a public record (/r/), pages to print and the public pages are not a member's place: no places to go, no presence.
	const corner = $derived(/^\/(corner|r|w|print|privacy|terms)(\/|$)/.test(page.url.pathname) || page.url.pathname === '/');

	// Where I am, for those who see me in the hall; a lesson adds its paragraph.
	$effect(() => {
		const path = page.url.pathname;
		if (corner) return;
		beat.go(path);
		seat.moved(path);
	});

	const here = (place: Place) =>
		page.url.pathname === `/${place}` || page.url.pathname.startsWith(`/${place}/`);
</script>

{#snippet links(kind: 'rail' | 'bar')}
	{#each PLACES as place (place)}
		<a
			class={kind}
			href="/{place}"
			aria-current={here(place) ? 'page' : undefined}
			data-place={place}
		>
			<PlaceIcon {place} />
			<span>{t(`nav.${place}`)}</span>
		</a>
	{/each}
{/snippet}

<div class="frame">
	{#if !corner}
		<nav class="rail-nav" aria-label={t('nav.label')}>
			<div class="mark" lang="he" dir="rtl">{brand.mark}</div>
			{@render links('rail')}
		</nav>
	{/if}

	<main id="page" tabindex="-1" class={{ seated: seat.phase !== 'out' }}>
		{@render children()}
	</main>
</div>

<!-- The table I sit at stays while I move between pages. -->
<RoomBar />
<ReportSheet />

{#if !corner}
	<nav class="bar-nav" aria-label={t('nav.label')}>
		{@render links('bar')}
	</nav>
{/if}

<style>
	.frame {
		display: flex;
		min-height: 100dvh;
	}

	main {
		flex: 1;
		min-width: 0;
		/* Room for the bottom bar on a phone */
		padding-block-end: calc(var(--bar) + max(18px, env(safe-area-inset-bottom)));
	}
	main.seated {
		padding-block-end: calc(var(--bar) + 200px);
	}
	main:focus {
		outline: none;
	}

	/* Phone: the bar at the bottom */
	.rail-nav {
		display: none;
	}
	.bar-nav {
		position: fixed;
		inset-inline: 0;
		inset-block-end: 0;
		z-index: 10;
		display: flex;
		background: var(--paper);
		border-block-start: 1px solid var(--rule);
		padding: 0 8px max(18px, env(safe-area-inset-bottom));
	}
	a.bar {
		flex: 1;
		min-height: var(--bar);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 3px;
		color: var(--ink);
		text-decoration: none;
		font-size: 13px;
		border-block-start: 4px solid transparent;
	}
	a.bar[aria-current='page'] {
		font-weight: 600;
		border-block-start-color: var(--ink);
	}

	/* Computer: the yellow rail */
	@media (min-width: 760px) {
		.bar-nav {
			display: none;
		}
		main {
			padding-block-end: 28px;
		}
		.rail-nav {
			flex: none;
			position: sticky;
			inset-block-start: 0;
			height: 100dvh;
			width: var(--rail);
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 6px;
			padding: 18px 0;
			box-sizing: border-box;
			background: var(--guide);
			color: var(--on-guide);
		}
		.mark {
			font-family: var(--font-page);
			font-weight: 900;
			font-size: 25px;
			line-height: 1;
			margin-block-end: 20px;
		}
		a.rail {
			width: 72px;
			height: 66px;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 4px;
			color: var(--on-guide);
			text-decoration: none;
			font-size: 13px;
			border-radius: var(--r-btn);
		}
		a.rail:hover {
			background: color-mix(in srgb, #ffffff 45%, transparent);
		}
		a.rail[aria-current='page'] {
			background: #ffffff;
			font-weight: 600;
		}
		a.rail:focus-visible {
			outline-color: var(--on-guide);
		}
	}
</style>
