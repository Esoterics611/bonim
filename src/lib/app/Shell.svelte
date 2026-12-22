<!--
	The frame around every place. On a computer: the yellow rail on the starting side.
	On a phone: the bar at the bottom. Hebrew mirrors it by itself (logical CSS).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import Pill from './path/Pill.svelte';
	import Top from './path/Top.svelte';
	import HandTab from './hall/HandTab.svelte';
	import ReportSheet from './hall/ReportSheet.svelte';
	import SoundCheck from '#lib/app/live/SoundCheck.svelte';
	import { soundCheck } from '#lib/app/live/sound.svelte.ts';
	import RoomBar from './hall/RoomBar.svelte';
	import { seat } from './hall/seat.svelte.ts';
	import { beat } from './hall/presence.svelte.ts';

	let { children }: { children: Snippet } = $props();

	// A supporter's pages (/corner), a public record (/r/), pages to print and the public pages are not a member's place: no places to go, no presence.
	const corner = $derived(/^\/(g|corner|night|r|w|print|privacy|terms)(\/|$)/.test(page.url.pathname) || page.url.pathname === '/' || page.url.pathname === '/made/strip' || !page.data.me);

	// The path draws its own bars: the pill is part of its sheet, and the top bar carries its buttons. With no cohort there is no path, and the bars are the usual ones.
	const path = $derived(/^\/(path|workshop)(\/|$)|^\/made\/[A-Z]/.test(page.url.pathname) && page.data.seat !== null);

	// Where I am, for those who see me in the hall; a lesson adds its paragraph.
	$effect(() => {
		const path = page.url.pathname;
		if (corner) return;
		beat.go(path);
		seat.moved(path);
	});
</script>

{#if !corner && !path}<div class="top"><Top desk={page.data.me?.owner} /></div>{/if}
<main id="page" tabindex="-1" class={{ seated: seat.phase !== 'out', path }}>
	{@render children()}
</main>

<!-- The table I sit at stays while I move between pages. -->
<div class={['table-bar', { path }]}><RoomBar /></div>
{#if soundCheck.open}<SoundCheck />{/if}
<ReportSheet />
{#if !corner}<HandTab />{/if}

{#if !corner && !path}<div class="pill"><Pill desk={page.data.me?.owner} /></div>{/if}

<style>
	main {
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

	/* Phone: the black pill, the page fading under it. */
	.pill {
		position: fixed;
		inset-inline: 0;
		inset-block-end: 0;
		z-index: 10;
		padding: 18px 24px max(14px, env(safe-area-inset-bottom));
		background: linear-gradient(to top, var(--ground) 55%, transparent);
		pointer-events: none;
		view-transition-name: bar-nav;
	}
	.pill :global(nav) {
		max-inline-size: 432px;
		margin-inline: auto;
		pointer-events: auto;
	}
	.top {
		display: none;
	}
	/* The table I sit at stands above the path's sheet. */
	.table-bar {
		display: contents;
	}
	.table-bar.path {
		--bar: 250px;
	}

	/* Computer: the top bar. */
	@media (min-width: 1000px) {
		.pill {
			display: none;
		}
		.top {
			display: block;
			view-transition-name: rail-nav;
		}
		main {
			padding-block-end: 40px;
		}
		.table-bar.path {
			--bar: 0px;
		}
	}
</style>
