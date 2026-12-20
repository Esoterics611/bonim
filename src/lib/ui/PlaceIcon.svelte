<!-- The five places' icons, drawn as in design/*.html. -->
<script lang="ts">
	import type { Place } from '#lib/config/places.ts';

	let { place, size = 23 }: { place: Place; size?: number } = $props();
</script>

<svg
	aria-hidden="true"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	{#if place === 'today'}
		<circle cx="12" cy="12" r="4.2" />
		<path
			d="M12 3v2.5M12 18.5v2.5M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"
		/>
	{:else if place === 'learn'}
		<rect x="3.5" y="4" width="17" height="16" rx="1.5" />
		<path d="M8.5 4v16M15.5 4v16" />
	{:else if place === 'build'}
		<rect x="3.5" y="4.5" width="4.6" height="15" rx="1" />
		<rect x="9.7" y="4.5" width="4.6" height="9.5" rx="1" />
		<rect x="15.9" y="4.5" width="4.6" height="12" rx="1" />
	{:else if place === 'hall'}
		<path d="M4 20V10.5L12 4l8 6.5V20z" />
		<path d="M9.5 20v-5.5h5V20" />
	{:else}
		<circle cx="12" cy="8.5" r="4" />
		<path d="M4.5 20c1-4.2 4-6 7.5-6s6.5 1.8 7.5 6" />
	{/if}
</svg>
