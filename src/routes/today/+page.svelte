<!-- Today: one thing to do, the week, the crew goal, Pause. design/Today.png, design/TodayPaused.png -->
<script lang="ts">
	import { page } from '$app/state';
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import State from '#lib/ui/State.svelte';
	import AskPush from './AskPush.svelte';
	import type { Key } from '#lib/i18n/index.ts';
	/** A key made from data (a step's kind, a notice's text). */
	const k = (s: string) => s as Key;

	let { data, form }: PageProps = $props();
	let pausing = $state(false);
	let earlier = $state(false);
	// The cohort's clock on the server, the reader's own once the page runs.
	let here = $state(false);
	$effect(() => void (here = true));
	const send = fromAction(enhance, () => () => async ({ update }) => {
		pausing = false;
		await update();
	});
	const time = (iso: string) => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: here ? undefined : data.greeting?.timeZone }).format(new Date(iso));
	const weekday = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
	/** A weekday's name: 0 is Sunday (3 January 2027 was a Sunday). */
	const dayName = (d: number) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 3 + d)));
	const day = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

	type View = NonNullable<typeof data.step>;
	/** The step as one sentence. */
	function say(s: View | null | undefined): string {
		if (!s) return '';
		const v = s as View & { key?: string; title?: string; who?: string; startsAt?: string };
		switch (s.kind) {
			case 'live':
				return t('step.live');
			case 'soon':
				return t('step.soon', { time: time(v.startsAt!) });
			case 'away':
				return t('step.away');
			case 'rest':
				return t('step.rest');
			case 'publish':
				return t('step.publish', { n: 'n' in v ? (v.n ?? 0) : 0 });
			default:
				return t(k(`step.${s.kind}`), { key: v.key ?? '', title: v.title ?? '', who: v.who ?? '' });
		}
	}
	const sentence = $derived(data.step ? (data.then ? `${say(data.step)} ${t('step.then', { what: say(data.then) })}` : say(data.step)) : '');
	const button = (s: View) => t(k(`step.go.${s.kind}`));
	const current = $derived(data.week?.findIndex((w) => !w.done) ?? -1);
</script>

{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}

<PlaceTitle title={t('nav.today')} />

<div class="page">
{#if !data.seat}
	<header class="hero">
		<p class="eyebrow">{t('today.eyebrow')}</p>
		<h1>{t('today.title')}</h1>
	</header>
	<State kind="empty" text={t('today.empty')} action={page.data.me?.owner ? toDesk : undefined} />
{:else}
	<header class="hero">
		<div class="top">
			<div>
				<p class="eyebrow">{weekday(data.greeting.today)}{data.greeting.week ? `, ${t('today.week', { n: data.greeting.week })}` : ''}{data.seat.many ? ` · ${data.seat.cohortName}` : ''}</p>
				<h1 dir="auto">{t(k(`today.hello.${data.greeting.part}`), { name: data.greeting.name })}</h1>
			</div>
			{#if data.away}
				<form method="POST" action="?/back" {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="cohortId" value={data.seat.cohortId} />
					{#if data.partner}<input type="hidden" name="pairId" value={data.partner.pairId} />{/if}
					<button class="pause" type="submit">{t('today.back')}</button>
				</form>
			{:else if !data.seat.guide}
				<button class="pause" type="button" onclick={() => (pausing = true)}>{t('today.pause')}</button>
			{/if}
		</div>
		{#if !data.away && data.step}
			<p class="say">{sentence}</p>
			{#if 'href' in data.step && data.step.href}
				<div class="go">
					<Button href={data.step.href} tone="main">{button(data.step)}</Button>
					{#if data.then && 'href' in data.then && data.then.href}<Button href={data.then.href}>{button(data.then)}</Button>{/if}
				</div>
			{/if}
		{/if}
	</header>

	{#if form && 'error' in form}<p class="error" role="alert">{form.error}</p>{/if}

	{#if data.away}
		<section class="paused" aria-labelledby="paused-title">
			<h2 id="paused-title">{t('today.pausedTitle')}</h2>
			<p>{t('today.pausedSub')}</p>
		</section>
		<div class="cols">
			<section class="block" aria-labelledby="quiet-title">
				<h2 id="quiet-title">{t('today.quiet')}</h2>
				<ul class="quiet">
					{#if data.quiet?.sound}
						<li>
							<a href={data.quiet.sound.href}>
								<span class="ico" aria-hidden="true">▶</span>
								<span><strong dir="auto">{t('today.soundOnly', { title: data.quiet.sound.title })}</strong><small>{t('today.minutes', { n: data.quiet.sound.minutes })}</small></span>
							</a>
						</li>
					{/if}
					{#if data.quiet?.page}
						<li>
							<a href="/learn/{data.quiet.page.key}">
								<span class="ico" aria-hidden="true">▤</span>
								<span><strong dir="auto">{t('today.thePage', { title: data.quiet.page.title })}</strong><small>{t('today.pageOffline')}</small></span>
							</a>
						</li>
					{/if}
					<li class="missed">
						<span class="ico" aria-hidden="true">⌂</span>
						<span>
							<strong>{t('today.missed')}</strong>
							{#if data.quiet?.missed.length}
								{#each data.quiet.missed as m (m.title + m.text)}<small dir="auto"><b>{m.title}:</b> {m.text}</small>{/each}
							{:else}<small>{t('today.missedNone')}</small>{/if}
						</span>
					</li>
				</ul>
				{#if data.quiet?.cards.length}
					<form class="hand" method="POST" action="?/handOver" {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={data.seat.cohortId} />
						{#each data.quiet.cards as c (c.key)}<input type="hidden" name="keys" value={c.key} />{/each}
						<p>{t('today.handHint', { cards: data.quiet.cards.map((c) => c.key).join(', ') })}</p>
						<Button type="submit">{t('today.handOver')}</Button>
					</form>
				{/if}
			</section>
			<section class="block" aria-labelledby="back-title">
				<h2 id="back-title">{t('today.whenBack')}</h2>
				<p>{data.partner ? t('today.whenBackPartner', { name: data.partner.name }) : t('today.whenBackAlone')}</p>
			</section>
		</div>
	{:else}
		<div class="cols">
			<div>
				{#if data.partner?.weekly}
					<section class={['block', 'pair-time', { today: data.partner.today }]} aria-labelledby="pair-time-title">
						<h2 id="pair-time-title">{data.partner.today ? t('today.pairToday', { time: data.partner.weekly.time, name: data.partner.name }) : t('today.pairWeekly', { name: data.partner.name, day: dayName(data.partner.weekly.day), time: data.partner.weekly.time })}</h2>
						{#if data.partner.today}<Button tone="main" href="/hall#partner-title">{t('today.pairGo', { name: data.partner.name })}</Button>{/if}
					</section>
				{/if}
				{#if data.notices.length}
					<section class="block notices" aria-labelledby="notices-title">
						<div class="row">
							<h2 id="notices-title">{t('today.notices')}</h2>
							<form method="POST" action="?/seen" {@attach send}>
								<input type="hidden" name="requestId" value={data.requestId} />
								<button class="link" type="submit">{t('today.seen')}</button>
							</form>
						</div>
						<ul>
							{#each data.notices as n (n.id)}
								<li><a href={n.href}>{t(k(n.text), n.vars)}</a></li>
							{/each}
						</ul>
					</section>
				{/if}
				{#if data.week.length}
					<section class="block" aria-labelledby="week-title">
						<h2 id="week-title">{t('today.thisWeek')}</h2>
						{#if data.light}<p class="hint">{t('today.light')}</p>{/if}
						<ol class="week">
							{#each data.week as w, i (w.kind)}
								<li class={{ done: w.done, now: i === current }}>
									<span class="n" aria-hidden="true">{i + 1}</span>
									<span class="what">
										<strong>{t(k(`week.${w.kind}`))}</strong>
										<small>
											{#if w.kind === 'learn'}{w.title ?? t('week.noLesson')}
											{:else if w.kind === 'build'}{w.title ?? t('week.noCard')}
											{:else if w.kind === 'show'}{w.done && w.reader ? t('week.approved', { name: w.reader }) : t('week.showHint')}
											{:else}{w.done ? t('week.explained') : t('week.explainHint')}{/if}
										</small>
									</span>
									{#if w.done}<span class="tick" role="img" aria-label={t('week.done')}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>{/if}
								</li>
							{/each}
						</ol>
					</section>
				{/if}
			</div>
			<div>
				{#if data.goal}
					<section class="goal" aria-labelledby="goal-title">
						<div class="row">
							<h2 id="goal-title">{t('today.crewGoal')}</h2>
							<strong>{t('today.shippedOf', { n: data.goal.shipped, of: data.goal.target })}</strong>
						</div>
						<div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={data.goal.target} aria-valuenow={data.goal.shipped}>
							<span style:inline-size="{Math.min(100, (100 * data.goal.shipped) / Math.max(1, data.goal.target))}%"></span>
						</div>
						<p dir="auto">{data.goal.goal}</p>
						<small>{t('today.goalEnds', { crew: data.crewName, day: day(data.goal.endsOn) })}</small>
					</section>
				{/if}
				{#if data.askPush && data.pushKey}<AskPush key={data.pushKey} requestId={data.requestId} />{/if}
			</div>
		</div>
	{/if}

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
					{#each data.myCards as c (c.key)}
						<label class="check"><input type="checkbox" name="handOver" value={c.key} /> <span dir="ltr">{c.key}</span> <span dir="auto">{c.title}</span></label>
					{/each}
				</fieldset>
			{/if}
			<Button type="submit" tone="main" wide>{t('today.pauseGo')}</Button>
		</form>
	</Sheet>
{/if}
</div>

<style>
	.pair-time h2 {
		font-size: var(--t-md, 17px);
	}
	.pair-time.today {
		background: var(--member-weak);
	}
	.pair-time.today h2 {
		font-size: var(--t-lg, 20px);
		margin-bottom: 12px;
	}
	.page {
		max-inline-size: 64rem;
		margin-inline: auto;
	}
	/* Now: a yellow card on the ground, the one thing to do in black. */
	.hero {
		position: relative;
		overflow: hidden;
		margin: 10px 10px 0;
		padding: 22px 20px 20px;
		background: var(--guide);
		color: var(--on-guide);
		border-radius: var(--r-hero);
		isolation: isolate;
	}
	.hero::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block-start: -90px;
		inset-inline-end: -70px;
		inline-size: 240px;
		block-size: 240px;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgb(255 255 255 / 0.45), transparent);
	}
	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
	}
	.eyebrow {
		margin: 0;
		font-size: 14px;
		font-weight: 500;
		opacity: 0.8;
	}
	h1 {
		margin: 2px 0 0;
		font-family: var(--font-page);
		font-size: var(--t-3xl);
		line-height: 1.05;
	}
	.pause {
		min-height: 40px;
		padding: 6px 16px;
		border: 0;
		border-radius: var(--r-pill);
		background: rgb(255 255 255 / 0.7);
		color: var(--on-guide);
		font: 600 15px var(--font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition: background var(--fast) var(--ease);
	}
	.pause:hover {
		background: #ffffff;
	}
	.say {
		margin: 16px 0 0;
		font-family: var(--font-page);
		font-weight: 700;
		font-size: var(--t-2xl);
		line-height: 1.22;
		max-inline-size: 30ch;
		text-wrap: balance;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block-start: 20px;
	}
	.go :global(.btn) {
		min-height: 52px;
	}
	/* On yellow the main button is black, day and night. */
	.go :global(.btn.main) {
		background: #16150f;
		color: #ffffff;
	}
	.go :global(.btn.edge) {
		background: rgb(255 255 255 / 0.7);
		color: #16150f;
		border-color: transparent;
		box-shadow: none;
	}
	.go :global(.btn.main) {
		flex: 1 1 12rem;
	}
	.error {
		margin: 12px var(--gutter) 0;
		color: var(--live);
	}
	.cols {
		display: grid;
		gap: 0;
	}
	/* Each part of the day is a white card on the ground. */
	.block {
		margin: 12px 10px 0;
		padding: 18px 16px 8px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	h2 {
		font-size: var(--t-xl);
		margin: 0 0 8px;
	}
	.row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 10px;
	}
	.hint {
		color: var(--muted);
		margin: 0 0 6px;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.week li {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 12px 8px;
		margin-inline: -8px;
		border-block-start: 1px solid var(--rule);
	}
	.week li:first-child,
	.week li.now,
	.week li.now + li {
		border-block-start-color: transparent;
	}
	.week li.now {
		background: var(--guide-weak);
		border-radius: 14px;
	}
	.n {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 34px;
		block-size: 34px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--paper);
		font-weight: 600;
		font-size: 15px;
	}
	.week li:not(.done):not(.now) .n {
		background: var(--paper);
		color: var(--muted);
		box-shadow: inset 0 0 0 1.5px var(--rule-strong);
	}
	.week li.now .n {
		background: var(--guide);
		color: var(--on-guide);
		box-shadow: inset 0 0 0 1.5px var(--on-guide);
	}
	.what {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.what strong {
		font-size: 17px;
		font-weight: 600;
	}
	small {
		color: var(--muted);
		font-size: 15px;
	}
	.tick {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 26px;
		block-size: 26px;
		border-radius: 50%;
		background: var(--sunk);
		color: var(--ink);
	}
	.goal {
		margin: 12px 10px 0;
		padding: 18px 18px 16px;
		border-radius: var(--r-card);
		background: var(--member-weak);
		color: var(--ink);
	}
	.goal h2 {
		margin: 0;
		font-size: 18px;
	}
	.bar {
		block-size: 10px;
		margin-block: 12px;
		border-radius: var(--r-pill);
		background: var(--paper);
		overflow: hidden;
	}
	.bar span {
		display: block;
		block-size: 100%;
		background: var(--member);
		border-radius: 6px;
	}
	.goal p {
		margin: 0 0 4px;
		font-size: 17px;
	}
	.notices ul li a {
		display: block;
		padding-block: 12px;
		border-block-start: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
	}
	.notices ul li a:hover {
		text-decoration: underline;
	}
	.link {
		background: none;
		border: 0;
		color: var(--member);
		text-decoration: underline;
		min-height: var(--tap);
		font: inherit;
	}
	.paused {
		margin: 12px 10px 0;
		padding: 22px 20px 24px;
		background: var(--ink);
		color: var(--paper);
		border-radius: var(--r-hero);
	}
	.paused h2 {
		font-family: var(--font-page);
		font-size: 30px;
		line-height: 1.15;
		margin: 0 0 10px;
	}
	.paused p {
		margin: 0;
		font-size: 18px;
	}
	.quiet li > a,
	.quiet li.missed {
		display: flex;
		gap: 14px;
		align-items: flex-start;
		padding-block: 14px;
		border-block-start: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
	}
	.quiet span:not(.ico) {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.ico {
		flex: none;
		inline-size: 28px;
		font-size: 22px;
		text-align: center;
	}
	.hand {
		margin-block: 14px;
	}
	.hand p {
		margin: 0 0 8px;
		color: var(--muted);
	}
	.pausing {
		display: grid;
		gap: 14px;
	}
	.pausing p {
		margin: 0;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: var(--tap);
	}
	.check input {
		inline-size: 22px;
		block-size: 22px;
	}
	.field {
		display: grid;
		gap: 6px;
	}

	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
	}
	legend {
		font-weight: 600;
		margin-block-end: 4px;
	}
	@media (min-width: 760px) {
		.hero {
			margin: 28px var(--gutter) 0;
			padding: 30px 32px 30px;
		}
		.hero::after {
			inline-size: 420px;
			block-size: 420px;
			inset-block-start: -160px;
		}
		h1 {
			font-size: var(--t-4xl);
		}
		.say {
			font-size: var(--t-3xl);
		}
		.go :global(.btn.main) {
			flex: 0 1 auto;
			min-inline-size: 14rem;
		}
		.paused {
			margin: 16px var(--gutter) 0;
			padding: 24px 32px;
		}
		.cols {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			gap: 16px;
			padding-inline: var(--gutter);
			align-items: start;
		}
		.block,
		.goal {
			margin: 16px 0 0;
			padding: 22px 24px 12px;
		}
		.goal {
			padding-block-end: 20px;
		}
	}
</style>
