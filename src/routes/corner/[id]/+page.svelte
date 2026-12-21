<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import WeekPage from '#lib/app/corner/WeekPage.svelte';

	let { data, form }: PageProps = $props();
</script>

<PlaceTitle title={t('corner.title')} />
{#if data.preview}
	<p class="preview" role="status"><a href="/me/corner">{t('corner.back')}</a> · {t('corner.previewNote', { name: data.view.supporterName })}</p>
{/if}
{#if form && 'error' in form}<p class="error" role="alert">{form.error}</p>{/if}
<WeekPage view={data.view} preview={data.preview} requestId={data.requestId} tried={!!form && 'tried' in form} />

<style>
	.preview {
		margin: 0;
		padding: 10px 20px;
		background: var(--ink);
		color: var(--paper);
	}
	.preview a {
		color: inherit;
	}
	.error {
		margin: 10px 20px;
		color: var(--live);
	}
</style>
