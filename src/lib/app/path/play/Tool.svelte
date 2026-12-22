<!-- The thing in your hands: whichever of the five tools the lesson file names. -->
<script lang="ts">
	import type { Play } from '#lib/domain/play.ts';
	import Numbers from './Numbers.svelte';

	let { play }: { play: Play } = $props();
</script>

{#if play.tool === 'numbers'}<Numbers {play} />{:else}<p>{play.still}</p>{/if}
