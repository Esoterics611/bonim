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
		<span class="handle" aria-hidden="true"></span>
		<div class="top">
			<h2 id={titleId}>{title}</h2>
			<button class="close" type="button" aria-label={closeLabel} title={closeLabel} onclick={() => (open = false)}>
				<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
			</button>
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
		max-height: 88dvh;
		box-sizing: border-box;
		background: var(--paper);
		color: var(--ink);
		border-start-start-radius: var(--r-hero);
		border-start-end-radius: var(--r-hero);
		box-shadow: var(--sh-3);
		overscroll-behavior: contain;
	}
	dialog[open] {
		animation: up var(--slow) var(--ease-out);
	}
	dialog::backdrop {
		background: rgb(22 21 15 / 0.42);
		backdrop-filter: blur(2px);
		animation: fade var(--mid) var(--ease);
	}
	@keyframes up {
		from {
			transform: translateY(40px);
			opacity: 0.4;
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	.inner {
		padding: 10px 20px max(24px, env(safe-area-inset-bottom));
	}
	.handle {
		display: block;
		width: 40px;
		height: 5px;
		margin: 0 auto 12px;
		border-radius: var(--r-pill);
		background: var(--rule-strong);
	}
	.top {
		position: sticky;
		inset-block-start: 0;
		display: flex;
		z-index: 1;
		align-items: center;
		gap: 12px;
		margin-block-end: 14px;
		padding-block: 4px;
		background: var(--paper);
	}
	h2 {
		flex: 1;
		font: 900 var(--t-2xl) var(--font-ui);
		line-height: 1.15;
	}
	.close {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		padding: 0;
		color: var(--ink);
		background: var(--sunk);
		border: 0;
		border-radius: var(--r-pill);
		cursor: pointer;
		transition: background var(--fast) var(--ease);
	}
	.close:hover {
		background: var(--rule);
	}
	@media (min-width: 760px) {
		dialog {
			margin: 12px;
			margin-inline-start: auto;
			width: min(460px, calc(100% - 24px));
			height: calc(100dvh - 24px);
			max-height: calc(100dvh - 24px);
			border-radius: var(--r-hero);
		}
		dialog[open] {
			animation-name: side;
		}
		@keyframes side {
			from {
				transform: translateX(-24px);
				opacity: 0;
			}
		}
		:global([dir='ltr']) dialog[open] {
			animation-name: side-ltr;
		}
		@keyframes side-ltr {
			from {
				transform: translateX(24px);
				opacity: 0;
			}
		}
		.inner {
			padding: 22px 26px 28px;
		}
		.handle {
			display: none;
		}
	}
</style>
