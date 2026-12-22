<!--
	A course: its question, what will be in hand, the whole way by name, and one section to read now.
	design/onboarding/2-course.png. Open to anyone. The one button joins, chooses or goes on.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import GroupRow from '#lib/app/courses/GroupRow.svelte';
	import Drawing from '#lib/app/courses/Drawing.svelte';
	import { toneOf } from '#lib/app/courses/tone.ts';

	let { data, form }: PageProps = $props();
	const v = $derived(data.view);
	const c = $derived(v.poster);
	const tone = $derived(toneOf(c));
	const free = $derived(data.groups.filter((g) => g.left));
	const count = (n: number) => (n === 1 ? t('see.lesson1') : t('see.lessons', { n }));

	async function share() {
		const what = { title: c.title, text: c.question, url: location.origin + location.pathname };
		if (navigator.share) return void navigator.share(what).catch(() => {});
		await navigator.clipboard.writeText(what.url);
		toast(t('see.copied'));
	}
</script>

<svelte:head>
	<meta name="description" content={v.about} />
	<meta property="og:title" content={c.question} />
	<meta property="og:description" content="{c.title}. {v.about}" />
</svelte:head>
<PlaceTitle title={c.title} />

{#snippet button()}
	{#if data.way === 'choose'}
		<form method="POST" action="?/choose"><input type="hidden" name="requestId" value={data.requestId} /><button class="go">{t('see.choose')}</button></form>
	{:else if data.way === 'go'}<a class="go" href="/courses">{t('see.goOn')}</a>
	{:else if data.way === 'groups'}<a class="go" href={free.length === 1 ? `/g/${free[0].id}` : '#groups'}>{t(free.length === 1 ? 'group.see' : 'group.choose')}</a>
	{:else}<a class="go" href="/c/{c.id}/wait">{t('wait.go')}</a>{/if}
{/snippet}

<div class={['course', tone.class]} style={tone.style}>
	<header>
		<div class="top"><a href={data.signedIn ? '/courses' : '/'}>{t('see.all')}</a><button type="button" onclick={share}>{t('see.share')}</button></div>
		<Drawing drawing={c.drawing} />
		<h1>{c.question}</h1>
		{#if c.question !== c.title}<p class="title"><bdi>{c.title}</bdi></p>{/if}
		<div class={['beside', { inside: data.signedIn }]}>{@render button()}</div>
	</header>

	<div class="body">
		{#if form && 'error' in form}<p role="alert">{form.error}</p>{/if}
		{#if data.oldLink}<p class="note" role="status">{t(data.groups.length ? 'group.oldLinkGroups' : 'group.oldLink')}</p>{/if}
		<p class="about" dir="auto">{v.about}</p>
		<ul class="facts">
			<li><b>{c.weeks}</b>{t('see.weeksWord')}</li>
			{#if v.hours}<li><b dir="ltr">{v.hours}</b>{t('see.hours')}</li>{:else if v.minutes}<li><b>{v.minutes}</b>{t('see.minutes')}</li>{:else}<li><b>{v.lessons}</b>{t('see.lessonsWord')}</li>{/if}
			<li><b>{c.english ? 'EN' : 'עב'}</b>{t(c.english ? 'see.readEnglish' : 'see.readHebrew')}</li>
		</ul>
		<p class="needs">{t('see.load')}</p>
		{#if v.needs}<p class="needs"><b>{t('see.needs')}</b> {v.needs}</p>{/if}

		{#if v.hold}
			<section aria-labelledby="hold-h">
				<h2 id="hold-h">{t('see.hold')}</h2>
				<div class="hold">
					<svg viewBox="0 0 120 150" aria-hidden="true"><rect x="2" y="2" width="116" height="146" rx="8" class="sheet" /><rect x="16" y="18" width="62" height="8" rx="4" class="a" /><rect x="16" y="34" width="86" height="5" rx="2.5" class="b" /><rect x="16" y="45" width="78" height="5" rx="2.5" class="b" /><rect x="18" y="98" width="16" height="32" class="a" /><rect x="42" y="82" width="16" height="48" class="a" /><rect x="66" y="66" width="16" height="64" class="a" /><rect x="90" y="90" width="12" height="40" class="c" /></svg>
					<div><b>{v.hold}</b>{#if v.holdLine}<p>{v.holdLine}</p>{/if}</div>
				</div>
			</section>
		{/if}

		{#if v.open}
			<section class="open" aria-labelledby="open-h">
				<h2 id="open-h">{t(data.signedIn ? 'see.tasteIn' : 'see.taste')}</h2>
				<p><small><bdi>{v.open.lesson}</bdi></small><bdi>{v.open.title}</bdi></p>
				<a href="/c/{c.id}/read">{v.open.minutes === 1 ? t('see.read1') : t('see.read', { n: v.open.minutes })}</a>
			</section>
		{/if}

		<section aria-labelledby="way-h">
			<h2 id="way-h">{t('see.way')}</h2>
			<ol class="way">
				{#each v.parts as p (p.id)}
					<li class={{ lab: p.lab }}>
						<details>
							<summary><b><bdi>{p.title}</bdi></b>{#if p.line}<span>{p.line}</span>{/if}<i>{count(p.lessons.length)}</i></summary>
							<ol class="names">{#each p.lessons as l (l.n)}<li><bdi>{l.n}. {l.title}</bdi></li>{/each}</ol>
						</details>
					</li>
				{/each}
			</ol>
		</section>

		{#if data.way !== 'go' && (data.groups.length || data.way === 'wait')}
			<section id="groups" aria-labelledby="groups-h">
				<h2 id="groups-h">{t(data.groups.length ? 'group.list' : 'wait.none')}</h2>
				<ul class="groups">
					{#each data.groups as g, i (g.id)}<li><GroupRow {g} mark={i === 0 && g.left > 0} /></li>{/each}
					<li><a class="hours" href="/c/{c.id}/wait"><b>{t(data.groups.length ? 'wait.noHour' : 'wait.first')}</b><span>{t('wait.leave')}{#if data.waiting > 2}{' '}{t('wait.count', { n: data.waiting })}{/if}</span></a></li>
				</ul>
			</section>
		{/if}

		{#if v.works.length}
			<section aria-labelledby="works-h">
				<h2 id="works-h">{t('see.works')}</h2>
				<ul class="works">{#each v.works as w (w.link)}<li><a href="/w/{w.link}"><b dir="auto">{w.title}</b><span>{t('night.madeBy', { name: w.author })}</span></a></li>{/each}</ul>
			</section>
		{/if}
	</div>
	{#if !data.signedIn}<div class="bottom">{@render button()}</div>{/if}
</div>

<style>
	:global(body):has(.course) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.course {
		color: var(--p-ink);
		background: var(--p-ground);
		font: 400 17.5px/1.45 var(--font-ui);
	}
	header {
		padding: max(20px, env(safe-area-inset-top)) 24px 26px;
		border-radius: 0 0 30px 30px;
		background: var(--bg);
		color: var(--fg);
	}
	header :global(svg) {
		max-inline-size: 460px;
		margin-inline: auto;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.top :is(a, button) {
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
		background: var(--quiet);
	}
	h1 {
		font: 900 40px/1.05 var(--font-ui);
		text-wrap: balance;
	}
	.title {
		margin: 10px 0 0;
		font-size: 18px;
		font-weight: 500;
	}
	/* Inside, the button stands with the question: choosing is what the page is for. */
	.beside {
		display: none;
		margin-block-start: 22px;
	}
	.beside.inside {
		display: block;
	}
	.beside .go {
		background: var(--fg);
		color: var(--bg);
	}
	.body {
		max-inline-size: 660px;
		margin-inline: auto;
		padding: 22px 24px 40px;
	}
	.about {
		margin: 0;
	}
	.facts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		margin: 20px 0 14px;
		padding: 0;
		list-style: none;
	}
	.facts li {
		padding: 13px 8px;
		border-radius: 20px;
		background: var(--p-card);
		font-size: 14.5px;
		line-height: 1.25;
		text-align: center;
	}
	.facts b {
		display: block;
		margin-block-end: 2px;
		font-size: 26px;
		font-weight: 900;
		line-height: 1.1;
	}
	.needs {
		margin: 0 0 8px;
		font-size: 16px;
	}
	section {
		margin-block-start: 34px;
	}
	h2 {
		margin: 0 0 12px;
		font: 900 25px/1.1 var(--font-ui);
	}
	.hold {
		display: flex;
		align-items: center;
		gap: 18px;
	}
	.hold svg {
		flex: none;
		inline-size: 104px;
	}
	.sheet {
		fill: var(--p-ground);
		stroke: var(--p-ink);
		stroke-width: 2.5;
	}
	.a {
		fill: var(--f);
	}
	.b {
		fill: var(--pale);
	}
	.c {
		fill: #ffb300;
	}
	.hold b {
		font-size: 19px;
		line-height: 1.2;
	}
	.hold p {
		margin: 4px 0 0;
	}
	.open {
		padding: 20px 22px 22px;
		border-radius: 26px;
		background: #ffb300;
		color: #15131f;
	}
	.open h2 {
		margin: 0;
		font: 500 16px var(--font-ui);
	}
	.open p {
		margin: 4px 0 14px;
		font-size: 23px;
		font-weight: 900;
		line-height: 1.12;
		text-wrap: balance;
	}
	.open small {
		display: block;
		margin-block-end: 3px;
		font-size: 16.5px;
		font-weight: 500;
		line-height: 1.25;
	}
	.open a {
		display: grid;
		place-items: center;
		min-block-size: 50px;
		border-radius: 25px;
		background: #ffffff;
		font-size: 17px;
		font-weight: 700;
		text-decoration: none;
	}
	/* The way: a capsule for each part, as on the path. */
	.way {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.way > li {
		position: relative;
		padding-inline-start: 56px;
		padding-block-end: 16px;
	}
	.way > li::before,
	.way > li::after {
		content: '';
		position: absolute;
		box-sizing: border-box;
	}
	.way > li:not(:last-child)::before {
		inset-block: 20px -20px;
		inset-inline-start: 12px;
		inline-size: 15px;
		background: var(--pale);
	}
	.way > li::after {
		inset-block-start: 6px;
		inset-inline-start: 4px;
		inline-size: 31px;
		block-size: 52px;
		border: 5px solid var(--f);
		border-radius: 16px;
		background: var(--p-ground);
	}
	.way > .lab::after {
		border-style: dashed;
		border-width: 4px;
	}
	summary {
		position: relative;
		display: grid;
		min-block-size: 64px;
		align-content: center;
		padding-inline-end: 34px;
		cursor: pointer;
		list-style: none;
		line-height: 1.3;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '';
		position: absolute;
		inset-inline-end: 8px;
		inset-block-start: calc(50% - 8px);
		inline-size: 9px;
		block-size: 9px;
		border: solid currentcolor;
		border-width: 0 2.5px 2.5px 0;
		rotate: 45deg;
	}
	[open] > summary::after {
		rotate: -135deg;
		translate: 0 5px;
	}
	summary b {
		font-size: 18.5px;
	}
	summary span {
		font-size: 16px;
	}
	summary i {
		color: var(--muted);
		font-size: 14.5px;
		font-style: normal;
	}
	.names {
		margin: 6px 0 4px;
		padding: 0;
		list-style: none;
	}
	.names li {
		padding-block: 6px;
		font-size: 16.5px;
		line-height: 1.3;
	}
	#groups {
		scroll-margin-block-start: 20px;
	}
	.groups {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hours {
		display: grid;
		gap: 2px;
		padding: 16px 20px;
		border: 3px dashed var(--rule-strong);
		border-radius: 24px;
		color: inherit;
		text-decoration: none;
	}
	.hours b {
		font-size: 18px;
	}
	.note {
		margin: 0 0 16px;
		padding: 14px 18px;
		border-radius: 20px;
		background: var(--p-card);
	}
	.works {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.works a {
		display: grid;
		padding: 14px 18px;
		border-radius: 20px;
		background: var(--p-card);
		color: inherit;
		text-decoration: none;
	}
	.works span {
		font-size: 15px;
	}
	.go {
		display: grid;
		place-items: center;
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
	.bottom {
		position: sticky;
		inset-block-end: 0;
		padding: 14px 24px max(20px, env(safe-area-inset-bottom));
		border-radius: 28px 28px 0 0;
		background: var(--p-ground);
		box-shadow: 0 -1px 0 var(--rule);
	}
	:is(a, button, summary):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 22px;
	}
	@media (min-width: 1000px) {
		.course {
			display: grid;
			grid-template-columns: minmax(360px, 460px) minmax(0, 1fr);
		}
		header {
			position: sticky;
			inset-block-start: 0;
			align-self: start;
			display: flex;
			flex-direction: column;
			min-block-size: 100vh;
			box-sizing: border-box;
			padding: 32px 40px 40px;
			border-radius: 0;
		}
		header :global(svg) {
			margin-block: auto 18px;
		}
		h1 {
			font-size: 52px;
		}
		.beside {
			display: block;
			margin-block: 28px auto;
		}
		.bottom {
			display: none;
		}
		.body {
			padding: 48px 48px 64px;
		}
	}
</style>
