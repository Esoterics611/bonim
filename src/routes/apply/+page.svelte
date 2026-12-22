<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { brand } from '#lib/config/brand.ts';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
</script>

<PlaceTitle title={t('apply.title')} />
<PlaceHeader eyebrow={brand.name[locale()]} title={t('apply.title')} />

<section class="panel apply">
	<p>{t('apply.what')}</p>
	<p class="hint">{t('apply.how')} <a href="/privacy">{t('front.privacy')}</a> · <a href="/terms">{t('front.terms')}</a></p>

	{#if form?.sent}
		<p class="said" role="status">{t('apply.thanks')}</p>
	{:else}
		<form
			class="stack"
			method="POST"
			{@attach fromAction(enhance, () => () => {
				busy = true;
				return async ({ update }) => {
					await update({ reset: false });
					busy = false;
				};
			})}
		>
			<input type="hidden" name="requestId" value={data.requestId} />
			<input type="hidden" name="locale" value={locale()} />
			<Input id="name" name="name" label={t('apply.name')} autocomplete="name" required maxlength={80} />
			<Input id="contact" name="contact" label={t('apply.contact')} hint={t('apply.contactHint')} required maxlength={200} />
			<Input id="link" name="link" type="url" label={t('apply.link')} hint={t('apply.linkHint')} maxlength={300} />
			<label class="words">
				<span>{t('apply.words')}</span>
				<textarea name="words" rows="6" maxlength="2000"></textarea>
			</label>
			<Button type="submit" tone="main" disabled={busy}>{t('apply.send')}</Button>
			{#if form?.error}<p class="said refused" role="alert">{form.error}</p>{/if}
		</form>
	{/if}
	<p class="hint">{t('apply.haveLink')} <a href="/sign-in">{t('signIn.title')}</a></p>
</section>

<style>
	.words {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	textarea {
		font: inherit;
		font-weight: 400;
		padding: 10px 12px;
		border: 1px solid var(--rule-strong);
		font-size: 16px;
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
	}
</style>
