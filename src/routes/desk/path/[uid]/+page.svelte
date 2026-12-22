<!-- A member's path, for their guide: the same drawing, and nothing to press. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PathAcross from '#lib/app/path/PathAcross.svelte';
	import PathLine from '#lib/app/path/PathLine.svelte';
	import { inWords } from '#lib/app/path/words.ts';
	import { t } from '#lib/app/i18n.ts';

	let { data }: PageProps = $props();
	const stops = $derived(inWords(data.stops, data.timeZone));
	const now = $derived(stops.find((s) => s.state === 'now')!);
	const title = $derived(t('path.of', { name: data.name }));
</script>

<PlaceTitle {title} />

<div class="page">
	<header>
		<a href="/desk?c={data.cohortId}#s-people">{t('desk.title')}</a>
		<h1 dir="auto">{title}</h1>
		<p>{t('path.readOnly')}</p>
		<p dir="auto"><b>{t('path.now')}: {now.title}</b></p>
	</header>
	<div class="phone"><PathLine {stops} away={data.away} first={data.first} /></div>
	<div class="wide"><PathAcross {stops} bands={data.bands} away={data.away} first={data.first} /></div>
</div>

<style>
	.page {
		padding-block-end: 24px;
		background: var(--p-ground);
		color: var(--p-ink);
		overflow-x: clip;
	}
	header {
		padding: 24px 24px 20px;
	}
	header a {
		display: inline-grid;
		align-items: center;
		min-block-size: 44px;
	}
	h1 {
		font-family: var(--font-ui);
		font-size: 29px;
		font-weight: 900;
		letter-spacing: 0;
	}
	p {
		margin: 6px 0 0;
	}
	.wide {
		display: none;
	}
	@media (min-width: 1000px) {
		.wide {
			display: block;
		}
		.phone {
			display: none;
		}
	}
</style>
