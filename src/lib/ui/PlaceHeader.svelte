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
		padding: 28px var(--gutter) 16px;
	}
	/* About now: a yellow card on the ground. */
	header.guide {
		margin: 10px 10px 4px;
		padding: 26px 18px 20px;
		background: var(--guide);
		color: var(--on-guide);
		border-radius: var(--r-hero);
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	.eyebrow {
		margin: 0 0 4px;
		font-size: 14px;
		font-weight: 500;
		color: var(--muted);
	}
	.guide .eyebrow {
		color: inherit;
		opacity: 0.8;
	}
	h1 {
		font: 900 33px var(--font-ui);
		line-height: 1.05;
		overflow-wrap: anywhere;
	}
	.end {
		flex: none;
	}
	@media (min-width: 760px) {
		header {
			padding: 40px var(--gutter) 18px;
		}
		header.guide {
			margin: 24px var(--gutter) 4px;
			padding: 28px 28px 24px;
		}
		h1 {
			font-size: var(--t-4xl);
		}
	}
</style>
