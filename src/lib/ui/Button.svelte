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
	<a class={['btn', tone === 'outline' ? 'edge' : tone, { wide }]} {href}>{@render children()}</a>
{:else}
	<button class={['btn', tone === 'outline' ? 'edge' : tone, { wide }]} type="button" {...rest}>{@render children()}</button>
{/if}

<style>
	.btn {
		min-height: 46px;
		min-width: var(--tap);
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 0 20px;
		border: 1px solid transparent;
		border-radius: var(--r-btn);
		font: inherit;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		user-select: none;
		transition:
			background var(--fast) var(--ease),
			border-color var(--fast) var(--ease),
			box-shadow var(--fast) var(--ease),
			transform var(--fast) var(--ease);
	}
	.btn:active:not(:disabled) {
		transform: scale(0.98);
	}
	.wide {
		width: 100%;
	}
	.main {
		background: var(--ink);
		color: var(--paper);
		box-shadow: 0 1px 2px rgb(22 21 15 / 0.2), 0 4px 12px -4px rgb(22 21 15 / 0.35);
	}
	.main:hover:not(:disabled) {
		background: var(--ink-soft);
	}
	.now {
		background: var(--guide);
		color: var(--on-guide);
		box-shadow: 0 1px 2px rgb(122 92 0 / 0.25), 0 4px 12px -4px rgb(122 92 0 / 0.4);
	}
	.now:hover:not(:disabled) {
		filter: brightness(0.97);
	}
	/* "outline" is a Tailwind utility (outline: 1px): the class is "edge". */
	.edge {
		background: var(--paper);
		color: var(--ink);
		border-color: var(--rule-strong);
		box-shadow: 0 1px 2px rgb(22 21 15 / 0.05);
	}
	.edge:hover:not(:disabled) {
		border-color: var(--ink);
	}
	.quiet {
		min-height: var(--tap);
		padding: 0 12px;
		background: transparent;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: var(--rule-strong);
		text-decoration-thickness: 1.5px;
		text-underline-offset: 4px;
	}
	.quiet:hover:not(:disabled) {
		background: var(--sunk);
		text-decoration-color: currentColor;
	}
	.btn:disabled,
	.btn[aria-disabled='true'] {
		cursor: not-allowed;
		background: var(--sunk);
		color: var(--muted);
		border-color: transparent;
		box-shadow: none;
	}
	.btn[aria-pressed='true'] {
		background: var(--ink);
		color: var(--paper);
		border-color: var(--ink);
	}
</style>
