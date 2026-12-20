<!-- A text field with its label, a hint, and the reason when it is refused. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & {
		id: string;
		label: string;
		hint?: string;
		error?: string;
		value?: string;
	};
	let { id, label, hint, error, value = $bindable(''), ...rest }: Props = $props();
	const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined);
</script>

<div class="field">
	<label for={id}>{label}</label>
	{#if hint}<p class="hint" id="{id}-hint">{hint}</p>{/if}
	<input {id} bind:value aria-invalid={error ? 'true' : undefined} aria-describedby={described} {...rest} />
	{#if error}<p class="error" id="{id}-error">{error}</p>{/if}
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		max-width: 28rem;
	}
	label {
		font-weight: 600;
	}
	.hint {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	input {
		min-height: var(--tap);
		box-sizing: border-box;
		padding: 0 12px;
		font: inherit;
		font-size: 16px; /* 16px stops phones zooming in on focus */
		color: var(--ink);
		background: var(--paper);
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
	}
	input[aria-invalid='true'] {
		border-color: var(--live);
		border-width: 2px;
	}
	.error {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
		border-inline-start: 4px solid var(--live);
		padding-inline-start: 8px;
	}
</style>
