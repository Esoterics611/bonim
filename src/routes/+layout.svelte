<script lang="ts">
	import './layout.css';
	import type { LayoutProps } from './$types';
	import { onMount } from 'svelte';
	import { beforeNavigate, onNavigate } from '$app/navigation';
	import { brand } from '#lib/config/brand.ts';
	import { dirOf } from '#lib/i18n/index.ts';
	import DemoBar from '#lib/app/DemoBar.svelte';
	import Loading from '#lib/app/Loading.svelte';
	import Shell from '#lib/app/Shell.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { dismiss, toasts } from '#lib/app/toast.svelte.ts';
	import { presses, working } from '#lib/app/press.ts';
	import { giveBackTyped } from '#lib/app/typed.ts';
	import Toasts from '#lib/ui/Toasts.svelte';

	let { data, children }: LayoutProps = $props();

	// Every press answers at once (press.ts), and moving to another page shows that it is on its way.
	$effect(() => presses());
	// And nothing typed before the page woke up is lost. The layout wakes last, after every form on it.
	onMount(giveBackTyped);
	beforeNavigate((nav) => void ((nav.type === 'link' || nav.type === 'form') && !nav.willUnload && working(nav.complete.catch(() => {}))));

	// Moving to another place cross-fades (layout.css). Staying on the page (a form, a filter) does not.
	onNavigate((nav) => {
		if (!document.startViewTransition || nav.from?.url.pathname === nav.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await nav.complete;
			});
		});
	});

	// The server sets lang and dir in the first byte. This keeps them right
	// when the language changes without a full page load.
	$effect(() => {
		document.documentElement.lang = data.locale;
		document.documentElement.dir = dirOf(data.locale);
	});
</script>

<svelte:head>
	<meta name="theme-color" content={brand.themeColor} />
	<link rel="manifest" href="/app.{data.locale}.webmanifest" />
	<link rel="icon" href="/icons/icon-48.png" sizes="48x48" type="image/png" />
	<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
</svelte:head>

<Loading />
<a class="skip" href="#page">{t('app.skip')}</a>
{#if data.demo}
	<DemoBar people={data.demo} current={data.me?.uid ?? null} />
{/if}
<Shell>
	{@render children()}
</Shell>
<Toasts items={toasts} closeLabel={t('app.close')} onclose={dismiss} />

<style>
	.skip {
		position: absolute;
		inset-inline-start: 8px;
		inset-block-start: -100px;
		z-index: 50;
		background: var(--paper);
		color: var(--ink);
		padding: 12px 16px;
		border-radius: var(--r-btn);
	}
	.skip:focus {
		inset-block-start: 8px;
	}
</style>
