<!--
	A group. Before sitting: the table, who guides, what a week is, and one button
	(design/onboarding/3-group.png). After: your place, when it starts, and what to do until then (5-in.png).
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { LIVE_TIME_ZONE, zonedToUtc } from '#lib/domain/live.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Table from '#lib/app/courses/Table.svelte';
	import { toneOf } from '#lib/app/courses/tone.ts';
	import { dayOf, daysTo, evening, long, weekday } from '#lib/app/courses/when.ts';

	let { data, form }: PageProps = $props();
	const v = $derived(data.view);
	const g = $derived(v?.card);
	const inside = $derived(v?.inside ?? null);
	const days = $derived(g ? daysTo(g.startsOn) : 0);
	const send = fromAction(enhance, () => () => async ({ update }) => update());
	/** Where "sit here" leads someone with no account, or where the guide is asked. The choice travels in the address. */
	const sit = $derived(data.signedIn ? `/g/${g?.id}/sit${v?.key ? `?k=${v.key}` : ''}` : `/sign-in?next=${v?.key ? `/join/${v.key}` : `/g/${g?.id}/sit`}`);
	const press = $derived(data.signedIn && (v?.card.door === 'open' || !!v?.key));
	const nextDay = $derived(inside?.next ? new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' }).format(new Date(inside.next)).replace(/^יום /, '') : '');

	/** The first evening on the reader's own clock, when it is not Jerusalem's. */
	let here = $state('');
	$effect(() => {
		if (!g) return;
		const at = new Date(zonedToUtc(`${g.startsOn}T${g.time}`, LIVE_TIME_ZONE));
		const own = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(at);
		here = own === g.time ? '' : own;
	});

	async function share() {
		const url = `${location.origin}/g/${g!.id}`;
		if (navigator.share) return void navigator.share({ title: g!.title, text: g!.question, url }).catch(() => {});
		await navigator.clipboard.writeText(url);
		toast(t('see.copied'));
	}
</script>

<svelte:head>
	{#if g}
		<meta property="og:title" content={g.question} />
		<meta property="og:description" content="{g.title}. {evening(g)}, {t(g.week ? 'group.began' : 'group.from', { date: dayOf(g.startsOn) })}." />
	{/if}
</svelte:head>
<PlaceTitle title={g?.title ?? t('group.one')} />

{#snippet calendar()}
	{#if data.calendar}
		<div class="ways">
			{#if data.calendar.google}<a href={data.calendar.google} target="_blank" rel="noopener noreferrer">Google</a>{/if}
			<a href={data.calendar.follow}>{t('calendar.follow')}</a>
			<a href={data.calendar.file} download="bonim.ics">{t('calendar.file')}</a>
		</div>
		<small>{t('calendar.moves')}</small>
	{/if}
{/snippet}

{#if !v || !g}
	<div class="group plain">
		<h1>{t('group.onlyLinkTitle')}</h1>
		<p>{t('group.onlyLink')}</p>
		<a class="go" href="/c/{data.hidden?.courseId}">{t('group.toCourse')}</a>
	</div>
{:else if inside}
	<div class="group in" style={toneOf(g).style}>
		<header>
			<a class="back" href="/courses">{t('mine.title')}</a>
			<h1>{t('group.youAreIn')}<br /><bdi>{inside.name}</bdi>.</h1>
			<p>{#if days > 0}{t(days === 1 ? 'group.tomorrow' : days > 10 ? 'group.inDaysMany' : 'group.inDays', { n: days })} {weekday(g.day)}, {dayOf(g.startsOn)}, {g.time}.{:else if inside.next}{t('group.next', { date: nextDay, time: g.time })}{:else}{t('group.noNext')}{/if}{#if here}{' '}{t('group.yourClock', { time: here })}{/if}</p>
		</header>
		<div class="sheet">
			<Table seats={g.seats} letters={g.letters} at={inside.at} you={[...inside.name][0]}><b>{t('group.of', { n: g.letters.length, of: g.seats })}</b><span>{t('group.seesYou')}</span></Table>
			<h2>{t(inside.begun ? 'group.now' : 'group.until')}</h2>
			{#if form && 'error' in form}<p role="alert">{form.error}</p>{/if}
			<ol>
				{#if inside.first}<li class={{ done: inside.first.done, now: !inside.first.done }}><a href={inside.first.href}><b>{t('group.readFirst')}</b><span>{inside.first.minutes === 1 ? t('group.minute1') : t('group.minutes', { n: inside.first.minutes })}, <bdi>{inside.first.title}</bdi></span></a></li>{/if}
				<li><a href="/hall/cohort?c={g.id}"><b>{t('group.hello')}</b><span>{t('group.helloSub')}</span></a></li>
				{#if data.calendar?.n}<li><b>{t('calendar.title')}</b><span>{t(data.calendar.n === 1 ? 'calendar.one' : 'calendar.all', { n: data.calendar.n })}</span>{@render calendar()}</li>{/if}
				<li class={{ done: data.voiceSaid }}>
					<b>{t('group.voice')}</b><span>{data.voiceSaid ? t(data.voice ? 'group.voiceIsYes' : 'group.voiceIsNo') : t('group.voiceSub')}</span>
					<form method="POST" action="?/voice" {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<button name="voice" value="yes" aria-pressed={data.voiceSaid && data.voice}>{t('group.voiceYes')}</button><button name="voice" value="no" aria-pressed={data.voiceSaid && !data.voice}>{t('group.voiceNo')}</button>
					</form>
				</li>
			</ol>
			<a class="go stay" href={inside.first && !inside.first.done ? inside.first.href : `/path?c=${g.id}`}>{t(inside.first && !inside.first.done ? 'group.startReading' : 'group.toPath')}</a>
			<details>
				<summary>{t('group.getUp')}</summary>
				<form method="POST" action="?/up" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><p>{t('group.getUpSub')}</p><button class="quiet">{t('group.getUpNow')}</button></form>
			</details>
		</div>
	</div>
{:else}
	<div class="group" style={toneOf(g).style}>
		<div class="top"><a href="/c/{g.courseId}"><bdi>{g.title}</bdi></a><button type="button" onclick={share}>{t('see.share')}</button></div>
		<h1>{evening(g)}</h1>
		<p class="when">{g.week ? t('group.week', { n: g.week }) : t('group.starts', { date: dayOf(g.startsOn) })}. {t('group.everyWeek', { long: long(g.minutes) })}{#if here}{' '}{t('group.yourClock', { time: here })}{/if}</p>
		<div class="two">
			<Table seats={g.seats} letters={g.letters} you={v.me === 'out' && g.left ? t('group.youQ') : undefined}>
				{#if g.left}<b class="n">{g.left}</b><span>{t(g.left === 1 ? 'group.freeSeat' : 'group.freeSeats')}</span>{:else}<b>{t('group.none')}</b>{/if}
			</Table>
			<div>
				{#if v.guide.name}<div class="guide"><i aria-hidden="true">{[...v.guide.name][0]}</i><div><b>{t('group.guide', { name: v.guide.name })}</b>{#if v.guide.line}<p dir="auto">{v.guide.line}</p>{/if}</div></div>{/if}
				<dl><dt>{t('group.alone')}</dt><dd>{t('group.aloneSub')}</dd><dt>{t('group.pair')}</dt><dd>{t('group.pairSub')}</dd><dt>{t('group.together')}</dt><dd>{t('group.togetherSub')}</dd></dl>
			</div>
		</div>
		<div class="bottom">
			{#if form && 'error' in form}<p class="said" role="alert">{form.error}</p>{/if}
			{#if form && 'up' in form}<p class="said" role="status">{t('group.gotUp')}</p>{/if}
			{#if v.me === 'guide'}
				<a class="go" href="/desk?c={g.id}&show=invite">{t('group.toDesk')}</a><small>{t('group.guideSees')}</small>
				{#if data.calendar?.n}<details class="mine"><summary>{t('calendar.title')}</summary>{@render calendar()}</details>{/if}
			{:else if v.me === 'asked'}
				<p class="said" role="status"><b>{t('group.asked')}</b> {t('group.askedSub')}</p>
				<form method="POST" action="?/takeBack" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><button class="quiet">{t('group.takeBack')}</button></form>
			{:else if v.me === 'line'}
				<p class="said" role="status"><b>{t(v.place === 1 ? 'line.first' : 'line.at', { n: v.place })}</b> {t('line.sub')}</p>
				<form method="POST" action="?/takeBack" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><button class="quiet">{t('line.leave')}</button></form>
			{:else if v.problem === 'group.full'}
				<p class="said" role="status">{t('line.why')}</p>
				{#if data.signedIn}<form method="POST" action="?/sit" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><input type="hidden" name="k" value={v.key} /><input type="hidden" name="line" value="yes" /><button class="go">{t('line.enter')}</button></form>
				{:else}<a class="go" href={sit}>{t('line.enter')}</a>{/if}
				<a class="other" href="/c/{g.courseId}">{t('group.others')}</a>
			{:else if v.me === 'no' || v.problem}
				<p class="said" role="status">{t((v.me === 'no' ? 'group.saidNo' : v.problem) as Key)}</p>
				<a class="go" href="/c/{g.courseId}">{t('group.others')}</a>
			{:else}
				{#if v.place}<p class="said" role="status"><b>{t('line.free')}</b></p>{/if}
				{#if press}<form method="POST" action="?/sit" {@attach send}><input type="hidden" name="requestId" value={data.requestId} /><input type="hidden" name="k" value={v.key} /><button class="go">{t('group.sit')}</button></form>
				{:else}<a class="go" href={sit}>{t(g.door === 'ask' && !v.key ? 'group.askSeat' : 'group.sit')}</a>{/if}
				<small>{t(g.door === 'ask' && !v.key ? 'group.asksSub' : 'group.canGetUp')}</small>
			{/if}
		</div>
	</div>
{/if}

<style>
	:global(body):has(.group) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.group {
		display: flow-root;
		max-inline-size: 480px;
		min-block-size: 100dvh;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(20px, env(safe-area-inset-top)) 24px 0;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	.plain {
		padding-block: 80px 40px;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.top :is(a, button),
	.back {
		display: grid;
		align-content: center;
		min-block-size: 44px;
		border: 0;
		background: none;
		color: inherit;
		font: 500 16px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.top button {
		padding-inline: 18px;
		border-radius: 22px;
		background: var(--p-card);
	}
	h1 {
		margin: 4px 0 6px;
		font: 900 36px/1.08 var(--font-ui);
		text-wrap: balance;
	}
	p {
		margin: 0;
	}
	.when {
		margin-block-end: 10px;
	}
	.n {
		font-size: 42px;
		font-weight: 900;
		line-height: 1;
	}
	.guide {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-block: 10px 16px;
		line-height: 1.3;
	}
	.guide b {
		font-size: 18px;
	}
	.guide i {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 54px;
		block-size: 54px;
		border-radius: 50%;
		background: #ffb300;
		color: #15131f;
		font-size: 23px;
		font-style: normal;
		font-weight: 700;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 6px 14px;
		margin: 0;
		font-size: 16.5px;
	}
	dt {
		font-weight: 700;
	}
	dd {
		margin: 0;
	}
	.bottom {
		position: sticky;
		inset-block-end: 0;
		z-index: 2;
		display: grid;
		gap: 9px;
		margin-block-start: 14px;
		padding-block: 14px max(20px, env(safe-area-inset-bottom));
		background: var(--p-ground);
		text-align: center;
	}
	.said {
		text-align: start;
	}
	small {
		color: var(--muted);
		font-size: 15px;
	}
	.go,
	.quiet {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: 56px;
		border: 0;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 18px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	/* In sight from the start, over the end of the list. */
	.stay {
		position: sticky;
		inset-block-end: max(16px, env(safe-area-inset-bottom));
		z-index: 2;
		box-shadow: 0 0 0 10px var(--p-ground);
	}
	.plain .go {
		margin-block-start: 22px;
	}
	.quiet {
		min-block-size: 48px;
		background: var(--p-card);
		color: var(--p-ink);
		font-size: 16.5px;
	}
	/* In: the field's colour, and a sheet over it. */
	.in {
		max-inline-size: none;
		padding: 0;
		background: var(--f);
	}
	.in header {
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(18px, env(safe-area-inset-top)) 24px 24px;
		color: var(--on);
	}
	.in h1 {
		margin-block-start: 0;
		font-size: 40px;
		line-height: 1.02;
	}
	.sheet {
		min-block-size: 70dvh;
		box-sizing: border-box;
		padding: 18px max(24px, calc(50% - 216px)) max(26px, env(safe-area-inset-bottom));
		border-radius: 30px 30px 0 0;
		background: var(--p-ground);
	}
	.sheet :global(.round) {
		max-inline-size: 272px;
	}
	h2 {
		margin: 12px 0 6px;
		font: 700 19px var(--font-ui);
	}
	ol {
		margin: 0 0 22px;
		padding: 0;
		list-style: none;
	}
	li {
		position: relative;
		min-block-size: 58px;
		box-sizing: border-box;
		padding-block: 5px 10px;
		padding-inline: 50px 0;
		line-height: 1.3;
	}
	li a {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	li :is(b, span) {
		display: block;
	}
	li span {
		color: var(--muted);
		font-size: 15.5px;
	}
	li:not(:last-child)::before {
		content: '';
		position: absolute;
		inset-block: 18px -18px;
		inset-inline-start: 12px;
		inline-size: 12px;
		background: var(--pale);
	}
	li::after {
		content: '';
		position: absolute;
		inset-block-start: 7px;
		inset-inline-start: 5px;
		box-sizing: border-box;
		inline-size: 26px;
		block-size: 26px;
		border: 4.5px solid var(--f);
		border-radius: 50%;
		background: var(--p-ground);
	}
	li.now::after {
		border-color: #ffb300;
		background: #ffb300;
	}
	li.done::after {
		background: var(--f);
	}
	li form {
		display: flex;
		gap: 8px;
		margin-block-start: 8px;
	}
	li button {
		flex: 1;
		min-block-size: 44px;
		border: 0;
		border-radius: 22px;
		background: var(--p-card);
		color: inherit;
		font: 500 16px var(--font-ui);
		cursor: pointer;
	}
	li button[aria-pressed='true'] {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block: 8px 6px;
	}
	.ways a {
		flex: 1 0 auto;
		display: grid;
		place-items: center;
		min-block-size: 44px;
		box-sizing: border-box;
		padding-inline: 16px;
		border-radius: 22px;
		background: var(--p-card);
		color: inherit;
		font-size: 16px;
		font-weight: 500;
		text-decoration: none;
	}
	li small {
		display: block;
		line-height: 1.3;
	}
	.other {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		color: inherit;
		font-weight: 500;
	}
	details {
		margin-block-start: 14px;
	}
	.mine {
		margin: 0;
	}
	summary {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		color: var(--muted);
		font-size: 15.5px;
		cursor: pointer;
		list-style: none;
	}
	details p {
		margin-block-end: 10px;
	}
	:is(a, button, summary):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 24px;
	}
	@media (min-width: 900px) {
		.group:not(.in, .plain) {
			max-inline-size: 960px;
			padding-block-start: 40px;
		}
		h1 {
			font-size: 52px;
		}
		.two {
			display: grid;
			grid-template-columns: 420px 1fr;
			align-items: center;
			gap: 56px;
			margin-block: 24px;
		}
		.two :global(.round) {
			max-inline-size: 420px;
		}
		.bottom {
			position: static;
			max-inline-size: 420px;
		}
	}
</style>
