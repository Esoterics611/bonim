<!-- A section to read before joining, on the page that reads a book. It ends at the course. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Reading from '#lib/app/path/Reading.svelte';

	let { data }: PageProps = $props();
	const f = $derived(data.found.field);
</script>

<PlaceTitle title={data.found.try.title} />

{#snippet end()}
	<div class="end">
		<p>{t('see.tasteEnd')}</p>
		<b>{data.poster.question}</b>
		<a href="/c/{data.poster.id}">{t('see.back')}</a>
	</div>
{/snippet}

<article class="taste" style="--f:var(--f-{f});--on:var(--f-{f}-on);--pale:var(--f-{f}-pale);--f-ink:var(--f-{f}-ink)">
	<Reading found={data.found} q="" {end} taste={{ href: `/c/${data.poster.id}` }} />
</article>

<style>
	:global(body):has(.taste) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.end {
		padding: 22px 22px 24px;
		border-radius: 26px;
		background: var(--f);
		color: var(--on);
	}
	p {
		margin: 0 0 6px;
		font-size: 17px;
		line-height: 1.4;
	}
	b {
		display: block;
		font-size: 25px;
		font-weight: 900;
		line-height: 1.1;
	}
	a {
		display: grid;
		place-items: center;
		min-block-size: 52px;
		margin-block-start: 18px;
		border-radius: 26px;
		background: var(--on);
		color: var(--f);
		font-size: 17.5px;
		font-weight: 700;
		text-decoration: none;
	}
</style>
