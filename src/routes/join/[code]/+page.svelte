<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import { locale as pageLocale, t } from '#lib/app/i18n.ts';
	import { LOCALES } from '#lib/i18n/index.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { NETWORK_RULES } from '#lib/config/network-rules.ts';
	import type { Problem } from '#lib/app/auth.ts';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
	let githubProblem = $state<Problem | null>(null);
	// After step 2 is posted, the page shows step 3 with what was given.
	const step = $derived(form && 'about' in form && form.about && form.name ? 'rules' : data.step);
	const name = $derived(form && 'about' in form && form.name ? form.name : data.name);
	const chosenLocale = $derived(form && 'about' in form && form.locale ? form.locale : data.locale);
	const n = $derived({ signIn: 1, about: 2, rules: 3, github: 4, problem: 0 }[step]);

	async function connect() {
		busy = true;
		const { connectGitHub } = await import('#lib/app/auth.ts');
		githubProblem = await connectGitHub(data.config, pageLocale());
		busy = false;
		if (!githubProblem) location.replace('/path/first');
	}
</script>

<PlaceTitle title={t('join.title')} />
<PlaceHeader
	eyebrow={n ? t('join.step', { n, of: 5 }) : t('join.title')}
	title={data.cohortName ? t('join.cohort', { name: data.cohortName }) : t('join.title')}
/>

<section class="panel join" data-step={step}>
	{#if step === 'problem'}
		<p class="said refused" role="alert">{t(data.problem as 'invite.unknown')}</p>
		<p class="hint">{t('join.problemHint')}</p>
	{:else if step === 'signIn'}
		<p class="hint">{t('join.signInHint')}</p>
		<Button tone="main" wide href={`/sign-in?next=/join/${data.code}`}>
			{t('join.signIn')}
		</Button>
	{:else if step === 'about'}
		<form class="stack" method="POST" action="?/about">
			<Input id="name" name="name" label={t('join.name')} hint={t('join.nameHint')} autocomplete="name" required maxlength={80} />
			{#if LOCALES.length > 1}
				<fieldset class="row">
					<legend>{t('me.language')}</legend>
					<label><input type="radio" name="locale" value="en" checked={data.locale === 'en'} /> English</label>
					<label><input type="radio" name="locale" value="he" checked={data.locale === 'he'} /> עברית</label>
				</fieldset>
			{:else}
				<input type="hidden" name="locale" value={LOCALES[0]} />
			{/if}
			<Button type="submit" tone="main">{t('join.next')}</Button>
		</form>
	{:else if step === 'rules'}
		<form
			class="stack"
			method="POST"
			action="?/join"
			{@attach fromAction(enhance, () => () => {
				busy = true;
				return async ({ update }) => {
					await update();
					busy = false;
				};
			})}
		>
			<input type="hidden" name="requestId" value={data.requestId} />
			<input type="hidden" name="name" value={name} />
			<input type="hidden" name="locale" value={chosenLocale} />

			<h2>{t('join.rulesTitle')}</h2>
			<ol class="rules">
				{#each NETWORK_RULES[pageLocale()] as rule (rule)}<li>{rule}</li>{/each}
			</ol>
			<label class="check"><input type="checkbox" name="agree" value="yes" required /> {t('join.agree')}</label>

			<fieldset>
				<legend>{t('join.adult')}</legend>
				<label class="check"><input type="radio" name="adult" value="yes" required /> {t('join.yes')}</label>
				<label class="check"><input type="radio" name="adult" value="no" /> {t('join.no')}</label>
			</fieldset>

			<fieldset>
				<legend>{t('join.voice')}</legend>
				<p class="hint">{t('join.voiceHint')}</p>
				<label class="check"><input type="radio" name="voice" value="yes" required /> {t('join.voiceYes')}</label>
				<label class="check"><input type="radio" name="voice" value="no" /> {t('join.voiceNo')}</label>
			</fieldset>

			<Button type="submit" tone="main" disabled={busy}>{t('join.join')}</Button>
			{#if form?.error}<p class="said refused" role="alert">{form.error}</p>{/if}
		</form>
	{:else if step === 'github'}
		<p class="hint">{t('join.githubHint')}</p>
		<div class="row">
			<Button tone="main" onclick={connect} disabled={busy}>{t('me.githubConnect')}</Button>
			<Button tone="quiet" href="/path/first">{t('join.later')}</Button>
		</div>
		{#if githubProblem && githubProblem !== 'cancelled'}
			<p class="said refused" role="alert">{t(`signIn.problem.${githubProblem}`)}</p>
		{/if}
	{/if}
</section>

<style>
	fieldset {
		border: 0;
		padding: 0;
		margin: 6px 0 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	legend {
		font-weight: 600;
		margin-bottom: 4px;
	}
	.check,
	.row label {
		display: flex;
		gap: 10px;
		align-items: center;
		min-height: var(--tap);
	}
	.rules {
		list-style: decimal;
		margin: 0;
		padding-inline-start: 22px;
		line-height: 1.5;
	}
</style>
