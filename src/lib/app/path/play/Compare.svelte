<!-- compare: two things side by side. Mark the rows where they differ. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import type { Compare } from '#lib/domain/play.ts';
	import Result from './Result.svelte';
	import Still from './Still.svelte';

	let { play }: { play: Compare } = $props();
	let marked = $state<number[]>([]);
	let checked = $state(false);
	let awake = $state(false);
	onMount(() => void (awake = true));
	const found = $derived(marked.filter((n) => play.differ.includes(n)).length);
	const extra = $derived(marked.length - found);
	const toggle = (n: number) => {
		marked = marked.includes(n) ? marked.filter((m) => m !== n) : [...marked, n];
		checked = false;
	};
</script>

<div class="card">
	<div class="names" aria-hidden="true"><b dir="auto">{play.a}</b><b dir="auto">{play.b}</b></div>
	{#each play.rows as r, i (i)}
		{const n = i + 1}
		<button type="button" disabled={!awake} aria-pressed={marked.includes(n)} class={{ right: checked && play.differ.includes(n) }} onclick={() => toggle(n)}>
			<span dir="auto"><span class="sr">{play.a}: </span>{r.a}</span><span dir="auto"><span class="sr">{play.b}: </span>{r.b}</span>
		</button>
	{/each}
</div>
{#if !awake}<Still still={play.still} />{:else if checked}
	<Result n={String(found)} text={t('try.found', { of: play.differ.length })} note={extra ? t('try.extra', { n: extra }) : play.note} />
{:else}<button type="button" class="check" disabled={!marked.length} onclick={() => (checked = true)}>{t('try.check')}</button>{/if}

<style>
	.card {
		display: grid;
		gap: 6px;
		padding: 14px 10px;
		border-radius: 26px;
		background: var(--p-ground);
	}
	.names,
	.card button {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		padding: 8px 10px;
		text-align: start;
	}
	.names {
		font-size: 15px;
	}
	.card button {
		min-block-size: 48px;
		border: 3px solid transparent;
		border-radius: 18px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 400 15.5px/1.35 var(--font-ui);
		cursor: pointer;
	}
	.card button[aria-pressed='true'] {
		background: var(--f);
		color: var(--on);
	}
	.card button.right {
		border-color: var(--p-ink);
	}
	.check {
		min-block-size: 48px;
		margin-block-start: 14px;
		padding-inline: 26px;
		border: 0;
		border-radius: 24px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font: 700 17px var(--font-ui);
		cursor: pointer;
	}
	.check:disabled {
		opacity: 0.4;
		cursor: default;
	}
	button:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
	.sr {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
