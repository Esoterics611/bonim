<!--
	Works along a path, one under another: design/path/open.png. The line runs from capsule to
	capsule whatever the height of what stands beside it. For the open night and the front page.
-->
<script lang="ts" generics="T extends { key: string; field: Field }">
	import type { Snippet } from 'svelte';
	import type { Field } from '#lib/domain/types.ts';
	let { items, stop, hollow = false }: { items: T[]; stop: Snippet<[T]>; /** Ahead, not behind: open capsules. */ hollow?: boolean } = $props();
</script>

<ol>
	{#each items as x, i (x.key)}
		{const next = $derived(items[i + 1])}
		<li class={{ even: i % 2, hollow }} id="w-{x.key}" style:--f="var(--f-{x.field})" style:--on="var(--f-{x.field}-on)" style:--pale="var(--f-{x.field}-pale)">
			{#if next}<svg viewBox="0 0 390 100" preserveAspectRatio="none" aria-hidden="true"><path d={i % 2 ? 'M328 0C328 55 62 50 62 100' : 'M62 0C62 55 328 50 328 100'} vector-effect="non-scaling-stroke" /></svg>{/if}
			<i aria-hidden="true"></i>
			<div>{@render stop(x)}</div>
		</li>
	{/each}
</ol>

<style>
	ol {
		position: relative;
		inline-size: 390px;
		max-inline-size: 100%;
		margin: 0 auto;
		padding: 0;
		list-style: none;
		direction: ltr;
	}
	li {
		position: relative;
		display: flex;
		justify-content: flex-end;
		min-block-size: 236px;
		box-sizing: border-box;
		padding: 0 11.3% 26px 0;
	}
	li.even {
		justify-content: flex-start;
		padding: 0 0 26px 11.3%;
	}
	/* From the middle of this capsule to the top of the next. */
	svg {
		position: absolute;
		inset: 150px 0 auto;
		inline-size: 100%;
		block-size: calc(100% - 90px);
	}
	path {
		fill: none;
		stroke: var(--f);
		stroke-width: 27;
	}
	i {
		position: absolute;
		inset-block-start: 50px;
		left: 8.2%;
		inline-size: 60px;
		block-size: 160px;
		box-sizing: border-box;
		border-radius: 30px;
		background: var(--f);
	}
	.even i {
		left: auto;
		right: 8.2%;
	}
	.hollow path {
		stroke: var(--pale);
	}
	.hollow i {
		border: 5px solid var(--f);
		background: var(--p-ground);
	}
	div {
		position: relative;
		flex: none;
		inline-size: 57.5%;
		direction: rtl;
	}
</style>
