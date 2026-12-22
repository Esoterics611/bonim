<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { brand } from '#lib/config/brand.ts';
	import Button from '#lib/ui/Button.svelte';
	import Drawing from '#lib/app/courses/Drawing.svelte';
	import { toneOf } from '#lib/app/courses/tone.ts';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
</script>

<PlaceTitle title={t('apply.title')} />
<PlaceHeader eyebrow={brand.name[locale()]} title={t('apply.title')} />

<section class="panel apply">
	{#if data.course}
		<div class={['chosen', toneOf(data.course).class]} style={toneOf(data.course).style}><Drawing drawing={data.course.drawing} /><div><span>{t('see.chosen')}</span><b>{data.course.question}</b><bdi>{data.course.title}</bdi></div></div>
	{/if}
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
			{#if data.course}<input type="hidden" name="course" value={data.course.id} />{/if}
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
	.chosen {
		display: grid;
		grid-template-columns: 112px 1fr;
		align-items: center;
		gap: 14px;
		margin-block-end: 16px;
		padding: 14px 18px;
		border-radius: 24px;
		background: var(--bg);
		color: var(--fg);
		line-height: 1.25;
	}
	.chosen div {
		display: grid;
		gap: 2px;
	}
	.chosen b {
		font-size: 18px;
	}
	.chosen bdi {
		justify-self: start;
	}
	.chosen :is(span, bdi) {
		font-size: 15px;
	}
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
