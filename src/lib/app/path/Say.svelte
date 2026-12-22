<!-- How a try ends: its question, and one sentence. A small sheet from the bottom. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { SAID } from '#lib/domain/path.ts';

	let { open = $bindable(false), ask, partner, was = '', send }: { open?: boolean; ask?: string; partner: string; was?: string; send: (said: string) => Promise<boolean> } = $props();
	let dialog: HTMLDialogElement | undefined = $state();
	// svelte-ignore state_referenced_locally
	let said = $state(was);
	let busy = $state(false);
	const id = $props.id();
	$effect(() => {
		if (open && !dialog?.open) {
			if (!said) said = was;
			dialog?.showModal();
		}
		if (!open && dialog?.open) dialog.close();
	});
	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!said.trim() || busy) return;
		busy = true;
		if (await send(said.trim())) open = false;
		busy = false;
	}
</script>

<dialog bind:this={dialog} aria-labelledby="{id}-ask" onclose={() => (open = false)} onclick={(e) => e.target === dialog && (open = false)}>
	<form onsubmit={submit}>
		<div class="ask" id="{id}-ask">{#if ask}{@html ask}{:else}{t('try.sayLabel')}{/if}</div>
		<label for={id}>{t('try.sayLabel')}</label>
		<!-- svelte-ignore a11y_autofocus -->
		<textarea {id} rows="2" maxlength={SAID} dir="auto" required autofocus bind:value={said}></textarea>
		<p>{partner ? t('try.sayWho', { name: partner }) : t('try.sayWhoAlone')}</p>
		<div class="row">
			<button class="go" disabled={busy || !said.trim()}>{t(was ? 'try.saySave' : 'try.saySend')}</button>
			<button type="button" class="no" onclick={() => (open = false)}>{t('page.cancel')}</button>
		</div>
	</form>
</dialog>

<style>
	dialog {
		inset: auto 0 0;
		inline-size: 100%;
		max-inline-size: 560px;
		box-sizing: border-box;
		margin: auto auto 0;
		padding: 24px 24px max(22px, env(safe-area-inset-bottom));
		border: 0;
		border-radius: 30px 30px 0 0;
		background: var(--p-ground);
		color: var(--p-ink);
		font-family: var(--font-ui);
	}
	dialog::backdrop {
		background: rgb(21 19 31 / 0.45);
	}
	.ask {
		font-size: 21px;
		font-weight: 700;
		line-height: 1.3;
	}
	.ask :global(p) {
		margin: 0;
	}
	label {
		display: block;
		margin: 16px 0 6px;
		font-size: 15px;
		font-weight: 500;
	}
	textarea {
		inline-size: 100%;
		border: 2px solid var(--p-ink);
		border-radius: 18px;
		background: var(--p-ground);
		color: var(--p-ink);
		font: 400 17.5px/1.45 var(--font-ui);
		resize: none;
	}
	p {
		margin: 6px 0 14px;
		font-size: 14.5px;
	}
	.row {
		display: flex;
		gap: 10px;
	}
	.row button {
		min-block-size: 54px;
		padding-inline: 22px;
		border: 0;
		border-radius: 27px;
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
	.go {
		flex: 1;
		background: var(--f);
		color: var(--on);
	}
	.go:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.no {
		background: var(--p-card);
		color: var(--p-ink);
	}
	button:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
</style>
