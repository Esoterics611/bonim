<!-- order: put the cards in order. By the arrows beside each, or by dragging one. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { inPlace, mixed, type Order } from '#lib/domain/play.ts';
	import Result from './Result.svelte';
	import Still from './Still.svelte';

	let { play }: { play: Order } = $props();
	// svelte-ignore state_referenced_locally
	let order = $state(mixed(play.cards));
	let checked = $state(false);
	let awake = $state(false);
	onMount(() => void (awake = true));
	const right = $derived(inPlace(order));
	let list: HTMLElement | undefined = $state();
	let held = $state(-1);

	function move(from: number, to: number) {
		if (to < 0 || to >= order.length || to === from) return;
		const card = order[from];
		const rest = order.filter((_, i) => i !== from);
		order = [...rest.slice(0, to), card, ...rest.slice(to)];
		checked = false;
	}
	/** The arrow stays under the finger: focus goes with the card. */
	function step(e: MouseEvent, i: number, by: number) {
		const card = order[i];
		move(i, i + by);
		const which = (e.currentTarget as HTMLElement).dataset.by;
		queueMicrotask(() => {
			const li = list?.querySelector(`[data-card="${card}"]`);
			((li?.querySelector(`[data-by="${which}"]:not(:disabled)`) ?? li?.querySelector('button:not(:disabled)')) as HTMLElement | null)?.focus();
		});
	}
	function drag(e: PointerEvent) {
		if (held < 0 || !list) return;
		const rows = [...list.children].map((el) => el.getBoundingClientRect());
		const to = rows.findIndex((r) => e.clientY < r.bottom);
		const at = order.indexOf(held);
		if (to >= 0 && to !== at) move(at, to);
	}
</script>

<ol class="cards" bind:this={list}>
	{#each order as card, i (card)}
		<li data-card={card} class={{ held: held === card, ok: checked && card === i }}>
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<span
				class="words"
				dir="auto"
				onpointerdown={(e) => {
					if (!awake || (e.pointerType === 'mouse' && e.button)) return;
					held = card;
					e.currentTarget.setPointerCapture(e.pointerId);
				}}
				onpointermove={drag}
				onpointerup={() => (held = -1)}
				onpointercancel={() => (held = -1)}>{play.cards[card]}</span
			>
			{#if awake}
				<span class="arrows">
					<button type="button" data-by="up" disabled={!i} onclick={(e) => step(e, i, -1)} aria-label={t('try.up', { card: play.cards[card] })}>↑</button>
					<button type="button" data-by="down" disabled={i === order.length - 1} onclick={(e) => step(e, i, 1)} aria-label={t('try.down', { card: play.cards[card] })}>↓</button>
				</span>
			{/if}
		</li>
	{/each}
</ol>
{#if !awake}<Still still={play.still} />{:else if checked}
	<Result n={String(right)} text={right === order.length ? t('try.allInPlace') : t('try.inPlace', { of: order.length })} note={play.note} />
{:else}<button type="button" class="check" onclick={() => (checked = true)}>{t('try.check')}</button>{/if}

<style>
	.cards {
		list-style: none;
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		align-items: center;
		gap: 8px;
		min-block-size: 56px;
		padding: 6px 16px 6px 8px;
		padding-inline: 16px 8px;
		box-sizing: border-box;
		border: 3px solid transparent;
		border-radius: 22px;
		background: var(--p-ground);
	}
	.held {
		border-color: var(--p-ink);
	}
	.ok {
		border-color: var(--f);
	}
	.words {
		flex: 1;
		align-self: stretch;
		align-content: center;
		font-size: 16px;
		font-weight: 500;
		line-height: 1.3;
		cursor: grab;
		touch-action: none;
		user-select: none;
	}
	.arrows {
		display: flex;
	}
	.arrows button {
		inline-size: 44px;
		block-size: 44px;
		border: 0;
		border-radius: 22px;
		background: none;
		color: var(--p-ink);
		font: 700 22px var(--font-ui);
		cursor: pointer;
	}
	.arrows button:disabled {
		opacity: 0.25;
		cursor: default;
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
	button:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
</style>
