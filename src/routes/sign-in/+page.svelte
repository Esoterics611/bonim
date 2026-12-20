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
	let email = $state('');
	let sentTo = $state('');
	let busy = $state(false);
	let problem = $state<Problem | null>(null);

	const go = () => location.replace(data.next);

	onMount(async () => {
		const { finishRedirect } = await import('#lib/app/auth.ts');
		const done = await finishRedirect(data.config, locale());
		if (done === true) go();
		else if (done) problem = done;
	});

	async function github() {
		busy = true;
		problem = null;
		const { signInWithGitHub } = await import('#lib/app/auth.ts');
		problem = await signInWithGitHub(data.config, locale());
		if (!problem) go();
		busy = false;
	}

	async function link(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		problem = null;
		const { sendEmailLink } = await import('#lib/app/auth.ts');
		problem = await sendEmailLink(data.config, locale(), email.trim(), data.next);
		if (!problem) sentTo = email.trim();
		busy = false;
	}
</script>

<PlaceTitle title={t('signIn.title')} />
<PlaceHeader eyebrow={t('signIn.eyebrow')} title={t('signIn.title')} />

<section class="panel sign-in">
	<p class="hint">{t('signIn.hint')}</p>
	{#if data.stage === 'laptop'}<p class="hint demo">{t('signIn.demo')}</p>{/if}
	<noscript><p class="refused">{t('signIn.noScript')}</p></noscript>

	<Button tone="main" wide onclick={github} disabled={busy}>{t('signIn.github')}</Button>

	<h2>{t('signIn.emailTitle')}</h2>
	{#if sentTo}
		<p class="said" role="status">{t('signIn.sent', { email: sentTo })}</p>
	{:else}
		<form class="stack" onsubmit={link}>
			<Input id="email" label={t('signIn.email')} type="email" autocomplete="email" required bind:value={email} />
			<Button type="submit" disabled={busy}>{t('signIn.sendLink')}</Button>
		</form>
	{/if}
	{#if problem && problem !== 'cancelled'}
		<p class="said refused" role="alert">{t(`signIn.problem.${problem}`)}</p>
	{/if}
</section>
