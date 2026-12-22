<!--
	Notices on the phone's screen, asked for once, after the first live session, saying why.
	An iPhone allows them only from the home screen: there it shows how, with a picture, first.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { t } from '#lib/app/i18n.ts';
	import { newRequestId } from '#lib/app/send.ts';
	import Button from '#lib/ui/Button.svelte';

	let { key }: { key: string; requestId: string } = $props();
	let state = $state<'hidden' | 'ask' | 'iphone' | 'done' | 'blocked' | 'failed'>('hidden');
	const DISMISSED = 'bonim.pushAsked';

	$effect(() => {
		void (async () => {
			if (localStorage.getItem(DISMISSED)) return;
			const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
			const installed = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
			if (iphone && !installed) return void (state = 'iphone');
			if (!('PushManager' in window) || !('serviceWorker' in navigator)) return;
			if (Notification.permission === 'denied') return;
			// The service worker may not be there yet (or at all, in development): do not wait for it forever.
			const reg = await Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
			if (reg && (await reg.pushManager.getSubscription())) return;
			state = 'ask';
		})();
	});

	const bytes = (b64: string) => Uint8Array.from(atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

	async function turnOn() {
		try {
			if ((await Notification.requestPermission()) !== 'granted') return void (state = 'blocked');
			const reg = await navigator.serviceWorker.ready;
			const sub = (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) })).toJSON();
			const res = await working(fetch('/api/command', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ requestId: newRequestId(), command: { type: 'addPushDevice', endpoint: sub.endpoint, p256dh: sub.keys?.p256dh, auth: sub.keys?.auth } })
			}));
			state = res.ok ? 'done' : 'failed';
		} catch {
			state = 'failed';
		}
	}
	function later() {
		localStorage.setItem(DISMISSED, '1');
		state = 'hidden';
	}
</script>

{#if state !== 'hidden'}
	<section class="ask" aria-labelledby="push-title">
		<h2 id="push-title">{t('push.title')}</h2>
		{#if state === 'iphone'}
			<p>{t('push.iphone')}</p>
			<!-- Share, then Add to Home Screen: drawn, so it needs no picture file. -->
			<svg viewBox="0 0 320 120" role="img" aria-label={t('push.iphonePicture')}>
				<rect x="8" y="8" width="140" height="104" rx="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="2" />
				<rect x="20" y="82" width="116" height="20" rx="6" fill="var(--ground)" />
				<g transform="translate(70 84)" stroke="var(--member)" stroke-width="2" fill="none">
					<rect x="0" y="5" width="14" height="12" rx="2" />
					<path d="M7 0v11M3 4l4-4 4 4" />
				</g>
				<path d="M160 60h24m-8-8 8 8-8 8" stroke="var(--ink)" stroke-width="2.5" fill="none" />
				<rect x="196" y="34" width="116" height="52" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="2" />
				<rect x="208" y="48" width="22" height="22" rx="5" fill="none" stroke="var(--ink)" stroke-width="2" />
				<path d="M219 53v12M213 59h12" stroke="var(--ink)" stroke-width="2" />
				<text x="238" y="64" font-size="12" fill="var(--ink)" font-family="var(--font-ui)">{t('push.addHome')}</text>
			</svg>
			<button class="link" type="button" onclick={later}>{t('push.later')}</button>
		{:else if state === 'ask'}
			<p>{t('push.why')}</p>
			<div class="row">
				<Button tone="main" onclick={turnOn}>{t('push.turnOn')}</Button>
				<button class="link" type="button" onclick={later}>{t('push.later')}</button>
			</div>
		{:else if state === 'done'}
			<p>{t('push.done')}</p>
		{:else if state === 'blocked'}
			<p>{t('push.blocked')}</p>
		{:else}
			<p>{t('push.failed')}</p>
		{/if}
	</section>
{/if}

<style>
	.ask {
		margin: 18px 20px;
		padding: 18px 20px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-card);
	}
	h2 {
		margin: 0 0 6px;
		font-size: 18px;
	}
	p {
		margin: 0 0 12px;
	}
	svg {
		inline-size: 100%;
		max-inline-size: 320px;
		block-size: auto;
		display: block;
		margin-block-end: 8px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	.link {
		background: none;
		border: 0;
		color: var(--member);
		text-decoration: underline;
		min-height: var(--tap);
		font: inherit;
	}
</style>
