<!--
	The public page: what one can learn here (design/onboarding/1-shelf.png, desktop.png). Each course is a
	poster with its question. Then what people made, and how a week goes. No school words, and nothing
	about who members are (rules 10 and 11).
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import GroupRow from '#lib/app/courses/GroupRow.svelte';
	import Poster from '#lib/app/courses/Poster.svelte';
	import Thumb from '#lib/app/path/Thumb.svelte';
	import Walk from '#lib/app/path/Walk.svelte';
	import { brand } from '#lib/config/brand.ts';

	let { data }: PageProps = $props();
	const steps = ['learn', 'build', 'show', 'explain'] as const;
	const fields = $derived([...new Set(data.courses.map((c) => c.field))]);
	/** A subject, from the address: the same page with no script. */
	const only = $derived(fields.find((f) => f === page.url.searchParams.get('f')));
	const shown = $derived(only ? data.courses.filter((c) => c.field === only) : data.courses);
</script>

<svelte:head>
	<meta name="description" content={t('see.sub')} />
	<meta property="og:title" content="{brand.name.he}: {t('see.title')}" />
	<meta property="og:description" content={t('see.sub')} />
</svelte:head>
<PlaceTitle title={brand.name.he} />

<div class="front">
	<header>
		<div class="top"><b>{brand.mark}</b><a href="/sign-in?next=/path">{t('front.signIn')}</a></div>
		<h1>{t(data.groups.length ? 'see.titleWith' : 'see.title')}</h1>
		<p>{t('see.sub')}</p>
	</header>

	<div class="rest">
		{#if data.groups.length && !only}
			<section class="soon" aria-labelledby="soon-h">
				<h2 id="soon-h">{t('group.soon')}</h2>
				<ul>{#each data.groups.slice(0, 8) as g (g.id)}<li><GroupRow {g} named /></li>{/each}</ul>
			</section>
		{/if}
		<section class="shelf" aria-labelledby="shelf-h">
			<h2 id="shelf-h" class={{ hidden: data.courses.length > 0 && !data.groups.length }}>{t(data.groups.length ? 'see.allWith' : 'see.all')}</h2>
			{#if data.courses.length > 5 && fields.length > 1}
				<nav aria-label={t('see.fields')}>
					<a href="/" aria-current={only ? undefined : 'true'} data-sveltekit-noscroll>{t('see.every')}</a>
					{#each fields as f (f)}<a href="/?f={f}" style:--f="var(--f-{f})" aria-current={only === f ? 'true' : undefined} data-sveltekit-noscroll>{t(`field.${f}` as Key)}</a>{/each}
				</nav>
			{/if}
			{#if data.courses.length}
				<ul class="posters">{#each shown as c (c.id)}<li><Poster {c} href="/c/{c.id}" next={data.groups.find((g) => g.courseId === c.id)} waiting={data.waiting[c.id]} /></li>{/each}</ul>
			{:else}<p role={data.failed ? 'alert' : undefined}>{t(data.failed ? 'see.failed' : 'see.none')}</p>{/if}
		</section>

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
		{/if}

		<section class="how" aria-labelledby="how-h">
			<h2 id="how-h">{t('front.how')}</h2>
			<ol>{#each steps as s, i (s)}<li><i aria-hidden="true">{i + 1}</i><div><h3>{t(`front.step.${s}`)}</h3><p>{t(`front.stepSub.${s}`)}</p></div></li>{/each}</ol>
		</section>
		<section aria-labelledby="facts-h">
			<h2 id="facts-h">{t('front.what')}</h2>
			<ul class="plain">{#each ['small', 'live', 'record', 'phone'] as const as f (f)}<li>{t(`front.fact.${f}`)}</li>{/each}</ul>
			<a class="go" href="/apply">{t('front.apply')}</a>
		</section>
		<footer><a href="/library">{t('front.shelf')}</a><a href="/privacy">{t('front.privacy')}</a><a href="/terms">{t('front.terms')}</a></footer>
	</div>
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
		padding-inline: 24px;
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
		margin: 12px 0 0;
		font-size: 18px;
	}
	.hidden {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block-end: 16px;
	}
	nav a {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		padding-inline: 17px;
		border-radius: 22px;
		box-shadow: inset 0 0 0 3px var(--f, var(--p-ink));
		font-size: 15.5px;
		font-weight: 500;
		text-decoration: none;
	}
	nav a[aria-current] {
		background: var(--p-ink);
		box-shadow: none;
		color: var(--p-ground);
		font-weight: 700;
	}
	/* The groups that start soon: a row that goes on past the edge. */
	.soon ul {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 214px;
		gap: 10px;
		margin-inline: -24px;
		padding: 3px 24px;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scroll-padding-inline: 24px;
		scrollbar-width: none;
	}
	.soon li {
		scroll-snap-align: start;
	}
	.posters {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
		gap: 14px;
	}
	.posters li {
		display: grid;
	}
	.go {
		display: grid;
		place-items: center;
		min-block-size: 56px;
		margin-block-start: 22px;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-ground);
		font-size: 18px;
		font-weight: 700;
		text-decoration: none;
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
	.plain li {
		padding: 12px 18px;
		border-radius: 22px;
		background: var(--p-card);
	}
	.plain li + li {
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
	/* On a computer the line stays beside the posters. */
	@media (min-width: 1000px) {
		.front {
			display: grid;
			grid-template-columns: minmax(320px, 430px) minmax(0, 1fr);
		}
		header {
			position: sticky;
			inset-block-start: 0;
			align-self: start;
			block-size: 100vh;
			padding: 40px 44px;
			border-radius: 0;
		}
		.top {
			margin-block-end: 64px;
			font-size: 24px;
		}
		h1 {
			font-size: 62px;
		}
		header p {
			margin-block-start: 18px;
			font-size: 20px;
		}
		section,
		footer {
			padding-inline: 40px;
		}
		section:not(.soon, .shelf) {
			max-inline-size: 640px;
		}
	}
</style>
