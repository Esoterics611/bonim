<!-- לצידך: design/before/Corner.png -->
<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { Key } from '#lib/i18n/index.ts';
	const k = (s: string) => s as Key;

	let { data, form }: PageProps = $props();
	let inviting = $state(false);
	let copied = $state(false);
	const send = fromAction(enhance, () => () => async ({ update }) => update({ reset: false }));
	const since = (iso: string) => new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(new Date(iso));
	async function copy(link: string) {
		await navigator.clipboard.writeText(link);
		copied = true;
	}
</script>

<PlaceTitle title={t('corner.mine')} />
<header class="top">
	<p class="eyebrow"><a href="/made">{t('made.backTo')}</a></p>
	<h1>{t('corner.mine')}</h1>
</header>
<section class="band">
	<h2>{t('corner.bandTitle')}</h2>
	<p>{t('corner.bandSub')}</p>
</section>

<div class="body">
	{#if form && 'error' in form}<p class="error" role="alert">{form.error}</p>{/if}

	{#each data.supports as s (s.id)}
		<section class="person" aria-labelledby="p-{s.id}">
			<div class="who">
				<Avatar name={s.name} size={44} tone="guide" />
				<div>
					<h2 id="p-{s.id}" dir="auto">{s.name}</h2>
					<small>{t('corner.since', { when: since(s.from) })}</small>
				</div>
				<form method="POST" action="?/end" {@attach send} onsubmit={(e) => !confirm(t('corner.endSure', { name: s.name })) && e.preventDefault()}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="supportId" value={s.id} />
					<Button type="submit">{t('corner.end')}</Button>
				</form>
			</div>
			<form method="POST" action="?/shares" {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="supportId" value={s.id} />
				<ul class="items">
					{#each data.items as item (item)}
						<li>
							<label>
								<span><strong>{t(k(`corner.item.${item}`))}</strong><small>{t(k(`corner.itemSub.${item}`))}</small></span>
								<input class="switch" type="checkbox" name="shares" value={item} checked={s.shares.includes(item)} onchange={(e) => e.currentTarget.form?.requestSubmit()} />
							</label>
						</li>
					{/each}
				</ul>
				<noscript><Button type="submit">{t('corner.save')}</Button></noscript>
				{#if form && 'saved' in form && form.saved === s.id}<p class="said" role="status">{t('corner.saved')}</p>{/if}
			</form>
			<Button href="/corner/{s.id}" wide>{t('corner.seeWhat', { name: s.name })}</Button>
		</section>
	{/each}

	<p class="hint">{t('corner.private')}</p>

	{#if data.home && data.cohortId}
		<section class="home" aria-labelledby="home-title">
			<h2 id="home-title">{t('corner.askHome')}</h2>
			<form method="POST" action="?/home" {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="cohortId" value={data.cohortId} />
				<input type="hidden" name="lessonKey" value={data.home.lessonKey} />
				<label for="home-q">{t('corner.homeHint', { lesson: data.home.lessonTitle })}</label>
				<textarea id="home-q" name="text" rows="2" maxlength="200" dir="auto">{data.home.question}</textarea>
				<Button type="submit">{t('corner.save')}</Button>
				{#if form && 'homeSaved' in form}<span class="said" role="status">{t('corner.saved')}</span>{/if}
			</form>
		</section>
	{/if}

	{#if data.tries.length}
		<section aria-labelledby="tries-title">
			<h2 id="tries-title">{t('corner.tries')}</h2>
			<ul class="tries">
				{#each data.tries as x (x.id)}<li><strong dir="auto">{x.name}</strong> <span dir="ltr">{x.cardKey}</span>: <span dir="auto">{x.line}</span></li>{/each}
			</ul>
		</section>
	{/if}

	{#if form && 'link' in form && form.link}
		<div class="link" role="status">
			<p>{t('corner.linkReady')}</p>
			<input readonly value={form.link} aria-label={t('corner.link')} onfocus={(e) => e.currentTarget.select()} />
			<div class="row">
				<Button tone="main" onclick={() => copy(form!.link!)}>{t('desk.copy')}</Button>
				{#if copied}<span role="status">{t('desk.copied')}</span>{/if}
			</div>
			<p class="hint">{t('corner.linkOnce')}</p>
		</div>
	{/if}

	{#if !data.adult}
		<p class="hint">{t('refused.cornerAdult')}</p>
	{:else if data.supports.length >= data.max}
		<p class="hint">{t('refused.cornerFull', { max: data.max })}</p>
	{:else if inviting}
		<form class="invite" method="POST" action="?/invite" {@attach send}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<p>{t('corner.inviteWhat')}</p>
			{#each data.items as item (item)}
				<label class="pick"><input type="checkbox" name="shares" value={item} /> {t(k(`corner.item.${item}`))}</label>
			{/each}
			<Button type="submit" tone="main" wide>{t('corner.makeLink')}</Button>
		</form>
	{:else}
		<Button tone="main" wide onclick={() => (inviting = true)}>{t('corner.invite')}</Button>
	{/if}
</div>

<style>
	.top {
		padding: 26px 20px 14px;
	}
	.eyebrow {
		margin: 0;
	}
	.eyebrow a {
		color: inherit;
	}
	h1 {
		margin: 2px 0 0;
		font-family: var(--font-ui);
		font-size: 36px;
	}
	.band {
		margin: 4px 10px 0;
		border-radius: var(--r-hero);
		padding: 22px 20px;
		background: var(--member);
		color: var(--on-member);
	}
	.band h2 {
		margin: 0 0 8px;
		font-family: var(--font-ui);
		font-size: 27px;
		line-height: 1.15;
	}
	.band p {
		margin: 0;
		font-size: 18px;
	}
	.body {
		padding: 8px 20px 24px;
		display: grid;
		gap: 16px;
		max-width: 40rem;
	}
	.person {
		display: grid;
		gap: 4px;
		padding-block-end: 16px;
		border-block-end: 1px solid var(--rule);
	}
	.who {
		display: flex;
		align-items: center;
		gap: 14px;
		padding-block: 16px 8px;
	}
	.who > div {
		flex: 1;
	}
	.who h2 {
		margin: 0;
		font-size: 22px;
	}
	small {
		display: block;
		color: var(--muted);
		font-size: 15px;
	}
	.items {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.items li label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-block: 14px;
		border-block-start: 1px solid var(--rule);
	}
	.items strong {
		font-size: 17px;
	}
	/* A switch, as in the design: dark track, yellow knob when on. */
	.switch {
		appearance: none;
		flex: none;
		inline-size: 64px;
		block-size: 36px;
		border-radius: 999px;
		border: 1px solid var(--rule-strong);
		background: var(--paper);
		position: relative;
		cursor: pointer;
	}
	.switch::after {
		content: '';
		position: absolute;
		inset-block-start: 4px;
		inset-inline-start: 4px;
		inline-size: 25px;
		block-size: 25px;
		border-radius: 50%;
		background: var(--ink);
		transition: inset-inline-start 0.15s;
	}
	.switch:checked {
		background: var(--ink);
	}
	.switch:checked::after {
		inset-inline-start: 31px;
		background: var(--guide);
	}
	.hint {
		color: var(--muted);
		margin: 0;
	}
	.said {
		color: var(--muted);
	}
	.error {
		color: var(--live);
	}
	.home {
		padding: 16px;
		border-radius: var(--r-card);
		background: var(--member-weak);
	}
	.home h2,
	section > h2 {
		margin: 0 0 8px;
		font-size: 19px;
	}
	.home form {
		display: grid;
		gap: 8px;
	}
	textarea,
	.link input {
		font: inherit;
		padding: 8px 10px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
	}
	.tries {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.tries li {
		padding-block: 10px;
		border-block-start: 1px solid var(--rule);
	}
	.link {
		background: var(--guide-weak);
		padding: 12px;
		border-radius: var(--r-card);
		display: grid;
		gap: 8px;
	}
	.link p {
		margin: 0;
	}
	.row {
		display: flex;
		gap: 10px;
		align-items: center;
	}
	.invite {
		display: grid;
		gap: 6px;
	}
	.pick {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: var(--tap);
	}
	.pick input {
		inline-size: 22px;
		block-size: 22px;
	}
</style>
