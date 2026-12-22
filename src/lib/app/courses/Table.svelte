<!-- The seats of a group round one table: design/onboarding/3-group.png. `you` is lit. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { faceTone } from '#lib/app/workshop/tones.ts';

	/** `letters`: who sits, in the order they came; empty for a taken seat that is not shown. `at`: my place among them. */
	let { seats, letters, you, at, children }: { seats: number; letters: string[]; you?: string; at?: number; children: Snippet } = $props();
	const size = $derived(seats > 16 ? 38 : seats > 12 ? 44 : 52);
	// People do not fill a table from one end: each next one sits a few chairs on.
	const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
	const step = $derived.by(() => {
		let s = Math.max(1, Math.round(seats * 0.4));
		while (gcd(s, seats) !== 1) s++;
		return s;
	});
	const mine = $derived(you === undefined ? -1 : (at ?? letters.length));
	const chairs = $derived(
		Array.from({ length: seats }, (_, k) => {
			const a = -Math.PI / 2 + (((k * step) % seats) * 2 * Math.PI) / seats;
			return { k, x: 50 + 40.35 * Math.cos(a), y: 50 + 40.7 * Math.sin(a), letter: letters[k], taken: k < letters.length, tone: faceTone(1 + (k % 5)) }; // never amber: that is you
		})
	);
</script>

<div class="round" style:--s="{size}px">
	<div class="top">{@render children()}</div>
	{#each chairs as c (c.k)}
		{#if c.k === mine}<span class={['you', { one: [...you!].length === 1 }]} style:left="{c.x}%" style:top="{c.y}%">{you}</span>
		{:else if c.taken}<span class={['taken', { some: !c.letter }]} style:left="{c.x}%" style:top="{c.y}%" style:background={c.letter ? c.tone.bg : undefined} style:color={c.tone.on} aria-hidden="true">{c.letter}</span>
		{:else}<span class="free" style:left="{c.x}%" style:top="{c.y}%" aria-hidden="true"></span>{/if}
	{/each}
</div>

<style>
	/* A circle has no reading direction: left and top are places on it. */
	.round {
		position: relative;
		inline-size: 100%;
		max-inline-size: 342px;
		aspect-ratio: 342 / 300;
		margin-inline: auto;
	}
	.top {
		position: absolute;
		inset: 21% 19.3%;
		display: grid;
		place-content: center;
		border-radius: 86px;
		background: var(--pale);
		text-align: center;
		line-height: 1.25;
	}
	span {
		position: absolute;
		display: grid;
		place-items: center;
		box-sizing: border-box;
		inline-size: var(--s);
		block-size: var(--s);
		border-radius: 50%;
		translate: -50% -50%;
		font-size: calc(var(--s) * 0.42);
		font-weight: 700;
	}
	.free {
		border: 3px dashed var(--rule-strong);
	}
	.some {
		background: var(--rule-strong);
	}
	.you {
		z-index: 1;
		inline-size: calc(var(--s) + 10px);
		block-size: calc(var(--s) + 10px);
		background: #ffb300;
		box-shadow: 0 0 0 7px color-mix(in srgb, #ffb300 30%, var(--p-ground));
		color: #15131f;
		font-size: 15px;
	}
	.you.one {
		font-size: 24px;
	}
</style>
