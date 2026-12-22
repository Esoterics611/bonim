<!--
	Explain, no notes: design/path/explain.png. One question from a real person, a ring of 90
	seconds, and nothing else. Starting again costs nothing: only what is sent is kept.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import { invalidateAll } from '$app/navigation';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { act } from '#lib/app/workshop/act.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import { Take } from '#lib/app/path/take.svelte.ts';
	import type { Voice } from '#lib/domain/types.ts';

	let { data }: PageProps = $props();
	const LIMIT = 90;
	const RING = 2 * Math.PI * 108;
	const take = new Take(LIMIT);
	onMount(() => () => take.drop());

	const at = $derived(data.questions.findIndex((q) => !q.answered));
	const q = $derived(data.questions[at]);
	const over = $derived(data.stage === 'shipped');
	const table = $derived(data.mode === 'live');
	let sending = $state(false);

	async function begin() {
		if (!(await take.start())) toast(t('build.noMic'), 'refused', 7000);
	}
	async function send() {
		if (!take.blob) return;
		sending = true;
		const res = await working(fetch(`/api/explain?cohort=${data.cohortId}&key=${data.key}&q=${at}`, { method: 'POST', headers: { 'content-type': take.blob.type }, body: take.blob })).catch(() => null);
		sending = false;
		if (!res?.ok) {
			// It stays here, to send again.
			toast(((await res?.json().catch(() => null)) as { message?: string } | null)?.message ?? t('app.offline'), 'refused', 7000);
			return;
		}
		take.drop();
		await invalidateAll();
	}
	const leave = (i: number, keep: Voice['keep'] | null) => act(keep ? { type: 'leaveVoice', cohortId: data.cohortId, key: data.key, q: i, keep } : { type: 'removeVoice', cohortId: data.cohortId, id: `${data.key}-${i}` });
	const bars = $derived(Array.from({ length: 54 }, (_, i) => take.levels[i] ?? null));
	const CHOICES = [null, 'cohort', 'course'] as const;
</script>

<PlaceTitle title={t('ex.title')} />

<div class="dark">
	<div class="in">
		<p class="stop"><a href="/path">{t('try.back')}</a><span dir="auto">{t('ex.work', { title: data.title })}</span></p>
		<h1>{data.by ? t('ex.to', { name: data.by }) : t('ex.toAll')}<br />{t('ex.noNotes')}</h1>

		{#if over || (data.questions.length && at < 0)}
			<p class="big" role="status">{t(over ? 'ex.passed' : 'ex.sent')}</p>
			{#if !over}<p>{t('ex.sentSays')}</p>{/if}
			{#each data.questions as x, i (i)}
				{#if x.answered}
					<section class="asked col">
						<p dir="auto">{x.text}</p>
						<audio controls preload="none" src="/api/explain?cohort={data.cohortId}&key={data.key}&q={i}"></audio>
						{#if data.stop}
							<fieldset>
								<legend>{t('ex.leave', { stop: data.stop })}</legend>
								{#each CHOICES as keep (keep)}
									{#if keep !== 'course' || data.adult}<label><input type="radio" name="keep-{i}" checked={x.left === keep} onchange={() => leave(i, keep)} />{t(keep ? `ex.leave.${keep}` : 'ex.leave.no')}</label>{/if}
								{/each}
								<small>{t('ex.leaveHint')}</small>
							</fieldset>
						{/if}
					</section>
				{/if}
			{/each}
			<div class="foot"><a class="go" href={over ? data.work : '/path'}>{t(over ? 'ex.toWork' : 'try.back')}</a></div>
		{:else if data.stage !== 'explain' || !q}
			{#if data.back && data.stage !== 'explain'}<p class="asked col"><b>{t('path.do.sentBack')}</b><span dir="auto">{data.back}</span></p>{/if}
			<p class="big">{t(data.stage === 'explain' ? 'ex.waitQuestion' : 'ex.notNow')}</p>
			<div class="foot"><a class="go" href={data.stage === 'explain' ? '/path' : data.board}>{t(data.stage === 'explain' ? 'try.back' : 'ex.toCard')}</a></div>
		{:else}
			<div class="asked"><Face name={data.by || '?'} i={5} size={38} /><span dir="auto">{q.text}{#if q.file}<small dir="ltr">{q.file}</small>{/if}</span></div>
			{#if data.questions.length > 1}<p class="count">{t('ex.nth', { n: at + 1, of: data.questions.length })}</p>{/if}

			{#if table}
				<p class="big">{t('ex.tableChosen')}</p>
				<p>{t('ex.tableSays', { name: data.by })}</p>
				<div class="foot"><a class="go" href="/here">{t('ex.toTables')}</a><button class="soft" onclick={() => act({ type: 'explainMode', cohortId: data.cohortId, key: data.key, mode: 'recorded' })}>{t('ex.recordInstead')}</button></div>
			{:else}
				<div class="dial" role="timer" aria-label={t('ex.of', { n: LIMIT })}>
					<svg viewBox="0 0 252 252" aria-hidden="true"><circle cx="126" cy="126" r="108" /><circle class="done" cx="126" cy="126" r="108" stroke-dasharray="{(take.seconds / LIMIT) * RING} {RING}" transform="rotate(-90 126 126)" opacity={take.seconds ? 1 : 0} /></svg>
					<div><b>{Math.floor(take.seconds)}</b><span>{t('ex.of', { n: LIMIT })}</span></div>
				</div>
				{#if take.blob}<audio controls src={take.url}></audio>
				{:else}<svg class="wave" viewBox="0 0 342 76" direction="ltr" aria-hidden="true">{#each bars as h, i (i)}{const high = $derived(h === null ? 6 : 8 + h * 60)}<rect x={i * 6.35} y={38 - high / 2} width="3.8" height={high} rx="1.9" class={{ quiet: h === null }} />{/each}</svg>{/if}

				<div class="foot">
					{#if take.blob}
						<button class="go" disabled={sending} onclick={send}>{t('ex.send')}</button><button class="soft" disabled={sending} onclick={begin}>{t('ex.again')}</button>
					{:else if take.on}
						<button class="go" onclick={() => take.stop()}>{t('ex.done')}</button><button class="soft" onclick={begin}>{t('ex.again')}</button>
					{:else}
						<button class="go" onclick={begin}>{t('ex.start')}</button><button class="go other" onclick={() => act({ type: 'explainMode', cohortId: data.cohortId, key: data.key, mode: 'live' })}>{t('ex.table')}</button>
					{/if}
				</div>
				<p class="who">{t('ex.whoHears', { names: [data.by, data.reader].filter((n, i, a) => n && a.indexOf(n) === i).join(', ') })}</p>
			{/if}
		{/if}
	</div>
</div>

<style>
	.dark {
		min-block-size: 100dvh;
		background: #15131f;
		color: #ffffff;
		color-scheme: dark;
		font: 400 16px/1.4 var(--font-ui);
	}
	.in {
		display: flex;
		flex-direction: column;
		gap: 14px;
		max-inline-size: 480px;
		min-block-size: 100dvh;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(16px, env(safe-area-inset-top)) 24px max(24px, env(safe-area-inset-bottom));
	}
	p {
		margin: 0;
	}
	.stop {
		font-size: 15.5px;
		font-weight: 500;
	}
	.stop a {
		display: flex;
		align-items: center;
		inline-size: fit-content;
		min-block-size: 44px;
		color: inherit;
		text-decoration: none;
	}
	h1 {
		margin: -8px 0 6px;
		font: 900 36px/1.04 var(--font-ui);
		letter-spacing: 0;
	}
	.asked {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 16px 18px;
		border-radius: 24px;
		background: #2b1f5c;
		font-size: 18px;
		line-height: 1.38;
	}
	.asked.col {
		flex-direction: column;
	}
	small {
		display: block;
		font-size: 14.5px;
	}
	.count,
	.who {
		font-size: 15.5px;
		line-height: 1.45;
	}
	.big {
		margin-block-start: 12px;
		font-size: 25px;
		font-weight: 700;
		line-height: 1.2;
	}
	.dial {
		position: relative;
		inline-size: min(252px, 38dvh);
		aspect-ratio: 1;
		margin: 14px auto 4px;
	}
	.dial svg {
		inline-size: 100%;
	}
	circle {
		fill: none;
		stroke: #3a3748;
		stroke-width: 22;
	}
	.done {
		stroke: #ffb300;
		stroke-linecap: round;
	}
	.dial div {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
	}
	.dial b {
		font-size: 66px;
		font-weight: 900;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.wave {
		inline-size: 100%;
		block-size: 66px;
	}
	rect {
		fill: #ffffff;
	}
	.quiet {
		fill: #6b6878;
	}
	audio {
		inline-size: 100%;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block-start: auto;
		padding-block-start: 10px;
	}
	.go,
	.soft {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-block-size: 54px;
		padding-inline: 22px;
		border: 0;
		border-radius: 27px;
		background: #ffb300;
		color: #15131f;
		font: 700 18px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.go {
		flex: 1 1 100%;
	}
	.go:has(+ .soft) {
		flex: 1;
	}
	.soft,
	.other {
		background: #3a3748;
		color: #ffffff;
	}
	button:disabled {
		opacity: 0.5;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		font-size: 16px;
	}
	legend {
		padding: 0;
		font-weight: 700;
	}
	label {
		display: flex;
		align-items: center;
		gap: 10px;
		min-block-size: 44px;
	}
	:is(a, button, input):focus-visible {
		outline: 3px solid #ffffff;
		outline-offset: 2px;
	}
</style>
