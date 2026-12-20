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
		font-size: 14px;
		font-weight: 700;
		line-height: 1.3;
		border-radius: 999px;
		white-space: nowrap;
	}
	.live {
		background: var(--live);
		color: var(--on-live);
	}
	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: currentColor;
	}
	.guide {
		background: var(--guide);
		color: var(--on-guide);
	}
	.member {
		background: var(--member);
		color: var(--on-member);
	}
	.done {
		background: var(--ink);
		color: var(--paper);
	}
	.plain {
		background: var(--ground);
		color: var(--ink);
		border: 1px solid var(--rule);
	}
</style>
