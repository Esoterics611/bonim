<!-- Today: one thing to do, the week, the crew goal, Pause. design/Today.png, design/TodayPaused.png -->
<script lang="ts">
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

<PlaceTitle title={t('nav.today')} />

{#if !data.seat}
	<header class="hero">
		<p class="eyebrow">{t('today.eyebrow')}</p>
		<h1>{t('today.title')}</h1>
	</header>
	<State kind="empty" text={t('today.empty')} />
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
									{#if w.done}<span class="tick" aria-label={t('week.done')}>✓</span>{/if}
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

<style>
	.hero {
		padding: 22px 20px 24px;
		background: var(--guide);
		color: var(--on-guide);
	}
	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
	}
	.eyebrow {
		margin: 0;
		font-size: 15px;
	}
	h1 {
		margin: 2px 0 0;
		font-family: var(--font-page);
		font-size: 34px;
		line-height: 1.05;
	}
	.pause {
		min-height: var(--tap);
		padding: 8px 18px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font: 600 16px var(--font-ui);
		white-space: nowrap;
	}
	.say {
		margin: 18px 0 0;
		font-family: var(--font-page);
		font-weight: 700;
		font-size: 27px;
		line-height: 1.2;
		max-inline-size: 30ch;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block-start: 18px;
	}
	.go :global(.btn.main) {
		flex: 1 1 12rem;
	}
	.error {
		margin: 12px 20px 0;
		color: var(--live);
	}
	.cols {
		display: grid;
		gap: 4px;
	}
	.block {
		padding: 18px 20px 6px;
	}
	h2 {
		font-size: 20px;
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
		padding-block: 14px;
		border-block-start: 1px solid var(--rule);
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
	}
	.week li:not(.done):not(.now) .n {
		background: var(--paper);
		color: var(--ink);
		border: var(--line) solid var(--rule);
	}
	.week li.now .n {
		background: var(--guide);
		color: var(--on-guide);
		border: var(--line) solid var(--ink);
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
	}
	small {
		color: var(--muted);
		font-size: 15px;
	}
	.tick {
		font-size: 20px;
	}
	.goal {
		margin: 18px 20px;
		padding: 18px 20px;
		border-radius: var(--r-card);
		background: var(--member-weak);
	}
	.goal h2 {
		margin: 0;
		font-size: 18px;
	}
	.bar {
		block-size: 12px;
		margin-block: 12px;
		border-radius: 6px;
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
		padding: 22px 20px 24px;
		background: var(--ink);
		color: var(--paper);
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
	.field input {
		min-height: var(--tap);
		padding: 0 10px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		font: inherit;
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
			margin: 18px 30px 0;
			padding: 26px 30px 28px;
			border-radius: var(--r-card);
		}
		h1 {
			font-size: 44px;
		}
		.say {
			font-size: 34px;
		}
		.go :global(.btn.main) {
			flex: 0 1 auto;
			min-inline-size: 14rem;
		}
		.paused {
			margin: 12px 30px 0;
			border-radius: var(--r-card);
			padding: 24px 30px;
		}
		.cols {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			gap: 24px;
			padding-inline: 10px;
			max-inline-size: 1180px;
		}
		.goal {
			margin-inline: 20px;
		}
	}
</style>
