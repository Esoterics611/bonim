<!--
	The public page: one line, one button, and a walk along what people made here. With no work on
	the shelf yet, the walk is what the courses make, drawn as what is ahead. No school words, and
	nothing about who members are (rules 10 and 11).
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Thumb from '#lib/app/path/Thumb.svelte';
	import Walk from '#lib/app/path/Walk.svelte';
	import { brand } from '#lib/config/brand.ts';

	let { data }: PageProps = $props();
	const steps = ['learn', 'build', 'show', 'explain'] as const;
</script>

<PlaceTitle title={brand.name.he} />

<div class="front">
	<header>
		<div class="top"><b>{brand.mark}</b><a href="/sign-in?next=/path">{t('front.signIn')}</a></div>
		<h1>{t('front.line')}</h1>
		<p>{t('front.sub')}</p>
		<a class="go" href="/apply">{t('front.apply')}</a>
	</header>

	{#if data.works.length}
		<section aria-labelledby="walk-h">
			<h2 id="walk-h">{t('front.made')}</h2>
			<Walk items={data.works}>
				{#snippet stop(w)}
					<a class="stop" href="/w/{w.key}"><Thumb thumb={w.thumb} field={w.field} /><b dir="auto">{w.title}</b><span>{t('night.madeBy', { name: w.author })}</span>{#if w.opening}<span dir="auto">{w.opening}</span>{/if}</a>
				{/snippet}
			</Walk>
			<p class="more"><a href="/library">{t('front.shelfOpen')}</a></p>
		</section>
	{:else if data.ahead.length}
		<section aria-labelledby="ahead-h">
			<h2 id="ahead-h">{t('front.ahead')}</h2>
			<Walk items={data.ahead} hollow>
				{#snippet stop(w)}<div class="stop card"><span>{w.course}</span><b dir="auto">{w.title}</b><span dir="auto">{w.makes}</span></div>{/snippet}
			</Walk>
		</section>
	{/if}

	<section class="how" aria-labelledby="how-h">
		<h2 id="how-h">{t('front.how')}</h2>
		<ol>{#each steps as s, i (s)}<li><i aria-hidden="true">{i + 1}</i><div><h3>{t(`front.step.${s}`)}</h3><p>{t(`front.stepSub.${s}`)}</p></div></li>{/each}</ol>
	</section>
	{#if data.sample}
		<section aria-labelledby="sample-h">
			<h2 id="sample-h">{t('front.sample', { course: data.sample.course })}</h2>
			<article class="sample" style:background="var(--f-{data.sample.field}-pale)"><h3 dir="auto">{data.sample.title}</h3>{#each data.sample.blocks as html, i (i)}{@html html}{/each}</article>
		</section>
	{/if}
	<section aria-labelledby="facts-h">
		<h2 id="facts-h">{t('front.what')}</h2>
		<ul>{#each ['small', 'live', 'record', 'phone'] as const as f (f)}<li>{t(`front.fact.${f}`)}</li>{/each}</ul>
		<a class="go ink" href="/apply">{t('front.apply')}</a>
	</section>
	<footer><a href="/library">{t('front.shelf')}</a><a href="/privacy">{t('front.privacy')}</a><a href="/terms">{t('front.terms')}</a></footer>
</div>

<style>
	:global(body):has(.front) {
		background: var(--p-ground);
	}
	.front {
		color: var(--p-ink);
		background: var(--p-ground);
		font: 400 17px/1.45 var(--font-ui);
	}
	header,
	section,
	footer {
		padding-inline: max(24px, calc(50% - 230px));
	}
	header {
		padding-block: max(18px, env(safe-area-inset-top)) 34px;
		border-radius: 0 0 34px 34px;
		background: #ffb300;
		color: #15131f;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-block-end: 26px;
		font-size: 20px;
	}
	.top b {
		font-weight: 900;
	}
	.top a {
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 20px;
		border-radius: 23px;
		background: #ffffff;
		font-size: 16px;
		font-weight: 700;
		text-decoration: none;
	}
	h1 {
		font: 900 42px/1.03 var(--font-ui);
	}
	header p {
		margin: 12px 0 20px;
		font-size: 18px;
	}
	.go {
		display: grid;
		place-items: center;
		min-block-size: 56px;
		border-radius: 28px;
		background: #15131f;
		color: #ffffff;
		font-size: 18px;
		font-weight: 700;
		text-decoration: none;
	}
	.ink {
		margin-block-start: 22px;
		background: var(--p-ink);
		color: var(--p-ground);
	}
	section {
		padding-block: 34px 6px;
	}
	h2 {
		margin: 0 0 18px;
		font: 900 27px/1.1 var(--font-ui);
	}
	h3 {
		font: 700 19px/1.2 var(--font-ui);
	}
	.stop {
		display: grid;
		gap: 4px;
		color: inherit;
		font-size: 16px;
		text-decoration: none;
	}
	.stop b {
		font-size: 18px;
		line-height: 1.2;
	}
	.sample {
		display: grid;
		gap: 10px;
		padding: 20px 22px;
		border-radius: 28px;
	}
	.sample :global(p) {
		margin: 0;
	}
	.card {
		margin-block-start: 46px;
		padding: 14px 16px;
		border-radius: 24px;
		background: var(--pale);
	}
	.more a {
		display: inline-grid;
		min-block-size: 44px;
		align-content: center;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.how li {
		display: flex;
		gap: 14px;
		padding-block: 10px;
	}
	.how i {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 40px;
		block-size: 40px;
		border-radius: 50%;
		background: var(--f-stat);
		color: #ffffff;
		font-style: normal;
		font-weight: 900;
	}
	.how li:nth-child(2) i {
		background: var(--f-econ);
	}
	.how li:nth-child(3) i {
		background: var(--f-hist);
	}
	.how li:nth-child(4) i {
		background: var(--f-phys);
		color: #15131f;
	}
	.how p {
		margin: 2px 0 0;
	}
	ul li {
		padding: 12px 18px;
		border-radius: 22px;
		background: var(--p-card);
	}
	ul li + li {
		margin-block-start: 8px;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		padding-block: 26px 40px;
	}
	footer a {
		display: grid;
		min-block-size: 44px;
		align-content: center;
	}
	:is(a):focus-visible {
		outline: 3px solid #2b50ff;
		outline-offset: 2px;
	}
</style>
