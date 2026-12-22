<!-- Someone at the table: their first letter in the colour of their seat. -->
<script lang="ts">
	import { faceTone } from './tones.ts';
	let { name, i, size = 50, guide = false }: { name: string; i: number; size?: number; guide?: boolean } = $props();
	const tone = $derived(faceTone(guide ? -1 : i));
</script>

<span class="face" aria-hidden="true" style:inline-size="{size}px" style:block-size="{size}px" style:font-size="{size * 0.44}px" style:background={tone.bg} style:color={tone.on}>{[...name][0] ?? '?'}</span>

<style>
	.face {
		flex: none;
		display: grid;
		place-items: center;
		border-radius: 50%;
		font-weight: 700;
		box-shadow: 0 0 0 2.5px var(--ring, transparent);
	}
</style>
