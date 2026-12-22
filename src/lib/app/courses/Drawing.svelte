<!-- A course's drawing: thick lines, in the colours of its tone. Written in its outline (domain/face.ts). -->
<script lang="ts">
	import { strokesOf } from '#lib/domain/face.ts';

	let { drawing }: { drawing: string[] } = $props();
	const strokes = $derived(strokesOf({ drawing }));
	const COLOUR = { main: 'var(--main)', soft: 'var(--second)', amber: 'var(--amber)', ink: 'var(--ink-line)', ground: 'var(--bg)' };
</script>

<svg viewBox="0 0 342 190" aria-hidden="true">
	{#each strokes as s, i (i)}
		{#if 'path' in s}<path d={s.path} fill="none" stroke={COLOUR[s.colour]} stroke-width={s.width} stroke-linecap="round" stroke-linejoin="round" stroke-dasharray={s.kind === 'dots' ? `1 ${s.width * 2.1}` : undefined} />
		{:else}<circle cx={s.x} cy={s.y} r={s.r} fill={s.kind === 'dot' ? COLOUR[s.colour] : 'none'} stroke={s.kind === 'ring' ? COLOUR[s.colour] : 'none'} stroke-width={s.width} />{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
</style>
