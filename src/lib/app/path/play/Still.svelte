<!-- Where a tool asks something: its answer in words, closed, for when no script arrives. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	let { still }: { still: string } = $props();
</script>

<details><summary>{t('try.still')}</summary><p>{still}</p></details>

<style>
	details {
		margin-block-start: 12px;
		font-size: 16px;
	}
	summary {
		min-block-size: 44px;
		align-content: center;
		font-weight: 700;
		cursor: pointer;
	}
	p {
		margin: 0;
	}
</style>
