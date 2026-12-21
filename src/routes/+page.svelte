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
			<li>{t('front.fact.small')}</li>
			<li>{t('front.fact.live')}</li>
			<li>{t('front.fact.record')}</li>
			<li>{t('front.fact.phone')}</li>
		</ul>
		<Button tone="main" href="/apply" wide>{t('front.apply')}</Button>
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
		background: var(--guide);
		color: var(--on-guide);
		padding: 28px 20px 26px;
	}
	.mark {
		margin: 0 0 18px;
		font-family: var(--font-page);
		font-size: 22px;
		font-weight: 700;
	}
	h1 {
		font-family: var(--font-page);
		font-size: 40px;
		line-height: 1.08;
		margin: 0 0 12px;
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
	section {
		padding: 26px 20px 4px;
	}
	h2 {
		font-size: 23px;
		margin: 0 0 12px;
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
		padding: 12px 0;
		border-top: 1px solid var(--rule);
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
		border: var(--line) solid var(--ink);
		border-radius: var(--r-card);
		padding: 20px;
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
		padding: 10px 0;
		border-top: 1px solid var(--rule);
		font-size: 17px;
	}
	.facts ul {
		margin-block-end: 18px;
	}
	footer {
		display: flex;
		gap: 20px;
		padding: 30px 20px 40px;
	}
	footer a {
		color: var(--muted);
		min-block-size: var(--tap);
		display: inline-flex;
		align-items: center;
	}
	@media (min-width: 760px) {
		.hero {
			padding: 48px 30px 40px;
			margin-block-start: 20px;
			border-radius: var(--r-card);
		}
		h1 {
			font-size: 54px;
		}
		section,
		footer {
			padding-inline: 30px;
		}
	}
</style>
