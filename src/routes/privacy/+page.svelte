<script lang="ts">
	import DraftDoc from '#lib/app/doc/DraftDoc.svelte';
</script>

<DraftDoc
	title="privacy.title"
	parts={[
		{ h: 'privacy.what', p: ['privacy.what1', 'privacy.what2', 'privacy.what3', 'privacy.what4', 'privacy.what5'] },
		{ h: 'privacy.who', p: ['privacy.who1', 'privacy.who2', 'privacy.who3', 'privacy.who4', 'privacy.who5'] },
		{ h: 'privacy.where', p: ['privacy.where1'] },
		{ h: 'privacy.keep', p: ['privacy.keep1', 'privacy.keep2'] },
		{ h: 'privacy.yours', p: ['privacy.yours1', 'privacy.yours2'] }
	]}
/>
