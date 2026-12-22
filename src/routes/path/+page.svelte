<!-- Home: the path. design/path/home.png -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate, invalidateAll } from '$app/navigation';
	import { flush, waiting } from '#lib/app/send.ts';
	import { enhance } from '#lib/app/enhance.ts';
	import { page } from '$app/state';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PathLine from '#lib/app/path/PathLine.svelte';
	import Pill from '#lib/app/path/Pill.svelte';
	import { fieldName, inWords, timeOf, titleOf } from '#lib/app/path/words.ts';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Stop } from '#lib/domain/path.ts';
	import { online } from 'svelte/reactivity/window';
	import AskPush from './AskPush.svelte';
	import Goal from '#lib/app/path/Goal.svelte';
	import Quiet from './Quiet.svelte';
	import Groups from './Groups.svelte';
	import Wide from './Wide.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import State from '#lib/ui/State.svelte';
	const k = (s: string) => s as Key;

	let { data, form }: PageProps = $props();

	let pausing = $state(false);
	let earlier = $state(false);
	let failed = $state(false);
	/** A form that cannot arrive says so here and changes nothing: no error page over the path. */
	const send = fromAction(enhance, () => () => async ({ result, update }) => {
		failed = result.type === 'error';
		if (failed) return;
		pausing = false;
		await update();
	});

	// The cohort's clock on the server, the reader's own once the page runs.
	let ran = $state(false);
	$effect(() => void (ran = true));
	const zone = $derived(ran ? undefined : data.seat?.timeZone);
	const time = (iso: string) => timeOf(iso, zone);
	const weekday = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

	const hello = $derived(data.greeting ? t(k(`today.hello.${data.greeting.part}`), { name: data.greeting.name }) : '');
	const now = $derived(data.stops?.find((s) => s.state === 'now'));
	const stops = $derived(inWords(data.stops ?? [], zone));

	/** What kind of step, and its title: the sheet. */
	const kind = (s: Stop) => ((data.first || s.act === 'try') && s.minutes === 1 ? t(data.first ? 'path.do.first1' : 'path.do.try1') : data.first ? t('path.do.first', { n: s.minutes ?? 0 }) : t(k(`path.do.${s.act}`), { n: s.minutes ?? 0, time: s.startsAt ? time(s.startsAt) : '', who: data.who ?? '' }));
	const what = titleOf;
	const full = (s: Stop) => `${kind(s)}${s.act === 'try' ? ` · ${fieldName(s.field)}` : ''}`;

	// The page opens with now a little below the middle: the future above, the past under the sheet.
	const TO_NOW = `(function(){var n=document.getElementById('now');if(n)scrollTo(0,n.getBoundingClientRect().top+scrollY-innerHeight*.535)})()`;
	// A sentence written with no connection goes when it is back, from here too.
	const sendWaiting = async () => {
		if (!navigator.onLine || !waiting().length) return;
		await flush();
		await invalidateAll();
	};
	onMount(() => {
		void sendWaiting();
		window.addEventListener('online', sendWaiting);
		return () => window.removeEventListener('online', sendWaiting);
	});
	afterNavigate(() => {
		const n = document.getElementById('now');
		if (n) scrollTo({ top: n.getBoundingClientRect().top + scrollY - innerHeight * 0.535, behavior: 'instant' });
	});
</script>

{#snippet toCourses()}<Button tone="main" href="/courses">{t('see.title')}</Button>{/snippet}
{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}

{#snippet pause()}
	<!-- With script it opens the sheet Today had (from when, whose cards); without, it pauses at once. -->
	<form method="POST" action="?/pause">
		<input type="hidden" name="requestId" value={data.requestId} />
		<input type="hidden" name="cohortId" value={data.seat?.cohortId} />
		<button class="pause" onclick={(e) => (e.preventDefault(), (pausing = true))}>{t('today.pause')}</button>
	</form>
{/snippet}
{#snippet back()}
	<form class="go" method="POST" action="?/back" {@attach send}>
		<input type="hidden" name="requestId" value={data.requestId} />
		<input type="hidden" name="cohortId" value={data.seat?.cohortId} />
		{#if data.pairId}<input type="hidden" name="pairId" value={data.pairId} />{/if}
		<button class="main return">{t('today.back')}</button>
	</form>
{/snippet}
{#snippet seen()}
	<form method="POST" action="?/seen" {@attach send}>
		<input type="hidden" name="requestId" value={data.requestId} />
		<button class="seen">{t('today.seen')}</button>
	</form>
{/snippet}

{#snippet problems()}
	{#if form && 'error' in form}<p class="news" role="alert">{form.error}</p>{/if}
	{#if failed}<p class="news" role="alert">{t('path.notSent')}</p>{/if}
	{#if online.current === false && !failed}<p class="news" role="status">{t('path.offline')}</p>{/if}
{/snippet}
{#snippet today()}
	{#if data.seat && data.pairToday}<p class="news"><a href="/here#partner-title">{t('today.pairToday', data.pairToday)}</a></p>{/if}
	{#if data.seat && data.askPush && !data.away}<AskPush key={data.askPush} requestId={data.requestId} />{/if}
{/snippet}

<PlaceTitle title={t('path.title')} />

{#if !data.seat || !now}
	<div class="none"><State kind="empty" text={t(page.data.me?.owner ? 'today.empty' : 'today.noGroup')} action={page.data.me?.owner ? toDesk : toCourses} /></div>
{:else}
	<div class="on-wide"><Wide {data} {zone} kind={full(now)} {pause} {back} {seen} {problems} {today} /></div>
	<div class="home">
		<header>
			<div class="in">
				<div>
					<p>{weekday(data.greeting.today)}{data.week ? `, ${t('path.weekOf', data.week)}` : ''}</p>
					<h1 dir="auto" class={{ long: hello.length > 14 }}>{hello}</h1>
				</div>
				{#if !data.away && !data.seat.guide}{@render pause()}{/if}
			</div>
			<Groups groups={data.groups} requestId={data.requestId} />
			{#if data.crew?.goal && !data.away}<Goal crew={data.crew.name} href={data.crew.href} goal={data.crew.goal} />{/if}
		</header>

		<div class="climb">
			<PathLine {stops} faces={data.faces} first={data.first} away={data.away} />
		</div>
		<!-- Before the first paint, so the page does not jump. The same runs again after moving here. -->
		{@html `<script>${TO_NOW}</` + 'script>'}

		<div class="dock">
			{@render problems()}
			{@render today()}
			{#if data.notices.length && !data.away}
				<section class="news" aria-label={t('today.notices')}>
					<a href={data.notices[0].href}>{t(k(data.notices[0].text), data.notices[0].vars)}</a>
					{#if data.notices.length > 1}
						<details>
							<summary>{t('path.more', { n: data.notices.length - 1 })}</summary>
							{#each data.notices.slice(1) as n (n.id)}<a href={n.href}>{t(k(n.text), n.vars)}</a>{/each}
						</details>
					{/if}
					{@render seen()}
				</section>
			{/if}
			<section class={['sheet', { away: data.away }]} aria-labelledby="now-title" style:--f="var(--f-{now.field})" style:--on="var(--f-{now.field}-on)" style:--soft="var(--f-{now.field}-soft)">
				{#if data.away}
					<h2 id="now-title">{t('path.waits')}</h2>
					<p class="after">{t('path.waitsSub')} {data.partner ? t('today.whenBackPartner', { name: data.partner.name }) : t('today.whenBackAlone')}</p>
					{@render back()}
					<details class="quiet"><summary>{t('today.quiet')}</summary><Quiet {data} /></details>
				{:else}
					<p>{full(now)}</p>
					<h2 id="now-title" dir="auto">{what(now)}</h2>
					<div class="go">
						{#if now.act !== 'rest'}<a class="main" href={now.href}>{t(k(`path.go.${now.act}`))}</a>{/if}
						{#if !data.seat.guide}<a class={now.act === 'rest' ? 'main' : 'other'} href="/path/bend">{t(data.oneLeft ? 'path.otherTry' : 'path.other')}</a>{/if}
					</div>
				{/if}
				<Pill desk={data.seat.guide} />
			</section>
		</div>
	</div>

	<Sheet bind:open={pausing} title={t('today.pauseTitle')} closeLabel={t('app.close')}>
		<form class="pausing" method="POST" action="?/pause" {@attach send}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<input type="hidden" name="cohortId" value={data.seat.cohortId} />
			<p>{t('today.pauseSays')}</p>
			<label class="check"><input type="checkbox" bind:checked={earlier} /> {t('today.pauseEarlier')}</label>
			{#if earlier}
				<label class="field">{t('today.pauseFrom')}<input type="date" name="fromDay" min={data.earliestPause} max={data.greeting.today} value={data.greeting.today} required /></label>
			{/if}
			{#if data.myCards.length}
				<fieldset>
					<legend>{t('today.handPick')}</legend>
					{#each data.myCards as c (c.key)}<label class="check"><input type="checkbox" name="handOver" value={c.key} /> <span dir="ltr">{c.key}</span> <span dir="auto">{c.title}</span></label>{/each}
				</fieldset>
			{/if}
			<Button type="submit" tone="main" wide>{t('today.pauseGo')}</Button>
		</form>
	</Sheet>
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
	.return {
		background: var(--p-ink);
		color: var(--p-on-ink);
	}
	.other {
		background: var(--soft);
		color: var(--on);
	}
	:is(.main, .other, .pause, .news a, .seen):focus-visible {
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
	.quiet {
		margin-block: -16px 18px;
		max-block-size: 34dvh;
		overflow-y: auto;
	}
	.quiet summary {
		min-block-size: 44px;
		align-content: center;
		font-size: 15px;
		font-weight: 700;
		cursor: pointer;
	}
	.pausing,
	.pausing fieldset {
		display: grid;
		gap: 12px;
	}
	.pausing fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}
	.pausing p {
		margin: 0;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		min-block-size: 44px;
	}
	.field {
		display: grid;
		gap: 6px;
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
	.seen,
	.news summary {
		min-block-size: 44px;
		align-content: center;
		border: 0;
		background: none;
		color: inherit;
		font: 700 15px var(--font-ui);
		cursor: pointer;
	}
	/* A computer has its own layout; between the two, the phone's in a column. */
	.on-wide {
		display: none;
	}
	@media (min-width: 1000px) {
		.on-wide {
			display: block;
		}
		.home {
			display: none;
		}
		.on-wide .go {
			max-inline-size: 180px;
			margin: 0;
		}
	}
	@media (min-width: 760px) {
		.sheet {
			border-radius: 30px;
			margin-block-end: 20px;
		}
	}
</style>
