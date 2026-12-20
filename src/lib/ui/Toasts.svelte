<!-- Where toasts appear: above the bottom bar on a phone, at the far bottom corner on a computer. -->
<script lang="ts">
	import type { Toast } from '#lib/app/toast.svelte.ts';

	let { items, closeLabel, onclose }: { items: Toast[]; closeLabel: string; onclose: (id: number) => void } =
		$props();
</script>

<div class="toasts" role="status" aria-live="polite">
	{#each items as item (item.id)}
		<div class="toast {item.tone}">
			<p>{item.text}</p>
			<button type="button" aria-label={closeLabel} onclick={() => onclose(item.id)}>
				<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
			</button>
		</div>
	{/each}
</div>

<style>
	.toasts {
		position: fixed;
		z-index: 30;
		inset-inline: 12px;
		inset-block-end: calc(var(--bar) + max(18px, env(safe-area-inset-bottom)) + 10px);
		display: flex;
		flex-direction: column;
		gap: 8px;
		pointer-events: none;
	}
	.toast {
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 8px;
		padding-inline: 16px 4px;
		background: var(--ink);
		color: var(--paper);
		border-radius: var(--r-btn);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.2);
	}
	.toast.refused {
		border-inline-start: 6px solid var(--live);
	}
	p {
		flex: 1;
		margin: 12px 0;
	}
	button {
		flex: none;
		width: var(--tap);
		height: var(--tap);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: transparent;
		color: inherit;
		border: 0;
		border-radius: var(--r-btn);
		cursor: pointer;
	}
	@media (min-width: 760px) {
		.toasts {
			inset-inline: auto 24px;
			inset-block-end: 24px;
			width: min(380px, calc(100% - 48px));
		}
	}
</style>
