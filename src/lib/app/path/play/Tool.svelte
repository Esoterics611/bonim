<!-- The thing in your hands: whichever of the five tools the lesson file names. -->
<script lang="ts">
	import type { Split } from '#lib/app/lesson/types.ts';
	import type { Play } from '#lib/domain/play.ts';
	import Compare from './Compare.svelte';
	import Curve from './Curve.svelte';
	import Guess from './Guess.svelte';
	import Numbers from './Numbers.svelte';
	import Order from './Order.svelte';

	let { play, blockId, split }: { play: Play; blockId: string; split?: Split } = $props();
</script>

<!-- The hands-on tools stay off the live site until the owner approves the screen (prompts/20, item 9):
     a built app shows what the tool says, in words. Remove this check when the owner says yes. -->
{#if !import.meta.env.DEV}<p class="words" dir="auto">{play.still || (play.tool === 'guess' ? play.ask : '')}</p>
{:else if play.tool === 'numbers'}<Numbers {play} />
{:else if play.tool === 'curve'}<Curve {play} />
{:else if play.tool === 'order'}<Order {play} />
{:else if play.tool === 'guess'}<Guess {play} {blockId} {split} />
{:else}<Compare {play} />{/if}

<style>
	.words {
		margin: 0;
		padding: 18px;
		border-radius: 26px;
		background: var(--p-ground);
		font-size: 17.5px;
		line-height: 1.45;
	}
</style>
