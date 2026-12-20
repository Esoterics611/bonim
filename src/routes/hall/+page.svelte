<script lang="ts">
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';
</script>

<PlaceTitle title={t('nav.hall')} />
<PlaceHeader eyebrow={t('hall.eyebrow')} title={t('hall.title')} />
<State kind="empty" text={t('hall.empty')} />
