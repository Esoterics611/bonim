<script lang="ts">
	import { page } from '$app/state';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	const words = $derived(page.status === 404 ? t('error.notFound') : (page.error?.message ?? t('error.generic')));
</script>

<PlaceTitle title={String(page.status)} />
<PlaceHeader eyebrow={String(page.status)} title={words} />
<p class="next"><Button tone="main" href="/today">{t('error.backToToday')}</Button></p>

<style>
	.next {
		margin: 8px 20px;
	}
	@media (min-width: 760px) {
		.next {
			margin-inline: 30px;
		}
	}
</style>
