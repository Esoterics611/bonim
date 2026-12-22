<!--
	The courses, from inside: where I am in each of mine and every lesson of it, then the others, as
	posters. design/onboarding/6-inside.png. With nothing chosen yet, choosing is the page.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { MyCourse, MyLesson } from '#lib/server/shelf.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Drawing from '#lib/app/courses/Drawing.svelte';
	import Poster from '#lib/app/courses/Poster.svelte';
	import { toneOf } from '#lib/app/courses/tone.ts';

	let { data }: PageProps = $props();
	const ours = $derived(data.more.filter((p) => p.ours));
	const others = $derived(data.more.filter((p) => !p.ours));
	const day = (iso: string) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
	const when = (iso: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' }).format(new Date(iso)).replace(/^יום /, '');
	/** The lesson I am at: the first that is not done. */
	const at = (m: MyCourse) => m.parts.flatMap((p) => p.lessons).find((l) => l.state !== 'done')?.n ?? m.of;
	/** Mine is always in the full colour, whatever its poster is. */
	const look = (m: MyCourse) => toneOf({ ...m.poster, tone: 'full' });
	const here = (p: MyCourse['parts'][number]) => p.lessons.some((l) => l.state === 'now');
</script>

<PlaceTitle title={t('path.place.courses')} />

{#snippet row(l: MyLesson)}
	<li class={l.state}>
		<svelte:element this={l.href ? 'a' : 'span'} class="row" href={l.href ?? undefined}>
			<i aria-hidden="true">{#if l.state === 'done'}<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" /></svg>{/if}</i>
			<span><bdi>{l.n}. {l.title}</bdi>{#if l.state === 'closed'}<small>{t('mine.opens', { date: day(l.opensOn) })}</small>{:else if l.state === 'unwritten'}<small>{t('mine.unwritten')}</small>{/if}</span>
			{#if l.state === 'done' || l.state === 'now'}<em>{t(l.state === 'done' ? 'mine.done' : 'mine.now')}</em>{/if}
		</svelte:element>
	</li>
{/snippet}

<div class="courses">
	{#if data.mine.length}<h1>{t('mine.title')}</h1>
	{:else if ours.length}<h1>{t('mine.choose')}</h1><p class="sub">{t('mine.chooseSub')}</p>
	{:else}<h1>{t('path.place.courses')}</h1><p class="sub">{t('mine.none')}</p>{/if}

	{#each data.mine as m, i (m.cohortId + m.poster.id)}
		<section class={['mine', look(m).class]} style={look(m).style} aria-labelledby="m-{m.cohortId}-{m.poster.id}">
			<div class="card">
				<div class="head">
					<div>
						<h2 id="m-{m.cohortId}-{m.poster.id}"><bdi>{m.poster.title}</bdi></h2>
						<p>{m.guide ? t('see.lessons', { n: m.of }) : m.next || m.done < m.of ? t('mine.at', { n: at(m), of: m.of }) : t('mine.all')}{#if data.groups > 1 && !m.seat}, <bdi>{m.group}</bdi>{/if}{#if m.seat?.next}<br />{t('mine.evening', { date: when(m.seat.next) })}{/if}</p>
					</div>
					<div class="art"><Drawing drawing={m.poster.drawing} /></div>
				</div>
				{#if !m.guide}<div class="bar" aria-hidden="true"><i style:inline-size="{Math.max(3, (100 * m.done) / m.of)}%"></i></div>{/if}
				<div class="buttons">{#if m.next}<a class="main" href={m.next}>{t('mine.next')}</a>{/if}{#if m.seat}<a href="/g/{m.seat.id}">{t('mine.group')}</a>{:else}<a href="/c/{m.poster.id}">{t('mine.about')}</a>{/if}</div>
			</div>
			<details class="whole" open={i === 0}>
				<summary><b>{t('mine.whole')}</b><span>{t('see.lessons', { n: m.of })}</span></summary>
				{#each m.parts as p (p.id)}
					<details class="part" open={here(p) || m.parts.length === 1 || p.lessons.length === 1}>
						<summary><bdi>{p.title}</bdi><span>{m.guide ? p.lessons.length : `${p.lessons.filter((l) => l.state === 'done').length}/${p.lessons.length}`}</span></summary>
						<ol>{#each p.lessons as l (l.n)}{@render row(l)}{/each}</ol>
					</details>
				{/each}
				{#if m.shelf.length}<p class="look">{t('mine.lookUp')}</p><ol class="loose">{#each m.shelf as l (l.n)}{@render row(l)}{/each}</ol>{/if}
				{#if m.library.length}<p class="look">{t('learn.library')}</p><ul class="library">{#each m.library as w (w.link)}<li><a href="/w/{w.link}"><b dir="auto">{w.title}</b> <span>{w.author}</span></a></li>{/each}</ul>{/if}
			</details>
		</section>
	{/each}

	{#if ours.length}
		<section aria-labelledby="more-h">
			{#if data.mine.length}<h2 id="more-h">{t('mine.more')}</h2><p class="sub">{t('mine.moreHint')}</p>{:else}<h2 id="more-h" class="hidden">{t('mine.choose')}</h2>{/if}
			<ul class={['posters', { two: data.mine.length > 0 }]}>{#each ours as c (c.id)}<li><Poster {c} href="/c/{c.id}" small={data.mine.length > 0} /></li>{/each}</ul>
		</section>
	{/if}
	{#if others.length}
		<section aria-labelledby="others-h">
			<h2 id="others-h">{t(others.some((c) => c.next) ? 'mine.join' : 'mine.outside')}</h2>
			<ul class="posters two">{#each others as c (c.id)}<li><Poster {c} href="/c/{c.id}" small next={c.next} mine={c.waits} /></li>{/each}</ul>
		</section>
	{/if}
</div>

<style>
	:global(body):has(.courses) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.courses {
		max-inline-size: 660px;
		margin-inline: auto;
		padding: max(26px, env(safe-area-inset-top)) 16px 24px;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	h1 {
		margin: 0 8px;
		font: 900 36px/1.08 var(--font-ui);
	}
	.sub {
		margin: 6px 8px 0;
	}
	section {
		margin-block-start: 18px;
	}
	section > h2 {
		margin: 34px 8px 0;
		font: 900 24px/1.1 var(--font-ui);
	}
	.hidden {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.card {
		padding: 20px;
		border-radius: 28px;
		background: var(--bg);
		color: var(--fg);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
	}
	.head h2 {
		font: 700 21px/1.18 var(--font-ui);
	}
	.head p {
		margin: 4px 0 0;
	}
	.art {
		flex: none;
		inline-size: 98px;
	}
	.bar {
		block-size: 10px;
		margin-block-start: 16px;
		border-radius: 5px;
		background: var(--quiet);
	}
	.bar i {
		display: block;
		block-size: 100%;
		border-radius: 5px;
		background: var(--fg);
	}
	.buttons {
		margin-block-start: 16px;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 10px;
	}
	.buttons a {
		display: grid;
		place-items: center;
		min-block-size: 50px;
		border-radius: 25px;
		background: var(--quiet);
		font-weight: 700;
		text-decoration: none;
	}
	.buttons .main {
		background: var(--fg);
		color: var(--bg);
	}
	summary {
		display: flex;
		align-items: center;
		gap: 10px;
		min-block-size: 48px;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '';
		flex: none;
		inline-size: 8px;
		block-size: 8px;
		margin-inline: 6px;
		border: solid currentcolor;
		border-width: 0 2.5px 2.5px 0;
		rotate: 45deg;
		translate: 0 -2px;
	}
	details[open] > summary::after {
		rotate: -135deg;
		translate: 0 2px;
	}
	summary span {
		margin-inline-start: auto;
		color: var(--muted);
		font-size: 15.5px;
		font-variant-numeric: tabular-nums;
	}
	.whole {
		padding: 6px 8px 0;
	}
	.whole > summary {
		font-size: 19px;
	}
	.part > summary {
		font-weight: 500;
	}
	ol,
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 14px;
		min-block-size: 52px;
		padding-block: 4px;
		color: inherit;
		font-weight: 500;
		line-height: 1.25;
		text-decoration: none;
	}
	.row i {
		position: relative;
		z-index: 1;
		flex: none;
		box-sizing: border-box;
		inline-size: 26px;
		block-size: 26px;
		border: 4px solid var(--f);
		border-radius: 50%;
		background: var(--p-ground);
	}
	.row > span {
		flex: 1;
	}
	.row small {
		display: block;
		color: var(--muted);
		font-size: 14.5px;
		font-weight: 400;
	}
	.row em {
		color: var(--muted);
		font-size: 14.5px;
		font-style: normal;
		font-weight: 500;
	}
	/* The line between them, as on the path. */
	ol:not(.loose) li + li .row::before {
		content: '';
		position: absolute;
		inset-block: -50% 50%;
		inset-inline-start: 7px;
		inline-size: 12px;
		background: var(--pale);
	}
	.done i {
		background: var(--f);
	}
	.done svg {
		display: block;
		fill: none;
		stroke: var(--on);
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.now .row {
		font-weight: 700;
	}
	.now i {
		border-color: var(--guide);
		background: var(--guide);
	}
	.now em {
		padding: 3px 12px;
		border-radius: 14px;
		background: var(--guide);
		color: var(--on-guide);
		font-weight: 700;
	}
	:is(.closed, .unwritten) i {
		border-color: var(--rule-strong);
		border-style: dashed;
		border-width: 3px;
	}
	.look {
		margin: 14px 0 0;
		color: var(--muted);
		font-weight: 500;
	}
	.library a {
		display: block;
		padding-block: 10px;
		color: inherit;
	}
	.posters {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
		gap: 12px;
		margin-block-start: 14px;
	}
	.two {
		grid-template-columns: repeat(auto-fill, minmax(158px, 1fr));
		gap: 10px;
	}
	.posters li {
		display: grid;
	}
	:is(a, summary):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 20px;
	}
</style>
