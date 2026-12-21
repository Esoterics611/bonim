<!--
	One of the four states every screen has: empty, loading, working, failed.
	The words are always given by the screen; colour never carries the meaning alone.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		kind,
		title,
		text,
		action
	}: {
		kind: 'empty' | 'loading' | 'working' | 'failed';
		title?: string;
		text: string;
		action?: Snippet;
	} = $props();
</script>

<section
	class="state {kind}"
	data-state={kind}
	role={kind === 'failed' ? 'alert' : kind === 'empty' ? undefined : 'status'}
	aria-busy={kind === 'loading' || kind === 'working' ? 'true' : undefined}
>
	{#if kind === 'loading' || kind === 'working'}<span class="dots" aria-hidden="true"></span>{/if}
	<div>
		{#if title}<h2>{title}</h2>{/if}
		<p>{text}</p>
		{#if action}<div class="action">{@render action()}</div>{/if}
	</div>
</section>

<style>
	.state {
		display: flex;
		gap: 14px;
		align-items: flex-start;
		margin: 8px var(--gutter);
		padding: 22px 20px;
		max-width: 38rem;
		box-sizing: border-box;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.loading,
	.working {
		background: transparent;
		box-shadow: none;
		padding-inline: 0;
	}
	h2 {
		font-size: var(--t-xl);
		line-height: 1.2;
		margin-block-end: 6px;
	}
	p {
		margin: 0;
		font-family: var(--font-page);
		font-size: 18px;
		line-height: 1.5;
		color: var(--ink-soft);
	}
	.loading p,
	.working p {
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--muted);
	}
	.failed {
		background: var(--live-weak);
		box-shadow: inset 4px 0 0 var(--live);
	}
	:global([dir='rtl']) .failed {
		box-shadow: inset -4px 0 0 var(--live);
	}
	.action {
		margin-block-start: 16px;
	}
	.dots {
		flex: none;
		width: 18px;
		height: 18px;
		margin-block-start: 2px;
		border-radius: 50%;
		border: 2.5px solid var(--rule);
		border-block-start-color: var(--ink);
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
