<!--
	The week page a supporter sees (design/before/ParentWeek.png). The member's "see exactly what they
	see" draws this same component from the same data: one page, never a copy.
-->
<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { locale, t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { WeekView } from '#lib/server/corner.ts';

	let { view, preview = false, requestId, tried = false }: { view: WeekView; preview?: boolean; requestId: string; tried?: boolean } = $props();
	const send = fromAction(enhance, () => () => async ({ update }) => update());
	const today = new Intl.DateTimeFormat(locale(), { weekday: 'long' }).format(new Date());
	const when = (iso: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
	const first = $derived(view.shipped[0]);
	const sees = (item: 'week' | 'try' | 'scores' | 'sessions') => view.shares.includes(item);
</script>

{#if view.ended}
	<header class="hero">
		<h1>{t('corner.endedTitle')}</h1>
		<p>{t('corner.endedSub', { name: view.memberName })}</p>
	</header>
{:else}
	<header class="hero">
		<p class="eyebrow">{t('corner.forName', { day: today, name: view.supporterName })}</p>
		{#if first && (sees('week') || sees('try'))}
			<h1 dir="auto">{t('corner.shipped', { name: view.memberName, title: first.title })}</h1>
			<p>{first.tests ? t('corner.shippedTests') : t('corner.shippedRead')}</p>
			{#if first.score}<p class="score">{t('corner.score', { marks: first.score.join(' · ') })}</p>{/if}
			{#if sees('try') && first.url}
				<div class="go"><Button href={first.url} tone="main">{t('corner.tryIt')}</Button></div>
				{#if !preview}
					{#if tried}
						<p class="said" role="status">{t('corner.triedThanks', { name: view.memberName })}</p>
					{:else}
						<form class="try" method="POST" action="?/try" {@attach send}>
							<input type="hidden" name="requestId" value={requestId} />
							<input type="hidden" name="cohortId" value={view.cohortId} />
							<input type="hidden" name="cardKey" value={first.key} />
							<label for="try-line">{t('corner.tryLine', { name: view.memberName })}</label>
							<div class="row">
								<input id="try-line" name="line" maxlength="300" required dir="auto" />
								<Button type="submit">{t('corner.trySend')}</Button>
							</div>
						</form>
					{/if}
				{/if}
			{/if}
		{:else}
			<h1>{t('corner.quietWeek', { name: view.memberName })}</h1>
			{#if view.building && sees('week')}<p dir="auto">{t('corner.building', { title: view.building })}</p>{/if}
		{/if}
	</header>

	{#if view.home}
		<section class="home" aria-labelledby="home-title">
			<h2 id="home-title">{t('corner.askHome')}</h2>
			<p class="q" dir="auto">{view.home.question}</p>
			<p>{t('corner.askHomeSub', { name: view.memberName })}</p>
		</section>
	{/if}

	{#if view.night}
		<section class="block" aria-labelledby="night-title">
			<h2 id="night-title" dir="auto">{view.night.title}</h2>
			<p>{view.night.on ? t('corner.nightOn') : t('corner.night', { when: when(view.night.startsAt) })}</p>
			<p><a href={view.night.href}>{t('corner.nightGo')}</a></p>
		</section>
	{/if}

	{#if view.coming.length}
		<section class="block" aria-labelledby="coming-title">
			<h2 id="coming-title">{t('corner.coming')}</h2>
			<ul>
				{#each view.coming as s (s.startsAt)}
					<li><strong>{t('corner.session', { when: when(s.startsAt) })}</strong><small dir="auto">{s.title} · {t('corner.recorded')}</small></li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if view.shipped.length > 1}
		<section class="block" aria-labelledby="more-title">
			<h2 id="more-title">{t('corner.alsoShipped')}</h2>
			<ul>
				{#each view.shipped.slice(1) as s (s.key)}
					<li>
						{#if s.url && sees('try')}<a href={s.url} dir="auto">{s.title}</a>{:else}<span dir="auto">{s.title}</span>{/if}
						{#if s.score}<small>{t('corner.score', { marks: s.score.join(' · ') })}</small>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
{/if}

<p class="foot">{t('corner.sameForMember', { name: view.memberName })}</p>

<style>
	.hero {
		padding: 26px 20px 24px;
		background: var(--guide);
		color: var(--on-guide);
	}
	.eyebrow {
		margin: 0 0 4px;
		font-size: 15px;
	}
	h1 {
		margin: 0 0 10px;
		font-family: var(--font-ui);
		font-size: 34px;
		line-height: 1.08;
	}
	.hero p {
		margin: 0;
		font-size: 18px;
	}
	.score {
		margin-block-start: 6px !important;
	}
	.go {
		margin-block-start: 18px;
		display: grid;
	}
	.try {
		margin-block-start: 14px;
		display: grid;
		gap: 6px;
	}
	.row {
		display: flex;
		gap: 8px;
	}
	.try input {
		flex: 1;
		min-width: 0;
		min-height: var(--tap);
		padding: 0 10px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		font: inherit;
		background: var(--paper);
		color: var(--ink);
	}
	.said {
		margin-block-start: 12px !important;
	}
	.home {
		padding: 20px;
		background: var(--member-weak);
	}
	.home h2 {
		margin: 0 0 6px;
		font-size: 17px;
	}
	.q {
		margin: 0 0 10px;
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 26px;
		line-height: 1.2;
	}
	.home p:last-child {
		margin: 0;
	}
	.block {
		padding: 18px 20px 0;
	}
	.block h2 {
		margin: 0 0 6px;
		font-size: 20px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding-block: 14px;
		border-block-start: 1px solid var(--rule);
	}
	small {
		color: var(--muted);
		font-size: 15px;
	}
	.foot {
		margin: 24px 20px;
		padding-block-start: 16px;
		border-block-start: 1px solid var(--rule);
		color: var(--muted);
	}
	@media (min-width: 760px) {
		.hero,
		.home {
			margin: 18px 30px 0;
			border-radius: var(--r-card);
			padding: 26px 30px;
		}
		.block,
		.foot {
			margin-inline: 30px;
			padding-inline: 0;
		}
	}
</style>
