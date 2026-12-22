<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/ui/Button.svelte';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data } = $props();

	const lessonsIn = (g: (typeof data.groups)[number]) => g.weeks.flatMap((w) => w.lessons);
	const day = (iso: string) =>
		new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
</script>

{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}

<PlaceTitle title={t('nav.learn')} />
<div class="page">
{#if data.groups.length === 0}
	<PlaceHeader eyebrow={t('learn.eyebrow')} title={t('learn.title')} />
	<State kind="empty" text={t('learn.empty')} action={page.data.me?.owner ? toDesk : undefined} />
{:else}
	<PlaceHeader eyebrow={t('learn.eyebrow')} title={t('learn.titleSome')} />
	{#snippet lessonRow(l: (typeof data.groups)[number]['weeks'][number]['lessons'][number], opensOn: string)}
	<span class="n" aria-hidden="true">
		{#if l.done}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{:else}{l.n}{/if}
	</span>
	<span class="words">
		<span class="title" dir="auto">{l.title}</span>
		{#if l.ship}<span class="ship">{t('learn.ship', { ship: '' })}<bdi>{l.ship}</bdi></span>{/if}
		<span class="status">
			{#if !l.href}
				<Chip>{t('learn.notWritten')}</Chip>
			{:else if l.done}
				<Chip tone="done">{t('learn.done')}</Chip>
			{:else if l.open}
				<Chip tone="guide">{t('learn.open')}</Chip>
			{:else}
				<Chip>{t('learn.opensOn', { date: day(opensOn) })}</Chip>
			{/if}
		</span>
	</span>
{/snippet}

	{#each data.groups as g (g.cohort.id + g.course.id)}
		<!-- With many courses, only the ones I am in stand open. -->
		<details class="course" open={data.groups.length < 4 || lessonsIn(g).some((l) => l.done || l.resume)}>
			<summary>
				<span class="cohort">{g.cohort.name}</span>
				<h2 id="c-{g.cohort.id}-{g.course.id}" dir="auto">{g.course.title}</h2>
				<span class="cohort">{t('learn.size', { n: lessonsIn(g).length, done: lessonsIn(g).filter((l) => l.done).length })}</span>
			</summary>
			{#each g.weeks as w (w.n)}
				<h3 class="over">{w.n ? t('learn.week', { n: w.n }) : t('read.shelf')}</h3>
				<ol class="lessons surface">
					{#each w.lessons as l (l.n)}
						<li class={{ open: l.open, done: l.done }} data-lesson={l.n}>
							{#if l.href && (l.open || g.guide)}
								<a class="row" href={l.href}>
									{@render lessonRow(l, w.opensOn)}
									<svg class="chev" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>
								</a>
							{:else}
								<div class="row">{@render lessonRow(l, w.opensOn)}</div>
							{/if}
						</li>
					{/each}
				</ol>
			{/each}
			<!-- The course ends in each member's own חיבור (phase 12). -->
			<div class="finale">
				<span class="star" aria-hidden="true">✦</span>
				<div class="fwords">
					<b>{t('learn.finale')}</b>
					<span>{t('learn.finaleSub')}</span>
				</div>
				{#if g.member}<Button href="/me/work?c={g.cohort.id}">{t('me.workOpen')}</Button>{/if}
			</div>
			{#if g.library.length}
				<h3 class="over">{t('learn.library')}</h3>
				<ul class="library">
					{#each g.library as w (w.link)}
						<li><a class="surface" href="/w/{w.link}"><b dir="auto">{w.title}</b><span>{w.author} · {t('learn.chapters', { n: w.chapters })}</span></a></li>
					{/each}
				</ul>
			{/if}
		</details>
	{/each}
{/if}
</div>

<style>
	.page {
		max-inline-size: var(--col);
		margin-inline: auto;
	}
	.course {
		padding: 0 var(--gutter);
	}
	summary {
		position: relative;
		display: grid;
		gap: 2px;
		padding-block: 14px;
		padding-inline-end: 40px;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '';
		position: absolute;
		inset-inline-end: 12px;
		inset-block-start: calc(50% - 8px);
		inline-size: 11px;
		block-size: 11px;
		border: solid currentcolor;
		border-width: 0 3px 3px 0;
		rotate: 45deg;
	}
	[open] > summary::after {
		rotate: -135deg;
		translate: 0 5px;
	}
	summary:focus-visible {
		outline: 3px solid var(--ink);
		border-radius: 14px;
	}
	summary h2 {
		text-align: start;
	}
	.cohort {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}
	h2 {
		font-size: var(--t-2xl);
		line-height: 1.12;
		margin-block-end: 6px;
	}
	h3.over {
		margin: 22px 4px 8px;
	}
	.lessons {
		list-style: none;
		margin: 0;
		padding: 4px;
	}
	li + li {
		box-shadow: 0 -1px 0 var(--rule);
	}
	.row {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 14px 12px;
		border-radius: 14px;
		color: inherit;
		text-decoration: none;
		transition: background var(--fast) var(--ease);
	}
	a.row:hover {
		background: var(--ground);
	}
	a.row:active {
		background: var(--sunk);
	}
	.n {
		flex: none;
		width: 30px;
		height: 30px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		font-size: 13px;
		font-weight: 600;
		color: var(--muted);
		box-shadow: inset 0 0 0 1.5px var(--rule-strong);
	}
	li.open .n {
		background: var(--guide);
		color: var(--on-guide);
		box-shadow: none;
	}
	li.done .n {
		background: var(--ink);
		color: var(--paper);
		box-shadow: none;
	}
	.words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 3px;
	}
	.title {
		font-family: var(--font-ui);
		font-size: 19px;
		font-weight: 700;
		line-height: 1.3;
	}
	div.row .title {
		color: var(--muted);
		font-weight: 400;
	}
	.ship {
		font-size: 14px;
		color: var(--muted);
		line-height: 1.45;
	}
	.status {
		margin-block-start: 6px;
	}
	.chev {
		flex: none;
		align-self: center;
		color: var(--muted);
	}
	:global([dir='rtl']) .chev {
		transform: scaleX(-1);
	}
	.finale {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 14px;
		margin-block-start: 22px;
		padding: 18px;
		background: var(--guide);
		color: var(--on-guide);
		border-radius: var(--r-card);
	}
	.star {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 40px;
		block-size: 40px;
		border-radius: 50%;
		background: var(--on-guide);
		color: var(--guide);
		font-size: 18px;
	}
	.fwords {
		flex: 1 1 12rem;
		display: grid;
		gap: 2px;
	}
	.fwords b {
		font-family: var(--font-ui);
		font-size: 19px;
	}
	.fwords span {
		font-size: 14px;
		opacity: 0.85;
	}
	.finale :global(.btn) {
		background: rgb(255 255 255 / 0.75);
		color: #15131f;
		border-color: transparent;
		box-shadow: none;
	}
	.library {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 8px;
	}
	.library a {
		display: grid;
		gap: 2px;
		padding: 14px 16px;
		color: inherit;
		text-decoration: none;
		transition: box-shadow var(--fast) var(--ease);
	}
	.library a:hover {
		box-shadow: var(--sh-2);
	}
	.library b {
		font-family: var(--font-ui);
		font-size: 19px;
	}
	.library span {
		color: var(--muted);
		font-size: 14px;
	}
</style>
