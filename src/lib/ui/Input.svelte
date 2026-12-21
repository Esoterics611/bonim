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
		gap: 6px;
		max-width: 28rem;
	}
	label {
		font-weight: 600;
		font-size: 15px;
	}
	.hint {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	input {
		min-height: 48px;
	}
	input[aria-invalid='true'] {
		border-color: var(--live);
		box-shadow: 0 0 0 3px var(--live-weak);
	}
	.error {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		color: var(--live);
	}
</style>
