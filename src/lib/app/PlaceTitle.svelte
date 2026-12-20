<!-- The page title in the browser tab: the place, then the network's name. -->
<script lang="ts">
	import { brand } from '#lib/config/brand.ts';
	import { locale } from './i18n.ts';

	let { title }: { title: string } = $props();
</script>

<svelte:head>
	<title>{title} · {brand.name[locale()]}</title>
</svelte:head>
