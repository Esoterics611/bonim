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
		gap: 12px;
		align-items: flex-start;
		padding: 18px 20px;
		max-width: 36rem;
	}
	h2 {
		font-size: 23px;
		line-height: 1.18;
		margin-block-end: 6px;
	}
	p {
		margin: 0;
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.48;
	}
	.loading p,
	.working p {
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--muted);
	}
	.failed {
		border-inline-start: 4px solid var(--live);
		background: var(--ground);
		border-radius: var(--r-card);
	}
	.action {
		margin-block-start: 14px;
	}
	.dots {
		flex: none;
		width: 18px;
		height: 18px;
		margin-block-start: 2px;
		border-radius: 50%;
		border: 3px solid var(--rule);
		border-block-start-color: var(--ink);
		animation: spin 0.9s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (min-width: 760px) {
		.state {
			padding-inline: 30px;
		}
	}
</style>
