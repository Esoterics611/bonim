<script lang="ts">
	import DraftDoc from '#lib/app/doc/DraftDoc.svelte';
</script>

<DraftDoc
	title="privacy.title"
	parts={[
		{ h: 'privacy.what', p: ['privacy.what1', 'privacy.what2', 'privacy.what3'] },
		{ h: 'privacy.who', p: ['privacy.who1', 'privacy.who2', 'privacy.who3'] },
		{ h: 'privacy.where', p: ['privacy.where1'] },
		{ h: 'privacy.keep', p: ['privacy.keep1', 'privacy.keep2'] },
		{ h: 'privacy.yours', p: ['privacy.yours1', 'privacy.yours2'] }
	]}
/>
