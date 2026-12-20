<!--
	A button, or a link that looks like one when given href.
	Black is the main action. Yellow is the guide's "now". Outline is everything else.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & {
		tone?: 'main' | 'now' | 'outline' | 'quiet';
		href?: string;
		wide?: boolean;
		children: Snippet;
	};
	let { tone = 'outline', href, wide = false, children, ...rest }: Props = $props();
</script>

{#if href}
	<a class={['btn', tone, { wide }]} {href}>{@render children()}</a>
{:else}
	<button class={['btn', tone, { wide }]} type="button" {...rest}>{@render children()}</button>
{/if}

<style>
	.btn {
		min-height: var(--tap);
		min-width: var(--tap);
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 0 18px;
		border: var(--line) solid transparent;
		border-radius: var(--r-btn);
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;
	}
	.wide {
		width: 100%;
	}
	.main {
		background: var(--ink);
		color: var(--paper);
	}
	.now {
		background: var(--guide);
		color: var(--on-guide);
		border-color: var(--on-guide);
	}
	.outline {
		background: var(--paper);
		color: var(--ink);
		border-color: var(--ink);
	}
	.quiet {
		background: transparent;
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.btn:hover:not(:disabled) {
		filter: brightness(0.94);
	}
	.btn:disabled,
	.btn[aria-disabled='true'] {
		cursor: not-allowed;
		background: var(--ground);
		color: var(--muted);
		border-color: var(--rule);
	}
	.btn[aria-pressed='true'] {
		background: var(--ink);
		color: var(--paper);
		border-color: var(--ink);
	}
</style>
