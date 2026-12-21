<script lang="ts">
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import LessonView from '#lib/app/lesson/LessonView.svelte';

	let { data } = $props();
</script>

<PlaceTitle title={data.page.lesson.title} />
{#key `${data.page.cohort.id}/${data.page.course.id}/${data.page.lesson.id}`}
	<LessonView page={data.page} me={data.uid} myName={data.me?.name ?? ''} voice={data.me?.voice ?? false} />
{/key}
