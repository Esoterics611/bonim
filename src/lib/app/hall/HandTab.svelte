<!--
	Raise a hand from any page: a tab on the edge while a guide is walking around, or while my hand
	is up. It says when the guide is coming, and sits me down at the same table.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { handUp } from '#lib/domain/hall.ts';
	import type { Hand, Table } from '#lib/domain/types.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { hall } from './firebase.ts';
	import { beat } from './presence.svelte.ts';
	import { seat } from './seat.svelte.ts';

	let hand = $state<Hand | null>(null);
	let offices = $state<Table[]>([]);
	let me = $state('');
	let now = $state(Date.now());
	let asking = $state(false);
	let line = $state('');
	let busy = $state(false);

	$effect(() => {
		const c = beat.cohort;
		if (!c) return;
		let stops: (() => void)[] = [];
		let over = false;
		const tick = setInterval(() => (now = Date.now()), 20_000);
		void hall()
			.then(({ db, f, uid }) => {
				if (over) return;
				me = uid;
				stops = [
					f.onSnapshot(f.doc(db, `cohorts/${c}/hands/${uid}`), (d) => (hand = (d.data() as Hand | undefined) ?? null), () => {}),
					f.onSnapshot(f.collection(db, `cohorts/${c}/tables`), (s) => (offices = s.docs.map((d) => d.data() as Table)), () => {})
				];
			})
			.catch(() => {});
		return () => {
			over = true;
			clearInterval(tick);
			stops.forEach((s) => s());
		};
	});

	const up = $derived(!!hand && handUp(hand, now));
	const guides = $derived(offices.filter((o) => Date.parse(o.until) > now));
	// Guides raise no hand. An evening has its own hand, Explain is quiet, and Who is here says it all itself.
	const quiet = $derived(/^\/(path\/explain|here|desk)|\/live$/.test(page.url.pathname) || !!page.data.me?.owner || guides.some((o) => o.guideId === me));
	const shown = $derived(!!beat.cohort && !quiet && (up || guides.length > 0));

	async function run(cmd: Parameters<typeof send>[0]) {
		busy = true;
		const r = await send(cmd, t('app.offline'));
		busy = false;
		if (!r.ok && 'message' in r) toast(r.message, 'refused');
		return r.ok;
	}
	async function raise(e: SubmitEvent) {
		e.preventDefault();
		if (await run({ type: 'callGuide', cohortId: beat.cohort, where: page.url.pathname, text: line })) ((asking = false), (line = ''));
	}
	async function sit() {
		const h = hand!;
		const said = await seat.sit(beat.cohort, h.room, h.coming!.name, me);
		if (said !== null) return void toast(said || t('room.cantSit'), 'refused');
		await run({ type: 'dropHand', cohortId: beat.cohort });
	}
</script>

{#if shown}
	{#if up && hand?.coming}
		<div class="coming" role="status"><b>{t('here.coming', { name: hand.coming.name })}</b><button disabled={busy} onclick={sit}>{t('here.sit')}</button></div>
	{:else}
		<button class={['tab', { up }]} onclick={() => (asking = true)} aria-label={t(up ? 'here.handUp' : 'here.hand')}>
			<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V12V8.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4.3 15a1.6 1.6 0 0 1 2.4-2.1Z" /></svg>
		</button>
	{/if}
{/if}
<Sheet bind:open={asking} title={t(up ? 'here.handUp' : 'here.hand')} closeLabel={t('app.close')}>
	<p>{t('here.handSays')}</p>
	{#if up}<button class="go" disabled={busy} onclick={async () => (await run({ type: 'dropHand', cohortId: beat.cohort })) && (asking = false)}>{t('here.handDown')}</button>
	{:else}
		<form onsubmit={raise}><label>{t('here.handLine')}<input bind:value={line} maxlength="120" dir="auto" /></label><button class="go" disabled={busy}>{t('here.hand')}</button></form>
	{/if}
</Sheet>

<style>
	.tab {
		position: fixed;
		inset-inline-end: 0;
		inset-block-start: 38dvh;
		z-index: 15;
		display: grid;
		place-items: center;
		inline-size: 46px;
		block-size: 58px;
		border: 0;
		border-start-start-radius: 23px;
		border-end-start-radius: 23px;
		background: #ffb300;
		color: #15131f;
		cursor: pointer;
	}
	.tab.up {
		background: #15131f;
		color: #ffb300;
	}
	path {
		fill: none;
		stroke: currentcolor;
		stroke-width: 1.8;
		stroke-linejoin: round;
	}
	.coming {
		position: fixed;
		inset-inline: 14px;
		inset-block-start: max(14px, env(safe-area-inset-top));
		z-index: 25;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		max-inline-size: 460px;
		margin-inline: auto;
		padding: 12px 14px 12px 12px;
		border-radius: 30px;
		background: #15131f;
		color: #ffffff;
		font-family: var(--font-ui);
	}
	.coming b {
		padding-inline-start: 8px;
		font-size: 17px;
	}
	.coming button,
	.go {
		min-block-size: 48px;
		padding-inline: 24px;
		border: 0;
		border-radius: 24px;
		background: #ffb300;
		color: #15131f;
		font: 700 17px var(--font-ui);
		cursor: pointer;
	}
	form,
	label {
		display: grid;
		gap: 10px;
	}
	form {
		margin-block-start: 14px;
	}
	p {
		margin: 0;
	}
	button:focus-visible {
		outline: 3px solid #2b50ff;
		outline-offset: 2px;
	}
</style>
