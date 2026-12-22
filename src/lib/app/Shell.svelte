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

	// The path has its own frame: the black pill (phase 19). The old places keep the old one for now.
	const path = $derived(/^\/path(\/|$)/.test(page.url.pathname));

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
	{#if !corner && !path}
		<nav class="rail-nav" aria-label={t('nav.label')}>
			<div class="mark" lang="he" dir="rtl">{brand.mark}</div>
			{@render links('rail')}
		</nav>
	{/if}

	<main id="page" tabindex="-1" class={{ seated: seat.phase !== 'out', path }}>
		{@render children()}
	</main>
</div>

<!-- The table I sit at stays while I move between pages. -->
<RoomBar />
<ReportSheet />

{#if !corner && !path}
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
		padding-block-end: calc(var(--bar) + max(12px, env(safe-area-inset-bottom)) + 16px);
	}
	main.seated {
		padding-block-end: calc(var(--bar) + 200px);
	}
	main.path {
		padding-block-end: 0;
	}
	main:focus {
		outline: none;
	}

	/* Phone: the bar at the bottom, frosted, the place you are in a yellow pill. */
	.rail-nav {
		display: none;
	}
	.bar-nav {
		position: fixed;
		inset-inline: 0;
		inset-block-end: 0;
		z-index: 10;
		display: flex;
		background: var(--paper); /* before color-mix (iOS 16.2) */
		background: color-mix(in srgb, var(--paper) 86%, transparent);
		backdrop-filter: saturate(1.6) blur(18px);
		-webkit-backdrop-filter: saturate(1.6) blur(18px);
		box-shadow: 0 -1px 0 var(--rule);
		padding: 6px 6px max(10px, env(safe-area-inset-bottom));
		view-transition-name: bar-nav;
	}
	a.bar {
		flex: 1;
		min-height: var(--bar);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		color: var(--muted);
		text-decoration: none;
		font-size: 12.5px;
		font-weight: 500;
		transition: color var(--fast) var(--ease);
	}
	a.bar :global(svg) {
		box-sizing: content-box;
		padding: 4px 18px;
		border-radius: var(--r-pill);
		transition:
			background var(--mid) var(--ease-out),
			transform var(--fast) var(--ease);
	}
	a.bar:active :global(svg) {
		transform: scale(0.92);
	}
	a.bar[aria-current='page'] {
		color: var(--ink);
		font-weight: 700;
	}
	a.bar[aria-current='page'] :global(svg) {
		background: var(--guide);
		color: var(--on-guide);
	}

	/* Computer: the yellow rail */
	@media (min-width: 760px) {
		.bar-nav {
			display: none;
		}
		main {
			padding-block-end: 40px;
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
			gap: 4px;
			padding: 20px 0;
			box-sizing: border-box;
			background: var(--guide);
			color: var(--on-guide);
			view-transition-name: rail-nav;
		}
		.mark {
			display: grid;
			place-items: center;
			min-width: 52px;
			height: 44px;
			padding: 0 10px;
			box-sizing: border-box;
			border-radius: 14px;
			background: var(--on-guide);
			color: var(--guide);
			font-family: var(--font-page);
			font-weight: 900;
			font-size: 19px;
			line-height: 1;
			margin-block-end: 22px;
		}
		a.rail {
			width: 76px;
			height: 68px;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 5px;
			color: var(--on-guide);
			text-decoration: none;
			font-size: 13px;
			font-weight: 500;
			border-radius: 16px;
			transition:
				background var(--fast) var(--ease),
				box-shadow var(--fast) var(--ease);
		}
		a.rail:hover {
			background: rgb(255 255 255 / 0.4);
		}
		a.rail[aria-current='page'] {
			background: #ffffff;
			font-weight: 700;
			box-shadow: 0 1px 2px rgb(22 21 15 / 0.08), 0 4px 12px -2px rgb(22 21 15 / 0.12);
		}
		a.rail:focus-visible {
			outline-color: var(--on-guide);
		}
	}
</style>
