<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import type { Problem } from '#lib/app/auth.ts';

	let { data }: PageProps = $props();
	type Step = 'checking' | 'askEmail' | 'notLink';
	let step = $state<Step>('checking');
	let email = $state('');
	let busy = $state(false);
	let problem = $state<Problem | null>(null);

	async function finish(address: string) {
		busy = true;
		const { finishEmailLink } = await import('#lib/app/auth.ts');
		problem = await finishEmailLink(data.config, locale(), address);
		if (!problem) location.replace(data.next);
		else step = 'askEmail';
		busy = false;
	}

	onMount(async () => {
		const { isEmailLink, rememberedEmail } = await import('#lib/app/auth.ts');
		if (!(await isEmailLink(data.config, locale()))) {
			step = 'notLink';
			return;
		}
		// Opened on the device that asked: no question. On another device: which address?
		const remembered = rememberedEmail();
		if (remembered) await finish(remembered);
		else step = 'askEmail';
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		finish(email.trim());
	}
</script>

<PlaceTitle title={t('signIn.title')} />
<PlaceHeader eyebrow={t('signIn.eyebrow')} title={t('finish.title')} />

<section class="panel finish">
	{#if step === 'checking'}
		<p class="hint" role="status">{t('finish.checking')}</p>
	{:else if step === 'notLink'}
		<p class="hint">{t('finish.notLink')}</p>
		<Button href="/sign-in">{t('signIn.title')}</Button>
	{:else}
		{#if problem === 'expired'}
			<p class="said refused" role="alert">{t('signIn.problem.expired')}</p>
			<Button href="/sign-in">{t('finish.newLink')}</Button>
		{:else}
			<p class="hint">{t('finish.askEmail')}</p>
			<form class="stack" onsubmit={submit}>
				<Input id="email" label={t('signIn.email')} type="email" autocomplete="email" required bind:value={email} />
				<Button type="submit" tone="main" disabled={busy}>{t('finish.go')}</Button>
			</form>
			{#if problem && problem !== 'cancelled'}
				<p class="said refused" role="alert">{t(`signIn.problem.${problem}`)}</p>
			{/if}
		{/if}
	{/if}
</section>
