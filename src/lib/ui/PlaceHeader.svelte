<!-- The top of a place: a small line, then the title. Yellow when it is about now. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		eyebrow,
		title,
		tone = 'paper',
		end
	}: { eyebrow?: string; title: string; tone?: 'paper' | 'guide'; end?: Snippet } = $props();
</script>

<header class={tone}>
	<div class="words">
		{#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
		<h1>{title}</h1>
	</div>
	{#if end}<div class="end">{@render end()}</div>{/if}
</header>

<style>
	header {
		display: flex;
		align-items: flex-end;
		gap: 12px;
		padding: 26px 20px 14px;
	}
	header.guide {
		background: var(--guide);
		color: var(--on-guide);
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	.eyebrow {
		margin: 0;
		font-size: 14px;
	}
	h1 {
		margin-block-start: 1px;
		font-size: 31px;
		line-height: 1.06;
		overflow-wrap: anywhere;
	}
	.end {
		flex: none;
	}
	@media (min-width: 760px) {
		header {
			padding: 24px 30px 14px;
		}
		/* Next to the yellow rail, a yellow band would merge with it: make it a card. */
		header.guide {
			margin: 18px 30px 0;
			padding: 20px 24px 18px;
			border-radius: var(--r-card);
		}
		h1 {
			font-size: 38px;
			line-height: 1.05;
		}
	}
</style>
