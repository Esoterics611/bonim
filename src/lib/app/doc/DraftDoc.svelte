<!-- A plain document page for strangers: the privacy notice, the terms. Drafts until a lawyer finishes them. -->
<script lang="ts">
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';

	let { title, parts }: { title: Key; parts: { h: Key; p: Key[] }[] } = $props();
</script>

<PlaceTitle title={t(title)} />
<article class="doc">
	<p class="draft">{t('doc.draft')}</p>
	<h1>{t(title)}</h1>
	{#each parts as part (part.h)}
		<h2>{t(part.h)}</h2>
		{#each part.p as p (p)}<p>{t(p)}</p>{/each}
	{/each}
	<p><a href="/">{t('doc.back')}</a></p>
</article>

<style>
	.doc {
		max-width: 40rem;
		margin-inline: auto;
		padding: 24px 20px 48px;
		font-size: 17px;
		line-height: 1.6;
	}
	.draft {
		background: var(--guide-weak);
		border-inline-start: 4px solid var(--guide);
		padding: 10px 12px;
		font-size: 15px;
	}
	h1 {
		font-family: var(--font-page);
		font-size: 34px;
		margin: 18px 0 8px;
	}
	h2 {
		font-size: 20px;
		margin: 24px 0 4px;
	}
	p {
		margin: 0 0 10px;
	}
	a {
		color: var(--member);
		display: inline-flex;
		min-block-size: var(--tap);
		align-items: center;
	}
</style>
