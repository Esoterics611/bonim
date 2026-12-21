<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data }: PageProps = $props();
</script>

<PlaceTitle title={t('corner.title')} />
<PlaceHeader title={t('corner.title')} />
{#if data.supports.length}
	<ul>
		{#each data.supports as s (s.id)}<li><a href="/corner/{s.id}">{t('corner.weekOf', { name: s.name })}</a></li>{/each}
	</ul>
{:else}
	<State kind="empty" text={t('corner.none')} />
{/if}

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0 20px;
	}
	li a {
		display: block;
		padding-block: 16px;
		border-block-end: 1px solid var(--rule);
		font-size: 18px;
		color: inherit;
	}
</style>
