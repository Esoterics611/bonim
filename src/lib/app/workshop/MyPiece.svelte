<!-- A piece in its holder's hands: read it, mark one thing in it, write what it says. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import type { Piece } from '#lib/server/workshop.ts';
	import { act } from './act.ts';

	let { piece, cohortId, workshopId }: { piece: Piece; cohortId: string; workshopId: string } = $props();
	// svelte-ignore state_referenced_locally
	let pick = $state(piece.mark?.pick ?? null);
	// svelte-ignore state_referenced_locally
	let text = $state(piece.mark?.text ?? '');
	const changed = $derived(pick !== (piece.mark?.pick ?? null) || text.trim() !== (piece.mark?.text ?? ''));
	let busy = $state(false);

	/** Each cell, line or paragraph can be marked: by a tap, or with the keyboard. One at a time. */
	const picking = (el: HTMLElement) => {
		const all = [...el.querySelectorAll<HTMLElement>('[data-pick]')];
		for (const x of all) {
			x.tabIndex = 0;
			x.setAttribute('role', 'button');
		}
		const choose = (e: Event) => {
			if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
			const x = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]');
			if (!x || (e.target as HTMLElement).closest('a')) return;
			e.preventDefault();
			const n = Number(x.dataset.pick);
			pick = pick === n ? null : n;
		};
		el.addEventListener('click', choose);
		el.addEventListener('keydown', choose);
		$effect(() => {
			for (const x of all) {
				x.classList.toggle('picked', Number(x.dataset.pick) === pick);
				x.setAttribute('aria-pressed', String(Number(x.dataset.pick) === pick));
			}
		});
		return () => {
			el.removeEventListener('click', choose);
			el.removeEventListener('keydown', choose);
		};
	};
	async function save(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		if (await act({ type: 'markPart', cohortId, workshopId, partId: piece.id, pick, text })) toast(t('ws.markKept'));
		busy = false;
	}
</script>

<div>
	<p class="kind">{t(piece.told ? 'ws.partToldKind' : 'ws.partKind')}</p>
	<h1 dir="auto">{piece.title}</h1>
</div>
<div class="piece" dir="auto" {@attach picking}>{@html piece.html}</div>
<form class="deep" onsubmit={save}>
	<label for="mark-{piece.id}">{t('ws.markLabel')}</label>
	<textarea id="mark-{piece.id}" rows="2" maxlength="280" dir="auto" placeholder={t('ws.markHint')} bind:value={text}></textarea>
	{#if changed}<button class="small" disabled={busy}>{t('try.saySave')}</button>{/if}
</form>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 35px;
		line-height: 1.03;
	}
	/* Words stand on the colour; a table is a white card. */
	.piece {
		display: grid;
		gap: 13px;
		font-size: 17px;
		line-height: 1.42;
	}
	.piece :global(table) {
		inline-size: 100%;
		overflow: hidden;
		border-collapse: collapse;
		border-radius: 26px;
		background: #ffffff;
		color: #15131f;
	}
	.piece :global(:is(th, td)) {
		padding: 11px 14px;
		text-align: start;
	}
	.piece :global(tr + tr),
	.piece :global(tbody tr) {
		border-block-start: 2px solid #d3dbff;
	}
	.piece :global(:is(ul, ol)) {
		display: grid;
		gap: 6px;
		margin: 0;
		padding: 12px 18px;
		border-radius: 22px;
		background: #ffffff;
		color: #15131f;
		list-style: none;
	}
	.piece :global(li) {
		padding: 8px 6px;
		border-radius: 10px;
	}
	.piece :global([data-pick]) {
		cursor: pointer;
	}
	.piece :global(p[data-pick]) {
		border-radius: 10px;
	}
	.piece :global(.picked) {
		background: #ffb300;
		color: #15131f;
	}
	.piece :global(p.picked) {
		padding: 6px 10px;
	}
	form {
		display: grid;
		gap: 8px;
		border-radius: 22px;
	}
	label {
		font-size: 15px;
		font-weight: 500;
	}
	textarea {
		padding: 10px 14px;
		font-size: 18px;
		font-weight: 700;
	}
	.small {
		justify-self: start;
	}
</style>
