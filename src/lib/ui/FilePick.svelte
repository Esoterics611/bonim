<!--
	A file field that speaks Hebrew: the browser's own button says "Choose File" in the browser's
	language, so it is hidden and a button of ours stands in, with the chosen file's name.
-->
<script lang="ts">
	interface Props {
		id: string;
		name: string;
		accept: string;
		label: string;
		none: string;
	}
	let { id, name, accept, label, none }: Props = $props();
	let chosen = $state('');
</script>

<label class="pick" for={id}>
	<input {id} {name} type="file" {accept} onchange={(e) => (chosen = e.currentTarget.files?.[0]?.name ?? '')} />
	<span class="face">{label}</span>
	<span class="name" dir="auto">{chosen || none}</span>
</label>

<style>
	.pick {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		cursor: pointer;
	}
	input {
		position: absolute;
		inset: 0;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.face {
		min-height: var(--tap, 44px);
		display: inline-flex;
		align-items: center;
		padding-inline: 16px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font-weight: 600;
		white-space: nowrap;
	}
	.pick:focus-within .face {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
	.name {
		color: var(--ink-soft);
		font-size: var(--t-sm, 14px);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
