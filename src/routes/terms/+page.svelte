<script lang="ts">
	import DraftDoc from '#lib/app/doc/DraftDoc.svelte';
</script>

<DraftDoc
	title="terms.title"
	parts={[
		{ h: 'terms.what', p: ['terms.what1'] },
		{ h: 'terms.rules', p: ['terms.rules1', 'terms.rules2', 'terms.rules3'] },
		{ h: 'terms.work', p: ['terms.work1'] },
		{ h: 'terms.end', p: ['terms.end1'] }
	]}
/>
