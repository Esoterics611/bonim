<!--
	A page that takes a while: a stop travels along a short piece of path, until the page is here.
	It waits a moment first, so a quick page never flashes it.
-->
<script lang="ts">
	import { navigating } from '$app/state';
	import { t } from './i18n.ts';

	// A form that goes to the server as a page tells us so (press.ts); the browser takes this page away when it is done.
	let leaving = $state(false);
	$effect(() => {
		const go = () => {
			leaving = true;
			setTimeout(() => (leaving = false), 20_000);
		};
		const back = () => (leaving = false);
		window.addEventListener('bonim:leaving', go);
		window.addEventListener('pageshow', back);
		return () => {
			window.removeEventListener('bonim:leaving', go);
			window.removeEventListener('pageshow', back);
		};
	});
</script>

{#if navigating.to || leaving}
	<div class="loading" role="status">
		<span class="way" aria-hidden="true"><i></i><i></i><i></i><b></b></span>
		{t('app.loading')}
	</div>
{/if}

<style>
	.loading {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: grid;
		gap: 12px;
		place-items: center;
		align-content: center;
		inline-size: 190px;
		block-size: 104px;
		margin: auto;
		box-sizing: border-box;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font: 700 16px var(--font-ui);
		pointer-events: none;
		animation: show 160ms 350ms both;
	}
	.way {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		inline-size: 126px;
		block-size: 26px;
	}
	.way::before {
		content: '';
		position: absolute;
		inset: 8px 8px;
		border-radius: 5px;
		background: var(--f-stat);
	}
	i {
		position: relative;
		inline-size: 22px;
		block-size: 22px;
		box-sizing: border-box;
		border: 5px solid var(--f-stat);
		border-radius: 50%;
		background: #ffffff;
	}
	b {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		inline-size: 26px;
		block-size: 26px;
		border-radius: 50%;
		background: var(--guide);
		animation: travel 1.1s ease-in-out infinite alternate;
	}
	@keyframes show {
		from {
			opacity: 0;
		}
	}
	@keyframes travel {
		from {
			inset-inline-start: 0;
		}
		to {
			inset-inline-start: 100px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		b {
			inset-inline-start: 50px;
			animation: show 1.2s ease-in-out infinite alternate;
		}
	}
</style>
