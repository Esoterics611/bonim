<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Chosen from '#lib/app/courses/Chosen.svelte';
	import type { Problem } from '#lib/app/auth.ts';

	let { data }: PageProps = $props();
	let email = $state('');
	let sentTo = $state('');
	let busy = $state(false);
	let problem = $state<Problem | null>(null);

	const go = () => location.replace(data.next);

	onMount(async () => {
		const { finishRedirect } = await import('#lib/app/auth.ts');
		const done = await finishRedirect(data.config, locale());
		if (done === true) go();
		else if (done) problem = done;
	});

	async function press(who: 'google' | 'github') {
		busy = true;
		problem = null;
		const { signInWith } = await import('#lib/app/auth.ts');
		problem = await signInWith(who, data.config, locale());
		if (!problem) go();
		busy = false;
	}

	async function link(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		problem = null;
		const { sendEmailLink } = await import('#lib/app/auth.ts');
		problem = await sendEmailLink(data.config, locale(), email.trim(), data.next);
		if (!problem) sentTo = email.trim();
		busy = false;
	}
</script>

<PlaceTitle title={t('signIn.title')} />

<div class="sign-in">
	<a class="back" href={data.group ? `/g/${data.group.id}` : '/'}>{t(data.group ? 'group.back' : 'see.all')}</a>
	{#if data.group}<Chosen g={data.group} />{/if}
	<h1>{t('signIn.who')}</h1>
	<p>{t(data.group ? 'signIn.back' : 'signIn.hint')}</p>
	<noscript><p role="alert">{t('signIn.noScript')}</p></noscript>

	{#if data.stage === 'laptop'}
		<!-- The demo has no real accounts: this makes a new person, to walk the way in. -->
		<form method="POST" action="/dev/sign-in"><input type="hidden" name="uid" value="new" /><input type="hidden" name="back" value={data.next} /><button class="pill demo">{t('signIn.demoNew')}</button></form>
	{/if}
	<button type="button" class="pill first" onclick={() => press('google')} disabled={busy}>
		<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.500h6.200a5.300 5.300 0 0 1-2.300 3.400v2.900h3.700c2.200-2 3.400-5 3.400-8.500z" /><path fill="#34a853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .7-2.400 1.100-3.900 1.100-3 0-5.500-2-6.400-4.800H1.800v3A11.500 11.500 0 0 0 12 23.500z" /><path fill="#fbbc05" d="M5.600 14.100a7 7 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z" /><path fill="#ea4335" d="M12 4.900c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.700l3.800 3C6.500 6.900 9 4.900 12 4.900z" /></svg>{t('signIn.google')}</button>
	{#if sentTo}<p class="sent" role="status">{t('signIn.sent', { email: sentTo })}</p>
	{:else}
		<details>
			<summary class="pill">{t('signIn.mail')}</summary>
			<form onsubmit={link}><label for="email">{t('signIn.email')}</label><input id="email" type="email" autocomplete="email" dir="ltr" required bind:value={email} /><button class="pill dark" disabled={busy}>{t('signIn.sendLink')}</button></form>
		</details>
	{/if}
	<button type="button" class="pill" onclick={() => press('github')} disabled={busy}>GitHub</button>
	{#if problem && problem !== 'cancelled'}<p role="alert">{t(`signIn.problem.${problem}`)}</p>{/if}
	{#if data.group}<p class="small">{t('signIn.private')}</p>{/if}
</div>

<style>
	:global(body):has(.sign-in) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.sign-in {
		display: grid;
		gap: 12px;
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(20px, env(safe-area-inset-top)) 24px 40px;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	.back {
		display: grid;
		align-content: center;
		min-block-size: 44px;
		margin-block-end: -8px;
		color: inherit;
		font-weight: 500;
		text-decoration: none;
	}
	h1 {
		margin: 22px 0 0;
		font: 900 36px/1.08 var(--font-ui);
	}
	p {
		margin: 0;
	}
	h1 + p {
		margin-block: -6px 12px;
	}
	.pill {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		inline-size: 100%;
		min-block-size: 54px;
		box-sizing: border-box;
		border: 0;
		border-radius: 27px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 700 17.5px var(--font-ui);
		cursor: pointer;
		list-style: none;
	}
	.first {
		background: var(--p-ground);
		box-shadow: inset 0 0 0 2.5px var(--p-ink);
	}
	.dark {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.demo {
		background: #ffb300;
		color: #15131f;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	details form {
		display: grid;
		gap: 8px;
		padding-block: 14px 6px;
	}
	label {
		font-weight: 700;
	}
	input[type='email'] {
		inline-size: 100%;
		min-block-size: 54px;
		box-sizing: border-box;
		padding: 12px 18px;
		border: 2.5px solid var(--p-ink);
		border-radius: 20px;
		background: var(--p-ground);
		color: inherit;
		font: 500 18px var(--font-ui);
	}
	.sent {
		padding: 16px 20px;
		border-radius: 22px;
		background: var(--p-card);
	}
	.small {
		margin-block-start: 10px;
		color: var(--muted);
		font-size: 15px;
	}
	:is(a, button, summary, input):focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
	}
</style>
