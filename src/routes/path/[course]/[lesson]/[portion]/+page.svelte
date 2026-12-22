<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import TryView from '#lib/app/path/TryView.svelte';

	let { data }: PageProps = $props();
</script>

<PlaceTitle title={data.found.try.title} />
{#key `${data.found.page.course.id}/${data.found.page.lesson.id}/${data.found.try.at}`}
	<TryView found={data.found} me={data.uid} myName={data.me?.name ?? ''} q={data.q} />
{/key}
