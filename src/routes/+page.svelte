<!-- The public page: what this is in one line, how it works in four steps, the opening of a real
     lesson, and one button to apply. Nothing about who members are (rule 11), no school words. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { brand } from '#lib/config/brand.ts';
	import Button from '#lib/ui/Button.svelte';

	let { data }: PageProps = $props();
	const steps = ['learn', 'build', 'show', 'explain'] as const;
</script>

<PlaceTitle title={brand.name.he} />

<div class="front">
	<header class="hero">
		<p class="mark">{brand.mark}</p>
		<h1>{t('front.line')}</h1>
		<p class="sub">{t('front.sub')}</p>
		<div class="go">
			<Button tone="main" href="/apply">{t('front.apply')}</Button>
			<Button href="/sign-in?next=/today">{t('front.signIn')}</Button>
		</div>
	</header>

	<section class="how" aria-labelledby="how-title">
		<h2 id="how-title">{t('front.how')}</h2>
		<ol>
			{#each steps as s, i (s)}
				<li><span class="n">{i + 1}</span><div><h3>{t(`front.step.${s}`)}</h3><p>{t(`front.stepSub.${s}`)}</p></div></li>
			{/each}
		</ol>
	</section>

	{#if data.sample}
		<section class="sample" aria-labelledby="sample-title">
			<p class="eyebrow">{t('front.sample', { course: data.sample.course })}</p>
			<article>
				<h2 id="sample-title">{data.sample.title}</h2>
				{#each data.sample.blocks as html, i (i)}{@html html}{/each}
			</article>
		</section>
	{/if}

	<section class="facts" aria-labelledby="facts-title">
		<h2 id="facts-title">{t('front.what')}</h2>
		<ul>
			{#each ['small', 'live', 'record', 'phone'] as const as f (f)}
				<li><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t(`front.fact.${f}`)}</li>
			{/each}
		</ul>
		<Button tone="main" href="/apply" wide>{t('front.apply')}</Button>
	</section>

	<section class="shelf-link" aria-labelledby="shelf-title">
		<h2 id="shelf-title">{t('front.shelf')}</h2>
		<p>{t('front.shelfSub')}</p>
		<Button href="/library">{t('front.shelfOpen')}</Button>
	</section>

	<footer>
		<a href="/privacy">{t('front.privacy')}</a>
		<a href="/terms">{t('front.terms')}</a>
	</footer>
</div>

<style>
	.front {
		max-width: 46rem;
		margin-inline: auto;
	}
	.hero {
		position: relative;
		overflow: hidden;
		isolation: isolate;
		margin: 10px 10px 0;
		background: var(--guide);
		color: var(--on-guide);
		padding: 26px 22px 26px;
		border-radius: var(--r-hero);
	}
	.hero::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block-start: -120px;
		inset-inline-end: -100px;
		inline-size: 320px;
		block-size: 320px;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgb(255 255 255 / 0.5), transparent);
	}
	.mark {
		display: inline-block;
		margin: 0 0 28px;
		padding: 6px 12px;
		border-radius: 12px;
		background: var(--on-guide);
		color: var(--guide);
		font-family: var(--font-page);
		font-size: 19px;
		font-weight: 900;
		line-height: 1.1;
	}
	h1 {
		font-family: var(--font-page);
		font-size: 40px;
		line-height: 1.06;
		margin: 0 0 14px;
	}
	.sub {
		font-size: 18px;
		line-height: 1.5;
		margin: 0 0 20px;
		max-inline-size: 34rem;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.go :global(.btn) {
		min-height: 52px;
		flex: 1 1 10rem;
	}
	/* On yellow the main button is black, day and night. */
	.go :global(.btn.main) {
		background: #16150f;
		color: #ffffff;
	}
	.go :global(.btn.edge) {
		background: rgb(255 255 255 / 0.7);
		color: #16150f;
		border-color: transparent;
		box-shadow: none;
	}
	section {
		padding: 32px var(--gutter) 4px;
	}
	h2 {
		font-size: var(--t-2xl);
		margin: 0 0 14px;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.how ol {
		display: grid;
		gap: 10px;
	}
	.how li {
		display: flex;
		gap: 14px;
		padding: 16px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.n {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 36px;
		block-size: 36px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--paper);
		font-weight: 700;
	}
	h3 {
		margin: 4px 0 2px;
		font-size: 18px;
	}
	.how p {
		margin: 0;
		color: var(--muted);
	}
	.eyebrow {
		margin: 0 0 8px;
		font-size: 14px;
		color: var(--muted);
	}
	article {
		background: var(--paper);
		border-radius: var(--r-hero);
		box-shadow: var(--sh-2);
		padding: 24px 22px;
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.6;
		position: relative;
		max-block-size: 26rem;
		overflow: hidden;
	}
	article::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		block-size: 5rem;
		background: linear-gradient(transparent, var(--paper));
	}
	article :global(p) {
		margin: 0 0 12px;
	}
	article h2 {
		font-size: 28px;
		font-family: var(--font-page);
	}
	.facts li {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 0;
		font-size: 17px;
	}
	.facts li + li {
		border-top: 1px solid var(--rule);
	}
	.facts svg {
		flex: none;
		margin-block-start: 4px;
		padding: 3px;
		border-radius: 50%;
		background: var(--guide);
		color: var(--on-guide);
	}
	.facts ul {
		margin-block-end: 18px;
	}
	.shelf-link {
		margin-top: 18px;
		padding: 20px;
		border-radius: var(--r-card);
		background: var(--paper);
		box-shadow: var(--sh-1);
	}
	.shelf-link h2 {
		margin: 0 0 6px;
	}
	.shelf-link p {
		margin: 0 0 12px;
		color: var(--ink-soft);
	}
	footer {
		display: flex;
		gap: 20px;
		padding: 30px var(--gutter) 40px;
	}
	footer a {
		color: var(--muted);
		min-block-size: var(--tap);
		display: inline-flex;
		align-items: center;
	}
	@media (min-width: 760px) {
		.hero {
			padding: 48px 40px 44px;
			margin: 24px var(--gutter) 0;
		}
		h1 {
			font-size: 56px;
		}
		.go :global(.btn) {
			flex: 0 1 auto;
			min-inline-size: 12rem;
		}
		.how ol {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
