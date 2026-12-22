<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import type { Key } from '#lib/i18n/index.ts';

	let { data, form }: PageProps = $props();
</script>

<PlaceTitle title={t('corner.title')} />
<header class="hero">
	<p class="eyebrow">{t('corner.title')}</p>
	<h1>{data.memberName ? t('corner.invited', { name: data.memberName }) : t('corner.title')}</h1>
	<p>{t('corner.invitedSub')}</p>
</header>
<div class="body">
	{#if data.problem}
		<p role="alert">{t(data.problem as Key)}</p>
	{:else if !data.signedIn}
		<p>{t('corner.signInFirst')}</p>
		<Button href="/sign-in?next={encodeURIComponent(data.next)}" tone="main">{t('corner.signIn')}</Button>
	{:else}
		<form method="POST" action="?/accept" {@attach fromAction(enhance, () => () => async ({ update }) => update())}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<Input id="name" name="name" label={t('corner.yourName')} value={data.name} required maxlength={80} />
			<p class="hint">{t('corner.whatYouGet', { name: data.memberName })}</p>
			<Button type="submit" tone="main" wide>{t('corner.accept')}</Button>
			{#if form && 'error' in form}<p role="alert">{form.error}</p>{/if}
		</form>
	{/if}
</div>

<style>
	.hero {
		margin: 10px 10px 0;
		border-radius: var(--r-hero);
		padding: 26px 20px 24px;
		background: var(--member);
		color: var(--on-member);
	}
	.eyebrow {
		margin: 0;
	}
	h1 {
		margin: 4px 0 10px;
		font-family: var(--font-ui);
		font-size: 32px;
		line-height: 1.1;
	}
	.hero p {
		margin: 0;
		font-size: 18px;
	}
	.body {
		padding: 20px;
		display: grid;
		gap: 14px;
		max-width: 36rem;
	}
	form {
		display: grid;
		gap: 14px;
	}
	.hint {
		color: var(--muted);
		margin: 0;
	}
</style>
