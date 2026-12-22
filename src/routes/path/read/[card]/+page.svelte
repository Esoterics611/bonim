<!-- Reading my partner's small work: what holds, one question, and then their voice. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import { goto } from '$app/navigation';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { act } from '#lib/app/workshop/act.ts';

	let { data }: PageProps = $props();
	let works = $state('');
	let question = $state('');
	let why = $state('');
	let again = $state(false);
	const at = $derived({ cohortId: data.cohortId, key: data.key });
	async function done(ok: Promise<boolean>) {
		if (!(await ok)) return;
		toast(t('small.thanks', { name: data.who }));
		await goto('/path');
	}
</script>

<PlaceTitle title={t('small.workOf', { name: data.who })} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href="/path">{t('try.back')}</a>
		<div><p class="kind">{t('small.workOf', { name: data.who })}</p><h1 dir="auto">{data.title}</h1></div>
		<article class="white text" dir="auto">{@html data.html}</article>

		{#if data.stage === 'show'}
			<form class="deep" onsubmit={(e) => (e.preventDefault(), void done(act({ type: 'readSmall', ...at, works, question })))}>
				<label>{t('small.works')}<textarea bind:value={works} rows="2" maxlength="400" dir="auto"></textarea></label>
				<label>{t('small.question')}<textarea bind:value={question} rows="2" maxlength="300" required dir="auto"></textarea></label>
				<button class="go" disabled={!question.trim()}>{t('small.ask')}</button>
			</form>
		{:else if data.stage === 'explain' && (data.answered || data.live)}
			<section class="deep">
				<p dir="auto"><b>{data.question}</b></p>
				{#if data.answered}<audio controls src="/api/explain?cohort={data.cohortId}&key={data.key}&q=0" aria-label={t('small.heard', { name: data.who })}></audio>{:else}<p>{t('ex.tableSays', { name: data.who })}</p>{/if}
				{#if again}
					<label>{t('small.why')}<textarea bind:value={why} rows="2" maxlength="300" dir="auto"></textarea></label>
					<button class="go" disabled={!why.trim()} onclick={() => done(act({ type: 'hearSmall', ...at, passed: false, why }))}>{t('small.notYet')}</button>
				{:else}
					<button class="go" onclick={() => done(act({ type: 'hearSmall', ...at, passed: true, why: '' }))}>{t('small.pass')}</button>
					<button class="small" onclick={() => (again = true)}>{t('small.notYet')}</button>
				{/if}
			</section>
		{:else}<p>{data.stage === 'shipped' ? t('ex.passed') : t('small.waits', { name: data.who })}</p>{/if}
	</div>
</div>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 30px;
		line-height: 1.08;
	}
	form,
	section,
	label {
		display: grid;
		gap: 10px;
	}
	label {
		gap: 5px;
	}
	textarea {
		padding: 10px 14px;
	}
	audio {
		inline-size: 100%;
	}
	.small {
		justify-self: start;
	}
</style>
