<!-- Waiting for a group: an address, good days and hours, one button. Then it says what will happen, and how to stop. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { t } from '#lib/app/i18n.ts';
	import { HOURS } from '#lib/domain/hall.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Drawing from '#lib/app/courses/Drawing.svelte';
	import { toneOf } from '#lib/app/courses/tone.ts';
	import { weekday } from '#lib/app/courses/when.ts';

	let { data, form }: PageProps = $props();
	const tone = $derived(toneOf(data.course));
	const said = $derived(form && 'error' in form ? (form as { error: string; email?: string; days?: number[]; hours?: string[] }) : null);
	let change = $state(false);
	// Bound, and not set from outside: what was chosen before the script arrived stays (a slow phone).
	// svelte-ignore state_referenced_locally
	let days = $state<number[]>(said?.days ?? data.mine?.days ?? []);
	// svelte-ignore state_referenced_locally
	let hours = $state<string[]>(said?.hours ?? data.mine?.hours ?? []);
	// svelte-ignore state_referenced_locally
	let email = $state(said?.email ?? data.mine?.email ?? '');
	const send = fromAction(enhance, () => () => async ({ update }) => {
		await update({ reset: false });
		change = false;
	});
	const when = $derived(data.mine ? [data.mine.days.map(weekday).join(', '), data.mine.hours.map((h) => t(`wait.${h}`)).join(', ')].filter(Boolean).join('. ') : '');
</script>

<PlaceTitle title={data.course.title} />

<div class="wait">
	<a class="back" href="/c/{data.course.id}">{t('see.back')}</a>
	<div class={['card', tone.class]} style={tone.style}><Drawing drawing={data.course.drawing} /><div><b>{data.course.question}</b><bdi>{data.course.title}</bdi></div></div>

	{#if data.mine && !change}
		<h1>{t('wait.done')}</h1>
		<p>{t('wait.doneSub', { email: data.mine.email })}</p>
		{#if when}<p>{t('wait.good', { when })}</p>{/if}
		{#if data.count > 2}<p>{t('wait.count', { n: data.count })}</p>{/if}
		{#if said}<p role="alert">{said.error}</p>{/if}
		<div class="acts">
			<a class="go" href="/c/{data.course.id}/read">{t('wait.read')}</a>
			<button type="button" class="quiet" onclick={() => (change = true)}>{t('wait.change')}</button>
			<form method="POST" action="?/stop" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><button class="quiet">{t('wait.stop')}</button></form>
		</div>
	{:else}
		<h1>{t('wait.title')}</h1>
		<p>{t(data.groups ? 'wait.subOther' : 'wait.sub')}{#if data.count > 2}{' '}{t('wait.count', { n: data.count })}{/if}</p>
		<form method="POST" action="?/wait" {@attach send}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<fieldset>
				<legend>{t('wait.days')}</legend>
				<div class="chips days">{#each [0, 1, 2, 3, 4, 5, 6] as d (d)}<label><input type="checkbox" name="day" value={d} bind:group={days} />{weekday(d)}</label>{/each}</div>
			</fieldset>
			<fieldset>
				<legend>{t('wait.hours')}</legend>
				<div class="chips">{#each HOURS as h (h)}<label><input type="checkbox" name="hour" value={h} bind:group={hours} />{t(`wait.${h}`)}</label>{/each}</div>
				<small>{t('wait.any')}</small>
			</fieldset>
			{#if data.email}<p class="to">{t('wait.to', { email: data.email })}</p><input type="hidden" name="email" value={data.email} />
			{:else}<label class="q" for="email">{t('wait.email')}</label><input id="email" name="email" type="email" class="text" dir="ltr" autocomplete="email" required maxlength="200" bind:value={email} /><small>{t('wait.emailSub')}</small>{/if}
			{#if said}<p role="alert">{said.error}</p>{/if}
			<button class="go">{t('wait.go')}</button>
			<small class="end">{t('wait.adults')}</small>
		</form>
	{/if}
</div>

<style>
	:global(body):has(.wait) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.wait {
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(20px, env(safe-area-inset-top)) 24px 32px;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	.back {
		display: grid;
		align-content: center;
		min-block-size: 44px;
		margin-block-end: 4px;
		color: inherit;
		font-weight: 500;
		text-decoration: none;
	}
	.card {
		display: grid;
		grid-template-columns: 104px 1fr;
		align-items: center;
		gap: 16px;
		padding: 12px 18px;
		border-radius: 24px;
		background: var(--bg);
		color: var(--fg);
		line-height: 1.22;
	}
	.card b {
		display: block;
		font-size: 18px;
	}
	.card bdi {
		font-size: 15px;
	}
	h1 {
		margin: 26px 0 8px;
		font: 900 34px/1.08 var(--font-ui);
		text-wrap: balance;
	}
	p {
		margin: 0 0 8px;
	}
	form {
		margin: 0;
	}
	fieldset {
		margin: 20px 0 0;
		padding: 0;
		border: 0;
	}
	legend,
	.q {
		display: block;
		margin: 0 0 9px;
		padding: 0;
		font: 700 18px/1.3 var(--font-ui);
	}
	.q {
		margin-block-start: 22px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chips label {
		position: relative;
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 18px;
		border-radius: 23px;
		background: var(--p-card);
		font-weight: 500;
		cursor: pointer;
	}
	.days label {
		padding-inline: 15px;
	}
	.chips input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.chips label:has(:checked) {
		background: var(--p-ink);
		color: var(--p-ground);
		font-weight: 700;
	}
	.chips label:has(:focus-visible) {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
	}
	small {
		display: block;
		margin: 7px 4px 0;
		color: var(--muted);
		font-size: 15px;
	}
	.to {
		margin-block-start: 20px;
	}
	.text {
		inline-size: 100%;
		min-block-size: 56px;
		box-sizing: border-box;
		padding: 12px 18px;
		border: 2.5px solid var(--p-ink);
		border-radius: 20px;
		background: var(--p-ground);
		color: inherit;
		font: 500 18px var(--font-ui);
	}
	.acts {
		display: grid;
		gap: 10px;
		margin-block-start: 24px;
	}
	.go,
	.quiet {
		display: grid;
		place-items: center;
		inline-size: 100%;
		min-block-size: 56px;
		border: 0;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 18px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	form > .go {
		margin-block-start: 22px;
	}
	.quiet {
		min-block-size: 50px;
		background: var(--p-card);
		color: var(--p-ink);
		font-size: 16.5px;
	}
	.end {
		text-align: center;
	}
	:is(a, button, .text):focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
	}
</style>
