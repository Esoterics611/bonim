<!--
	A sheet: from the bottom on a phone, from the far side on a computer.
	Uses <dialog>, so focus stays inside, Escape closes it, and focus returns to the opener.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		closeLabel,
		children
	}: { open?: boolean; title: string; closeLabel: string; children: Snippet } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	const titleId = $props.id();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	aria-labelledby={titleId}
	onclose={() => (open = false)}
	onclick={(e) => {
		// A tap on the dimmed page outside the sheet closes it.
		if (e.target === dialog) open = false;
	}}
>
	<div class="inner">
		<div class="top">
			<h2 id={titleId}>{title}</h2>
			<button class="close" type="button" onclick={() => (open = false)}>{closeLabel}</button>
		</div>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		border: 0;
		padding: 0;
		margin: 0;
		margin-block-start: auto;
		width: 100%;
		max-width: 100%;
		max-height: 85dvh;
		background: var(--paper);
		color: var(--ink);
		border-start-start-radius: var(--r-card);
		border-start-end-radius: var(--r-card);
		box-shadow: 0 -2px 24px rgb(0 0 0 / 0.18);
	}
	dialog::backdrop {
		background: rgb(22 21 15 / 0.45);
	}
	.inner {
		padding: 18px 20px max(20px, env(safe-area-inset-bottom));
	}
	.top {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		margin-block-end: 12px;
	}
	h2 {
		flex: 1;
		font-size: 23px;
		line-height: 1.18;
	}
	.close {
		min-height: var(--tap);
		padding: 0 14px;
		font: inherit;
		font-weight: 600;
		color: var(--ink);
		background: var(--paper);
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		cursor: pointer;
	}
	@media (min-width: 760px) {
		dialog {
			margin: 0;
			margin-inline-start: auto;
			width: min(420px, 100%);
			height: 100dvh;
			max-height: 100dvh;
			border-radius: 0;
			box-shadow: 0 0 24px rgb(0 0 0 / 0.18);
		}
	}
</style>
