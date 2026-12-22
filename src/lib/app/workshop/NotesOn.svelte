<!-- Notes pinned on a draft: what works, a question, an idea. design/path/live.png, the left column. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import Face from './Face.svelte';

	type Note = { id: string; kind: 'works' | 'question' | 'idea'; text: string; name: string; i: number };
	let { notes, to = '', add }: { notes: Note[]; to?: string; add?: (kind: Note['kind'], text: string) => Promise<boolean> } = $props();
	let kind = $state<Note['kind']>('works');
	let text = $state('');
	let busy = $state(false);
	const id = $props.id();
	const KINDS = ['works', 'question', 'idea'] as const;
	async function send(e: SubmitEvent) {
		e.preventDefault();
		if (!text.trim() || busy) return;
		busy = true;
		if (await add!(kind, text.trim())) text = '';
		busy = false;
	}
</script>

<div class="notes" aria-live="polite">
	{#each notes as n (n.id)}
		<div class="note {n.kind}"><b>{t(`ws.note.${n.kind}` as Key)}</b><p dir="auto">{n.text}</p><span class="who"><Face name={n.name} i={n.i} size={26} />{n.name}</span></div>
	{:else}<p>{t('ws.noNotes')}</p>{/each}
</div>
{#if add}
	<form class="deep" onsubmit={send}>
		<label for={id}>{t('ws.noteTo', { name: to })}</label>
		<div class="kinds" role="group" aria-label={t('ws.noteKind')}>
			{#each KINDS as k (k)}<button type="button" class="note {k}" aria-pressed={kind === k} onclick={() => (kind = k)}>{t(`ws.note.${k}` as Key)}</button>{/each}
		</div>
		<textarea {id} rows="2" maxlength="300" dir="auto" bind:value={text}></textarea>
		<button class="small" disabled={busy || !text.trim()}>{t('ws.notePin')}</button>
	</form>
{/if}

<style>
	.notes {
		display: grid;
		gap: 12px;
	}
	.note {
		padding: 13px 16px;
		border-radius: 22px;
		background: #c9ecda;
		color: #15131f;
		font-size: 16px;
		line-height: 1.4;
	}
	.question {
		background: #ffebb0;
	}
	.idea {
		background: #ffd9e9;
	}
	.who {
		--ring: transparent;
		display: flex;
		align-items: center;
		gap: 8px;
		margin-block-start: 8px;
		font-size: 14.5px;
		font-weight: 500;
	}
	form {
		display: grid;
		gap: 10px;
	}
	label {
		font-size: 15.5px;
		font-weight: 700;
	}
	textarea {
		padding: 10px 14px;
	}
	.kinds {
		display: flex;
		gap: 6px;
	}
	.kinds button {
		flex: 1;
		min-block-size: 44px;
		padding: 4px;
		border: 3px solid transparent;
		font: 700 15px var(--font-ui);
		cursor: pointer;
	}
	.kinds button[aria-pressed='true'] {
		border-color: #15131f;
	}
	.small {
		justify-self: start;
	}
</style>
