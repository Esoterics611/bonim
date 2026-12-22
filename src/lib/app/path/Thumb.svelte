<!-- A small picture of a work, in its field's colour. design/path/made.png -->
<script lang="ts">
	import type { Thumb } from '#lib/server/made.ts';
	import type { Field } from '#lib/domain/types.ts';
	let { thumb, field }: { thumb: Thumb; field: Field } = $props();
	// The first page of a Hebrew work is the right one, and the lines are shared between the two.
	const half = $derived('lines' in thumb ? Math.ceil(thumb.lines.length / 2) : 0);
	const step = $derived('bars' in thumb ? 118 / thumb.bars.length : 0);
</script>

<svg viewBox="0 0 150 92" aria-hidden="true" style:--f="var(--f-{field})">
	<rect x="2" y="2" width="146" height="88" rx="8" class="frame" />
	{#if 'bars' in thumb}
		{#each thumb.bars as h, i (i)}<rect x={16 + i * step + step * 0.16} y={81 - h * 66} width={step * 0.68} height={h * 66} class="f" />{/each}
		<path d="M10 81.5H140" class="floor" />
	{:else}
		{#each [0, 1] as page (page)}
			<rect x={13.7 + page * 67} y="14.3" width="55.5" height="63.4" class="page" />
			{#each (page ? thumb.lines.slice(0, half) : thumb.lines.slice(half)) as w, i (i)}<path d="M{62 + page * 67} {25.8 + i * 13.6}h{-w * 41}" class="line" />{/each}
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		inline-size: 100%;
	}
	.frame {
		fill: #ffffff;
		stroke: #15131f;
		stroke-width: 2;
	}
	.f {
		fill: var(--f);
	}
	.page {
		fill: var(--f);
		fill-opacity: 0.22;
	}
	.line {
		stroke: var(--f);
		stroke-width: 4.4;
	}
	.floor {
		stroke: #15131f;
		stroke-width: 2;
	}
</style>
