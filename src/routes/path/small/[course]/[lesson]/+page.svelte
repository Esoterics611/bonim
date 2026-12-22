<!-- A small work: a few lines, built from what I said on the way, and into my partner's hands. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import { goto } from '$app/navigation';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { act } from '#lib/app/workshop/act.ts';

	let { data }: PageProps = $props();
	const c = $derived(data.card);
	const q = $derived(`?c=${data.cohortId}`);
	// svelte-ignore state_referenced_locally
	let md = $state(data.card?.md ?? '');
	let busy = $state(false);
	const writing = $derived(!c || c.stage === 'building' || c.stage === 'show');
	const at = $derived({ cohortId: data.cohortId, courseId: data.courseId, lessonId: data.lessonId });
	async function save(handIn: boolean) {
		busy = true;
		const ok = await act({ type: 'writeSmall', ...at, md, handIn, ...(handIn && data.partner ? { reader: data.partner.uid } : {}) });
		busy = false;
		if (ok && !handIn) toast(t('small.saved'));
	}
	async function skip() {
		if (await act({ type: 'skipSmall', ...at })) await goto('/path');
	}
</script>

<PlaceTitle title={t('small.title')} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href="/path">{t('try.back')}</a>
		<div><p class="kind">{t(data.book ? 'read.toWork' : 'small.title')}, <bdi>{data.lesson}</bdi></p><div class="ship" dir="auto">{@html data.ship}</div></div>
		{#if data.book}
			<div class="deep brief"><div dir="auto">{@html data.book.brief}</div><a href={data.book.href}>{t('read.toText')}</a></div>
		{/if}
		{#if c?.back && c.stage === 'building'}<p class="deep">{t('small.back', { why: c.back })}</p>{/if}

		{#if writing}
			{#if data.said.length}
				<section class="deep" aria-labelledby="said-h">
					<h2 id="said-h">{t('small.said')}</h2>
					<ul>{#each data.said as s, i (i)}<li><span dir="auto">{s}</span><button class="small" onclick={() => (md = md ? `${md.trimEnd()}\n\n${s}` : s)}>{t('small.use')}</button></li>{/each}</ul>
				</section>
			{/if}
			<label class="white">{t(data.book ? 'read.writeHere' : 'small.text')}<textarea bind:value={md} rows={data.book ? 18 : 7} maxlength="60000" dir="auto"></textarea></label>
			{#if c?.stage === 'show'}<p>{t('small.with', { name: c.reader })}</p>{/if}
			<div class="foot">
				{#if data.partner}<button class="go" disabled={busy || !md.trim() || (c?.stage === 'show' && md === c.md)} onclick={() => save(true)}>{t('small.give', { name: data.partner.name })}</button><p>{t('small.giveSays', { name: data.partner.name })}</p>{:else}<p>{t('refused.noReader')}</p>{/if}
				{#if c?.stage !== 'show'}<button class="second" disabled={busy || !md.trim()} onclick={() => save(false)}>{t('small.save')}</button>{/if}
				{#if !c}<button class="link" onclick={skip}>{t('small.skip')}</button>{/if}
			</div>
		{:else}
			<article class="white text" dir="auto">{@html c!.html}</article>
			{#if c!.works}<p class="deep" dir="auto"><b>{c!.reader}:</b> {c!.works}</p>{/if}
			{#if c!.stage === 'explain'}
				<p class="deep" dir="auto">{t('small.asks', { name: c!.reader, question: c!.question })}</p>
				<div class="foot">{#if c!.answered}<p>{t('ex.sent')}. {t('ex.sentSays')}</p><a class="go" href="/path">{t('try.back')}</a>{:else}<a class="go" href="/path/explain/{c!.key}{q}">{t('path.go.explain')}</a>{/if}</div>
			{:else}<p>{t('small.done')}</p><div class="foot"><a class="go" href="/path">{t('try.back')}</a></div>{/if}
		{/if}
	</div>
</div>

<style>
	.ship {
		margin-block-start: 4px;
		font: 900 27px/1.15 var(--font-ui);
	}
	.ship :global(p) {
		margin: 0;
	}
	.brief :global(p) {
		margin: 0;
	}
	.brief a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		color: inherit;
		font-weight: 500;
	}
	h2 {
		font-size: 17px;
	}
	ul {
		list-style: none;
		display: grid;
		gap: 10px;
		margin: 8px 0 0;
		padding: 0;
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	li button {
		flex: none;
	}
	label {
		display: grid;
		gap: 8px;
	}
	textarea {
		inline-size: 100%;
		padding: 12px 14px;
	}
	.foot p {
		text-align: center;
	}
	.link {
		min-block-size: 44px;
		border: 0;
		background: none;
		color: inherit;
		font: 500 16px var(--font-ui);
		text-decoration: underline;
		cursor: pointer;
	}
</style>
