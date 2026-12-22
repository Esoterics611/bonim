<!-- Home on a computer: design/path/desktop.png -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { PageProps } from './$types';
	import PathAcross from '#lib/app/path/PathAcross.svelte';
	import Goal from '#lib/app/path/Goal.svelte';
	import Groups from './Groups.svelte';
	import Quiet from './Quiet.svelte';
	import Top from '#lib/app/path/Top.svelte';
	import { inWords, titleOf } from '#lib/app/path/words.ts';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';

	type Data = Extract<PageProps['data'], { stops: unknown }>;
	let { data, zone, kind, pause, back, seen, problems, today }: { data: Data; zone?: string; kind: string; pause: Snippet; back: Snippet; seen: Snippet; problems: Snippet; today: Snippet } = $props();
	const k = (s: string) => s as Key;
	const stops = $derived(inWords(data.stops, zone));
	const now = $derived(data.stops.find((s) => s.state === 'now')!);
	const ahead = $derived(data.stops.find((s) => s.state === 'next' && s.kind === 'workshop'));
	/** 0 is Sunday (3 January 2027 was a Sunday). */
	const dayName = (d: number) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 3 + d))).replace(/^יום /, '');
	const sub = $derived([now.act === 'try' && ahead?.missing === 1 && ahead.of === now.of ? t('path.thenOpens') : '', data.faces.length ? t('path.alsoNames', { names: data.faces.join(', ') }) : ''].filter(Boolean).join(' '));
	const news = $derived(data.away ? undefined : data.notices[0]);
</script>

<div class="wide">
	<Top title={t('path.of', { name: data.greeting.name })} inNow={data.inNow} desk={data.seat.guide}>
		{#if data.week}<span>{t('path.weekOf', data.week)}</span>{/if}
		{#if data.partner}
			<span class="legend"><svg width="44" height="8" aria-hidden="true"><path d="M3 4H42" /></svg>{t('path.of', { name: data.partner.name })}</span>
		{/if}
		{#if !data.seat.guide}
			<a class="turn" href="/path/bend">{t(data.oneLeft ? 'path.otherTry' : 'path.bend')}</a>
			{#if !data.away}{@render pause()}{/if}
		{/if}
	</Top>
	<Groups groups={data.groups} requestId={data.requestId} />
	<div class="said">{@render problems()}{#if data.crew?.goal && !data.away}<Goal crew={data.crew.name} href={data.crew.href} goal={data.crew.goal} />{/if}
		{@render today()}</div>

	<PathAcross {stops} bands={data.bands} theirs={data.partner?.stops} away={data.away} first={data.first} />

	<div class="cards">
		{#if data.away}
			<section class="waits">
				<h2>{t('path.waits')}</h2>
				<p>{t('path.waitsSub')} {data.partner ? t('today.whenBackPartner', { name: data.partner.name }) : t('today.whenBackAlone')}</p>
				{@render back()}
			</section>
			<section class="list"><h2>{t('today.quiet')}</h2><Quiet {data} /></section>
		{:else}
			<section style:--f="var(--f-{now.field})" style:--on="var(--f-{now.field}-on)">
				<p class="kind">{kind}</p>
				<h2 dir="auto">{titleOf(now)}</h2>
				<p>{sub}</p>
				{#if now.act !== 'rest'}<a class="go" href={now.href}>{t(k(`path.go.${now.act}`))}</a>{/if}
			</section>
			{#if data.partner?.meet}
				{const w = $derived(data.partner.weekly)}
				<section class="meet">
					<p class="kind">{t('path.meet')}</p>
					<h2 dir="auto">{t('path.meetTitle', { them: data.partner.name, me: data.greeting.name })}</h2>
					<p>{w ? t('path.meetAt', { title: data.partner.meet, day: dayName(w.day), time: w.time }) : t('path.meetNoTime', { title: data.partner.meet })}</p>
					<a class="go" href="/here#partner-title">{t(w ? 'path.meetOther' : 'path.meetSet')}</a>
				</section>
			{/if}
			{#if news}
				<section class="news">
					<p class="kind">{t('path.news')}</p>
					<h2 dir="auto">{t(k(news.text), news.vars)}</h2>
					<p>{#if data.notices.length > 1}{t('path.more', { n: data.notices.length - 1 })}{/if}</p>
					<div><a class="go" href={news.href}>{t('path.newsOpen')}</a>{@render seen()}</div>
				</section>
			{/if}
		{/if}
	</div>
</div>

<style>
	.wide {
		min-block-size: 100dvh;
		background: var(--p-ground);
		color: var(--p-ink);
	}
	.said {
		display: grid;
		padding-inline: 12px;
	}
	h2 {
		font-family: var(--font-ui);
		font-weight: 900;
		letter-spacing: 0;
	}
	.turn {
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 22px;
		border-radius: 23px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font-size: 16px;
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}
	.legend {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 15px;
	}
	.legend path {
		stroke: var(--p-ink);
		stroke-width: 5;
		stroke-linecap: round;
		stroke-dasharray: 1 9;
	}
	.cards {
		display: flex;
		gap: 18px;
		padding: 28px;
	}
	section {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 6px;
		box-sizing: border-box;
		min-block-size: 216px;
		padding: 22px 24px;
		border-radius: 30px;
		background: var(--f);
		color: var(--on);
	}
	section:first-child {
		flex: 1.25;
	}
	.meet {
		--f: var(--f-code);
		--on: var(--f-code-on);
	}
	.news {
		--f: var(--f-phys-pale);
		--on: var(--p-ink);
	}
	.list {
		--f: var(--p-ground);
		--on: var(--p-ink);
		border: 2px solid var(--p-ink);
	}
	.waits {
		--f: var(--p-card);
		--on: var(--p-ink);
	}
	h2 {
		font-size: 25px;
		line-height: 1.1;
	}
	section p {
		flex: 1;
		margin: 0;
		font-size: 16px;
		line-height: 1.42;
	}
	section .kind {
		flex: none;
		font-size: 15.5px;
		font-weight: 500;
	}
	section div {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.go {
		display: grid;
		place-items: center;
		align-self: flex-start;
		min-block-size: 50px;
		min-inline-size: 132px;
		padding-inline: 24px;
		box-sizing: border-box;
		border-radius: 25px;
		background: #ffffff;
		color: #15131f;
		font-size: 18px;
		font-weight: 700;
		text-decoration: none;
	}
	.meet .go {
		background: #15131f;
		color: #ffffff;
	}
	.news .go {
		background: var(--f-phys);
		color: var(--f-phys-on);
	}
	a:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 25px;
	}
</style>
