<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
</script>

<PlaceTitle title={t('notYet.title')} />
<PlaceHeader eyebrow={t('join.title')} title={t('notYet.title')} />

<section class="panel not-yet">
	<p>{t('notYet.body')}</p>
	<p class="hint">{t('notYet.nothingKept')}</p>
</section>
