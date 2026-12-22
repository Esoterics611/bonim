<!-- A name, 18 or over, the rules: design/onboarding/4b-name.png. The button is the agreement, and says so. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { locale, t } from '#lib/app/i18n.ts';
	import { NETWORK_RULES } from '#lib/config/network-rules.ts';
	import { GROUP } from '#lib/domain/groups.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Chosen from '#lib/app/courses/Chosen.svelte';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
	// Bound, and not set from outside: what was typed before the script arrived stays (a slow phone).
	// svelte-ignore state_referenced_locally
	let name = $state(form?.name ?? '');
	// svelte-ignore state_referenced_locally
	let words = $state(form?.words ?? '');
	/** The group is full, or was when I pressed: the button leads to its line. */
	const line = $derived(data.line || (!!form && 'key' in form && form.key === 'group.full'));
	const send = fromAction(enhance, () => () => {
		busy = true;
		return async ({ update }) => {
			await update({ reset: false });
			busy = false;
		};
	});
</script>

<PlaceTitle title={data.card.title} />

<div class="sit">
	<a class="back" href="/g/{data.card.id}{data.key ? `?k=${data.key}` : ''}">{t('group.back')}</a>
	<Chosen g={data.card} />
	<form method="POST" {@attach send}>
		<input type="hidden" name="requestId" value={data.requestId} />
		<input type="hidden" name="k" value={data.key} />
		{#if !data.known}
			<h1><label for="name">{t('group.name')}</label></h1>
			<input id="name" name="name" class="text" required maxlength="80" autocomplete="name" bind:value={name} aria-describedby="name-h" />
			<p class="hint" id="name-h">{t('group.nameSub')}</p>
			<label class="check"><input type="checkbox" name="letter" value="yes" />{t('group.letter')}</label>
			<fieldset>
				<legend>{t('group.adult')}</legend>
				<label class="pill"><input type="radio" name="adult" value="yes" required />{t('group.adultYes')}</label>
				<label class="pill"><input type="radio" name="adult" value="no" />{t('group.adultNo')}</label>
			</fieldset>
		{/if}
		{#if data.asks}
			{#if data.known}<h1><label for="words">{t('group.why')}</label></h1>{:else}<label class="q" for="words">{t('group.why')}</label>{/if}
			<textarea id="words" name="words" class="text" rows="3" required maxlength={GROUP.words} dir="auto" aria-describedby="words-h" bind:value={words}></textarea>
			<p class="hint" id="words-h">{t('group.whySub')}</p>
			{#if data.known}<label class="check"><input type="checkbox" name="letter" value="yes" />{t('group.letter')}</label>{/if}
		{/if}
		{#if !data.known}
			<h2 class={{ after: data.asks }}>{t('group.rules')}</h2>
			<ul>{#each NETWORK_RULES[locale()] as rule (rule)}<li>{rule}</li>{/each}</ul>
			<p class="hint"><a href="/privacy" target="_blank">{t('front.privacy')}</a>, <a href="/terms" target="_blank">{t('front.terms')}</a></p>
		{/if}
		<div class="bottom">
			{#if form && 'error' in form}<p role="alert">{form.error}{#if form.key === 'group.full'} <a href="/c/{data.card.courseId}">{t('group.others')}</a>{/if}</p>{/if}
			{#if line}<p>{t('line.why')}</p>{/if}
			<button class="go" name={line ? 'line' : undefined} value={line ? 'yes' : undefined} disabled={busy}>{t(line ? 'line.agree' : data.asks ? (data.known ? 'group.sendAsk' : 'group.agreeAsk') : 'group.agree')}</button>
		</div>
	</form>
</div>

<style>
	:global(body):has(.sit) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.sit {
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(20px, env(safe-area-inset-top)) 24px 0;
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
	h1 {
		margin: 22px 0 12px;
		font: 900 34px/1.08 var(--font-ui);
	}
	h2,
	legend,
	.q {
		margin: 0 0 8px;
		font: 700 18px/1.3 var(--font-ui);
	}
	.after {
		margin-block-start: 22px;
	}
	.q {
		display: block;
		margin-block-start: 18px;
	}
	.text {
		inline-size: 100%;
		box-sizing: border-box;
		padding: 13px 18px;
		border: 2.5px solid var(--p-ink);
		border-radius: 20px;
		background: var(--p-ground);
		color: inherit;
		font: 500 20px/1.35 var(--font-ui);
	}
	textarea.text {
		font-size: 18px;
		font-weight: 400;
	}
	.hint {
		margin: 6px 4px 0;
		color: var(--muted);
		font-size: 15px;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 12px;
		min-block-size: 44px;
		margin-block: 8px 14px;
		font-size: 16px;
		line-height: 1.3;
	}
	.check input {
		flex: none;
		inline-size: 22px;
		block-size: 22px;
		accent-color: var(--p-ink);
	}
	fieldset {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin: 0 0 20px;
		padding: 0;
		border: 0;
	}
	.pill {
		position: relative;
		display: grid;
		place-items: center;
		min-block-size: 50px;
		border-radius: 25px;
		background: var(--p-card);
		font-weight: 700;
		cursor: pointer;
	}
	.pill input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.pill:has(:checked) {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.pill:has(:focus-visible) {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
	ul {
		display: grid;
		gap: 5px;
		margin: 0;
		padding-inline-start: 20px;
		list-style: disc;
		font-size: 16px;
	}
	.bottom {
		position: sticky;
		inset-block-end: 0;
		margin-block-start: 16px;
		padding-block: 14px max(20px, env(safe-area-inset-bottom));
		background: var(--p-ground);
	}
	.bottom p {
		margin: 0 0 10px;
	}
	.go {
		inline-size: 100%;
		min-block-size: 56px;
		border: 0;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
	:is(a, .go, .text, .check input):focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
	}
</style>
