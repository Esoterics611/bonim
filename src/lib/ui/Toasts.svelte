<!-- Where toasts appear: above the bottom bar on a phone, at the far bottom corner on a computer. -->
<script lang="ts">
	import type { Toast } from '#lib/app/toast.svelte.ts';

	let { items, closeLabel, onclose }: { items: Toast[]; closeLabel: string; onclose: (id: number) => void } =
		$props();
</script>

<div class="toasts" role="status" aria-live="polite">
	<!-- Three at most: older ones wait behind (they still close on their own). -->
	{#each items.slice(-3) as item (item.id)}
		<div class="toast {item.tone}">
			{#if item.tone === 'refused'}
				<svg class="mark" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
			{:else}
				<svg class="mark" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
			{/if}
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
		inset-block-end: calc(var(--bar) + max(10px, env(safe-area-inset-bottom)) + 14px);
		display: flex;
		flex-direction: column;
		gap: 8px;
		pointer-events: none;
	}
	.toast {
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 10px;
		padding-inline: 14px 4px;
		background: #15131f; /* before color-mix (iOS 16.2) */
		background: color-mix(in srgb, #15131f 94%, transparent);
		color: #f4f1e4;
		border-radius: 16px;
		box-shadow: var(--sh-3);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		animation: in var(--slow) var(--ease-out);
	}
	@keyframes in {
		from {
			transform: translateY(12px) scale(0.98);
			opacity: 0;
		}
	}
	.mark {
		flex: none;
		color: var(--guide);
	}
	.refused .mark {
		color: #ff8a80;
	}
	p {
		flex: 1;
		margin: 12px 0;
		font-size: 15px;
		line-height: 1.4;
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
		opacity: 0.7;
		border: 0;
		border-radius: 12px;
		cursor: pointer;
	}
	button:hover {
		opacity: 1;
	}
	@media (min-width: 760px) {
		.toasts {
			inset-inline: auto 24px;
			inset-block-end: 24px;
			width: min(400px, calc(100% - 48px));
		}
	}
</style>
