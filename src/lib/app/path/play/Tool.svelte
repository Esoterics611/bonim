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

{#if play.tool === 'numbers'}<Numbers {play} />
{:else if play.tool === 'curve'}<Curve {play} />
{:else if play.tool === 'order'}<Order {play} />
{:else if play.tool === 'guess'}<Guess {play} {blockId} {split} />
{:else}<Compare {play} />{/if}
