<!-- Report: to a guide and the owner, never to the person it is about (IN_YOUR_CORNER.md). -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { reporting } from './report.svelte.ts';

	let why = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		const r = await send({ type: 'report', cohortId: reporting.cohortId, kind: reporting.kind, ref: reporting.ref, why }, t('app.offline'));
		busy = false;
		if (!r.ok) return void toast('message' in r && r.message ? r.message : t('app.offline'), 'refused');
		why = '';
		reporting.open = false;
		toast(t('report.sent'));
	}
</script>

<Sheet bind:open={reporting.open} title={reporting.title || t('report.title')} closeLabel={t('app.close')}>
	<form class="report" onsubmit={submit}>
		<p class="hint">{t('report.hint')}</p>
		<label for="report-why">{t('report.why')}</label>
		<textarea id="report-why" dir="auto" bind:value={why} rows="4" maxlength="1000"></textarea>
		<Button type="submit" tone="main" disabled={busy}>{t('report.send')}</Button>
	</form>
</Sheet>

<style>
	.report {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.hint {
		margin: 0;
		color: var(--muted);
	}
	label {
		font-weight: 600;
	}
	textarea {
		font: inherit;
		font-size: 16px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		padding: 10px;
		background: var(--paper);
		color: var(--ink);
	}
</style>
