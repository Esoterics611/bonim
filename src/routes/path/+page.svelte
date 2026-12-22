<!-- Home: the path. design/path/home.png -->
<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PathLine from '#lib/app/path/PathLine.svelte';
	import Pill from '#lib/app/path/Pill.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Stop } from '#lib/domain/path.ts';
	import Button from '#lib/ui/Button.svelte';
	import State from '#lib/ui/State.svelte';
	const k = (s: string) => s as Key;

	let { data, form }: PageProps = $props();

	const send = fromAction(enhance);

	// The cohort's clock on the server, the reader's own once the page runs.
	let ran = $state(false);
	$effect(() => void (ran = true));
	const zone = $derived(ran ? undefined : data.seat?.timeZone);
	const time = (iso: string) => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(iso));
	const evening = (iso: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(iso));
	const weekday = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

	/** The quiet line under a workshop's name. */
	function note(s: Stop): string | undefined {
		if (s.kind === 'try' || s.kind === 'step') return undefined;
		if (s.left) return t('path.left');
		if (s.state === 'past') return undefined;
		if (s.kind === 'lab') return t('path.lab');
		if (s.evening) return evening(s.evening);
		if (s.missing) return s.missing === 1 && s.of === now?.of && now?.act === 'try' ? t('path.opensAfterThis') : s.missing > 1 ? t('path.opensAfter', { n: s.missing }) : undefined;
		return s.open ? t(s.cardKey ? 'path.making' : 'path.openNow') : undefined;
	}
	const hello = $derived(data.greeting ? t(k(`today.hello.${data.greeting.part}`), { name: data.greeting.name }) : '');
	const now = $derived(data.stops?.find((s) => s.state === 'now'));
	const stops = $derived((data.stops ?? []).map((s) => ({ ...s, title: s.state === 'now' ? what(s) : s.title, note: note(s) })));

	/** What kind of step, and its title: the sheet. */
	const kind = (s: Stop) => (data.first ? t('path.do.first', { n: s.minutes ?? 0 }) : t(k(`path.do.${s.act}`), { n: s.minutes ?? 0, time: s.startsAt ? time(s.startsAt) : '', who: data.who ?? '' }));
	const what = (s: Stop) => (s.act === 'away' ? t('path.waits') : s.act === 'rest' || s.act === 'publish' ? t(k(`path.what.${s.act}`)) : s.title);

	// The page opens with now a little below the middle: the future above, the past under the sheet.
	const TO_NOW = `(function(){var n=document.getElementById('now');if(n)scrollTo(0,n.getBoundingClientRect().top+scrollY-innerHeight*.535)})()`;
	afterNavigate(() => {
		const n = document.getElementById('now');
		if (n) scrollTo({ top: n.getBoundingClientRect().top + scrollY - innerHeight * 0.535, behavior: 'instant' });
	});
</script>

{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}

<PlaceTitle title={t('path.title')} />

{#if !data.seat || !now}
	<div class="none"><State kind="empty" text={t('today.empty')} action={page.data.me?.owner ? toDesk : undefined} /></div>
{:else}
	<div class="home">
		<header>
			<div class="in">
				<div>
					<p>{weekday(data.greeting.today)}</p>
					<h1 dir="auto" class={{ long: hello.length > 14 }}>{hello}</h1>
				</div>
				{#if !data.away && !data.seat.guide}
					<form method="POST" action="?/pause" {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={data.seat.cohortId} />
						<button class="pause">{t('today.pause')}</button>
					</form>
				{/if}
			</div>
		</header>

		<div class="climb">
			<PathLine {stops} faces={data.faces} first={data.first} away={data.away} />
		</div>
		<!-- Before the first paint, so the page does not jump. The same runs again after moving here. -->
		{@html `<script>${TO_NOW}</` + 'script>'}

		<div class="dock">
			{#if form && 'error' in form}<p class="news" role="alert">{form.error}</p>{/if}
			{#if data.notices.length && !data.away}
				<section class="news" aria-label={t('today.notices')}>
					<a href={data.notices[0].href}>{t(k(data.notices[0].text), data.notices[0].vars)}</a>
					{#if data.notices.length > 1}
						<details>
							<summary>{t('path.more', { n: data.notices.length - 1 })}</summary>
							{#each data.notices.slice(1) as n (n.id)}<a href={n.href}>{t(k(n.text), n.vars)}</a>{/each}
						</details>
					{/if}
					<form method="POST" action="?/seen" {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<button>{t('today.seen')}</button>
					</form>
				</section>
			{/if}
			<section class={['sheet', { away: data.away }]} aria-labelledby="now-title" style:--f="var(--f-{now.field})" style:--on="var(--f-{now.field}-on)" style:--soft="var(--f-{now.field}-soft)">
				{#if data.away}
					<h2 id="now-title">{t('path.waits')}</h2>
					<p class="after">{t('path.waitsSub')}</p>
					<form class="go" method="POST" action="?/back" {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={data.seat.cohortId} />
						{#if data.pairId}<input type="hidden" name="pairId" value={data.pairId} />{/if}
						<button class="main">{t('today.back')}</button>
					</form>
				{:else}
					<p>{kind(now)}{now.act === 'try' ? ` · ${t(k(`field.${now.field}`))}` : ''}</p>
					<h2 id="now-title" dir="auto">{what(now)}</h2>
					<div class="go">
						{#if now.act !== 'rest'}<a class="main" href={now.href}>{t(k(`path.go.${now.act}`))}</a>{/if}
						<!-- Opens Bend, once it is built (phase 19, step 7). Until then, every course and lesson. -->
						<a class={now.act === 'rest' ? 'main' : 'other'} href="/learn">{t('path.other')}</a>
					</div>
				{/if}
				<Pill />
			</section>
		</div>
	</div>
{/if}

<style>
	.none {
		padding-block: 24px 120px;
	}
	.home {
		background: var(--p-ground);
		color: var(--p-ink);
		min-block-size: 100dvh;
		overflow-x: clip;
	}
	header {
		position: sticky;
		inset-block-start: 0;
		z-index: 2;
		background: var(--p-ground);
	}
	.in {
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(30px, env(safe-area-inset-top)) 24px 14px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	header p {
		margin: 0;
		font-size: 15px;
		line-height: 1.4;
	}
	h1,
	h2 {
		font-family: var(--font-ui);
		font-weight: 900;
		letter-spacing: 0;
	}
	h1 {
		font-size: 29px;
		line-height: 1.1;
	}
	/* A longer greeting stays on one line beside the button. */
	h1.long {
		font-size: 24px;
	}
	.pause {
		min-block-size: 44px;
		padding-inline: 18px;
		border: 0;
		border-radius: 22px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 700 15px var(--font-ui);
		cursor: pointer;
	}
	/* Room to scroll the whole past out from under the sheet, and the future down from the header. */
	.climb {
		padding-block: 12px 340px;
	}
	.dock {
		position: fixed;
		z-index: 3;
		inset-inline: 0;
		inset-block-end: 0;
		max-inline-size: 480px;
		margin-inline: auto;
	}
	.sheet {
		box-sizing: border-box;
		padding: 24px 24px max(22px, env(safe-area-inset-bottom));
		border-radius: 30px 30px 0 0;
		background: var(--f);
		color: var(--on);
	}
	.sheet.away {
		background: var(--p-ground);
		color: var(--p-ink);
		border-block-start: 2px solid var(--p-ink);
	}
	.sheet p {
		margin: 0;
		font-size: 15px;
		font-weight: 500;
		line-height: 1.4;
	}
	h2 {
		margin: 2px 0 14px;
		font-size: 30px;
		line-height: 1.08;
	}
	.away h2 {
		margin-block-end: 4px;
	}
	.away .after {
		margin-block-end: 14px;
		font-weight: 400;
	}
	.go {
		display: flex;
		gap: 10px;
		margin-block-end: 35px;
	}
	.go > * {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-block-size: 54px;
		padding-inline: 22px;
		border: 0;
		border-radius: 27px;
		font: 700 18px var(--font-ui);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	.main {
		flex: 1;
		background: #ffffff;
		color: #15131f;
	}
	.away .main {
		background: var(--p-ink);
		color: var(--p-on-ink);
	}
	.other {
		background: var(--soft);
		color: var(--on);
	}
	:is(.main, .other, .pause, .news a, .news button):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 27px;
	}
	.news {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 12px;
		margin: 0 16px 10px;
		padding: 6px 16px;
		border: 2px solid var(--p-ink);
		border-radius: 22px;
		background: var(--p-ground);
		font-size: 15px;
	}
	.news a {
		flex: 1;
		min-inline-size: 60%;
		padding-block: 10px;
		font-weight: 500;
		text-decoration: none;
	}
	.news details a {
		display: block;
	}
	.news button,
	.news summary {
		min-block-size: 44px;
		align-content: center;
		border: 0;
		background: none;
		color: inherit;
		font: 700 15px var(--font-ui);
		cursor: pointer;
	}
	@media (min-width: 760px) {
		.sheet {
			border-radius: 30px;
			margin-block-end: 20px;
		}
	}
</style>
