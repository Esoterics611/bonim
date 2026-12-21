<!--
	A short label. The colour has one meaning (atlas/DESIGN.md), and the word is always there.
	live: red, only live and recording. guide: yellow. member: blue. done: black. plain: grey.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { tone = 'plain', children }: { tone?: 'live' | 'guide' | 'member' | 'done' | 'plain'; children: Snippet } =
		$props();
</script>

<span class="chip {tone}">
	{#if tone === 'live'}<span class="dot" aria-hidden="true"></span>{/if}
	{@render children()}
</span>

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.35;
		border-radius: var(--r-pill);
		white-space: nowrap;
	}
	.live {
		background: var(--live);
		color: var(--on-live);
	}
	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
		animation: pulse 1.6s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			opacity: 0.35;
		}
	}
	.guide {
		background: var(--guide);
		color: var(--on-guide);
	}
	.member {
		background: var(--member-weak);
		color: var(--member);
	}
	.done {
		background: var(--ink);
		color: var(--paper);
	}
	.plain {
		background: var(--sunk);
		color: var(--ink-soft);
	}
</style>
