<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { LOCALES } from '#lib/i18n/index.ts';
	import { HOURS } from '#lib/domain/hall.ts';
	import { NOTICE_KINDS } from '#lib/domain/types.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';
	import RecordBody from '#lib/app/record/RecordBody.svelte';
	import { page } from '$app/state';

	const MIX = ['shipping', 'helping', 'explaining', 'showing_up'] as const;

	let { data, form }: PageProps = $props();
	const total = $derived(Object.values(data.mix).reduce((a, b) => a + Math.max(0, b), 0));
	let saving = $state(false);
	let githubBusy = $state(false);
	let githubProblem = $state<string | null>(null);

	async function connect() {
		if (!data.config) return;
		githubBusy = true;
		const { connectGitHub } = await import('#lib/app/auth.ts');
		const problem = await connectGitHub(data.config, locale());
		githubBusy = false;
		if (problem && problem !== 'cancelled') githubProblem = t(`signIn.problem.${problem}`);
		else if (!problem) location.reload();
	}
</script>

<PlaceTitle title={t('nav.me')} />

<div class="page">
{#if data.me}
	<PlaceHeader eyebrow={data.points[0] ? `${t(`level.${data.points[0].level}`)}, ${data.points[0].cohortName}` : t('me.eyebrow')} title={data.me.name}>
		{#snippet end()}<Avatar name={data.me!.name} size={60} />{/snippet}
	</PlaceHeader>
	{#if data.record}
		{#each data.record.courses.filter((c) => c.work) as c (c.cohort + c.title)}
			<!-- The finish line (phase 17): the course is done, the חיבור is out, and the way on. -->
			<section class="finished" aria-labelledby="fin-{c.cohort}">
				<p class="over">{t('me.finishedOver')}</p>
				<h2 id="fin-{c.cohort}" dir="auto">{t('me.finished', { course: c.title })}</h2>
				<p dir="auto">{t('me.finishedWork', { title: c.work!.title })}</p>
				<div class="acts">
					<Button tone="main" href="/w/{c.work!.link}">{t('me.finishedOpen')}</Button>
					<Button href="/apply">{t('me.finishedNext')}</Button>
				</div>
			</section>
		{/each}
		<RecordBody record={data.record} />
		<section class="work-link" aria-labelledby="work-title">
			<span class="star" aria-hidden="true">✦</span>
			<div class="ww">
				<h2 id="work-title">{t('work.title')}</h2>
				<p class="hint">{t('me.workHint')}</p>
			</div>
			<Button tone="main" href="/me/work">{t('me.workOpen')}</Button>
		</section>
		{#if total}
			<section class="mix" aria-labelledby="mix-title">
				<h2 id="mix-title">{t('me.pointsFrom')}</h2>
				<div class="bar" aria-hidden="true">
					{#each MIX as k (k)}{#if data.mix[k] > 0}<span class="k-{k}" style:inline-size="{(data.mix[k] / total) * 100}%"></span>{/if}{/each}
				</div>
				<ul class="legend">
					{#each MIX as k (k)}<li><i class="k-{k}"></i>{t(`points.kind.${k}`)}, {data.mix[k]}</li>{/each}
				</ul>
			</section>
		{/if}
		{#if data.adult}
			<section class="share" id="share" aria-label={t('me.share')}>
				{#if data.share?.on}
					<p class="open">{t('me.recordIsOpen')} <a href="/r/{data.share.address}" dir="ltr">{page.url.host}/r/{data.share.address}</a></p>
				{/if}
				<details open={!!form && ('recordSaved' in form || ('key' in form && String(form.key).startsWith('refused.record')))}>
					<summary>{data.share?.on ? t('me.shareChange') : t('me.share')}</summary>
					<p class="hint">{t('me.shareHint')}</p>
					<form method="POST" action="?/record" {@attach fromAction(enhance, () => () => async ({ update }) => update({ reset: false }))}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<label class="address">
							<span>{t('me.address')}</span>
							<span class="field" dir="ltr"><span class="pre">{page.url.host}/r/</span><input name="address" value={data.share?.address ?? ''} required minlength="3" maxlength="30" pattern="[a-z0-9][a-z0-9\-]+[a-z0-9]" autocapitalize="off" spellcheck="false" /></span>
							<span class="hint">{t('me.addressHint')}</span>
						</label>
						<label class="hour"><input type="checkbox" name="scores" checked={data.share?.scores ?? false} />{t('me.showScores')}</label>
						<div class="choices">
							<Button tone="main" type="submit" name="on" value="true">{data.share?.on ? t('me.recordSave') : t('me.recordOn')}</Button>
							{#if data.share?.on}<Button type="submit" name="on" value="false">{t('me.recordOff')}</Button>{/if}
						</div>
						{#if form && 'recordSaved' in form}<p class="said" role="status">{data.share?.on ? t('me.recordSaved') : t('me.recordClosed')}</p>{/if}
						{#if form && 'key' in form && String(form.key).startsWith('refused.record')}<p class="said refused" role="alert">{form.error}</p>{/if}
					</form>
				</details>
				<p><a class="download" href="/me/record" download>{t('me.download')}</a></p>
			</section>
		{/if}
	{:else if !data.points.some((p) => p.lines.length)}
		<State kind="empty" text={t('me.empty')}>{#snippet action()}<Button tone="main" href="/build">{t('empty.toBuild')}</Button>{/snippet}</State>
	{/if}

	{#each data.points as p (p.cohortId)}
		<section class="panel points" aria-labelledby="points-{p.cohortId}">
			<h2 id="points-{p.cohortId}">{t('points.title')}{data.points.length > 1 ? ` · ${p.cohortName}` : ''}</h2>
			<p class="big">{t('points.total', { n: p.total })} · {t(`level.${p.level}`)}</p>
			{#if p.next.next}
				<p class="hint">{t('points.nextLevel', { level: t(`level.${p.next.next}`) })}</p>
				<ul class="needs">
					{#each p.next.needs as n (n.what)}
						<li class={{ met: n.met }}>{n.met ? '✓' : '·'} {t(`points.need.${n.what}`, { need: n.need, have: n.have })}</li>
					{/each}
				</ul>
				<p class="hint">{p.next.open ? t('points.openWithGuide') : t('points.notOpenYet')}</p>
			{/if}
			{#if p.lines.length}
				<details>
					<summary>{t('points.lines', { n: p.lines.length })}</summary>
					<ul class="lines">
						{#each p.lines as l (l.id)}
							<li><strong dir="ltr">{l.points > 0 ? '+' : ''}{l.points}</strong> {t(`points.kind.${l.kind}`)}{l.about ? ` · ${l.about}` : ''} <time datetime={l.at}>{new Date(l.at).toLocaleDateString('he-IL')}</time></li>
						{/each}
					</ul>
				</details>
			{:else}
				<p class="hint">{t('points.none')}</p>
			{/if}
		</section>
	{/each}

	{#if LOCALES.length > 1}
	<section class="language" aria-labelledby="language-title">
		<h2 id="language-title">{t('me.language')}</h2>
		<p class="hint">{t('me.languageHint')}</p>
		<form
			method="POST"
			action="?/language"
			{@attach fromAction(enhance, () => () => {
				saving = true;
				return async ({ update }) => {
					await update();
					saving = false;
				};
			})}
		>
			<input type="hidden" name="requestId" value={data.requestId} />
			<div class="choices" role="group" aria-label={t('me.languageChange')}>
				{#each LOCALES as l (l)}
					<Button
						type="submit"
						name="locale"
						value={l}
						lang={l}
						aria-pressed={locale() === l}
						disabled={saving}
					>
						{t(`lang.${l}`)}
					</Button>
				{/each}
			</div>
			{#if form?.saved}<p class="said" role="status">{t('me.languageSaved')}</p>{/if}
			{#if form?.error}<p class="said refused" role="alert">{form.error}</p>{/if}
		</form>
	</section>
	{/if}

	<section class="panel hours" aria-labelledby="hours-title">
		<h2 id="hours-title">{t('me.hours')}</h2>
		<p class="hint">{t('me.hoursHint')}</p>
		<form method="POST" action="?/hours" {@attach fromAction(enhance, () => () => async ({ update }) => update({ reset: false }))}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<div class="choices" role="group" aria-labelledby="hours-title">
				{#each HOURS as h (h)}
					<label class="hour"><input type="checkbox" name="hours" value={h} checked={data.hours.includes(h)} />{t(`hours.${h}`)}</label>
				{/each}
			</div>
			<Button type="submit">{t('me.hoursSave')}</Button>
			{#if form && 'hoursSaved' in form}<p class="said" role="status">{t('me.hoursSaved')}</p>{/if}
		</form>
	</section>

	<section class="panel hours" aria-labelledby="notices-title">
		<h2 id="notices-title">{t('me.notices')}</h2>
		<p class="hint">{t('me.noticesHint')}</p>
		<form method="POST" action="?/notices" {@attach fromAction(enhance, () => () => async ({ update }) => update({ reset: false }))}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<div class="choices col" role="group" aria-labelledby="notices-title">
				{#each NOTICE_KINDS as k (k)}
					<label class="hour"><input type="checkbox" name="on" value={k} checked={!data.notices.off.includes(k)} />{t(`me.notice.${k}`)}</label>
				{/each}
			</div>
			<p class="hint">{t('me.quietDays')}</p>
			<div class="choices" role="group" aria-label={t('me.quietDays')}>
				{#each [0, 1, 2, 3, 4, 5, 6] as d (d)}
					<label class="hour"><input type="checkbox" name="quietDays" value={d} checked={data.notices.quietDays.includes(d)} />{new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 3 + d)))}</label>
				{/each}
			</div>
			<Button type="submit">{t('me.noticesSave')}</Button>
			{#if form && 'noticesSaved' in form}<p class="said" role="status">{t('me.noticesSaved')}</p>{/if}
		</form>
	</section>

	{#if data.reports.length}
		<section class="panel hours" aria-labelledby="reports-title">
			<h2 id="reports-title">{t('me.reports')}</h2>
			<ul class="blocked">
				{#each data.reports as r (r.id)}
					<li class="report" data-report={r.id}>
						<span><b>{t(`desk.reportKind.${r.kind}`)}</b>{#if r.why}: {r.why}{/if}</span>
						<span class="hint">{r.state === 'answered' ? t('me.reportAnswer', { answer: r.answer }) : t('me.reportOpen')}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if data.blocked.length}
		<section class="panel hours" aria-labelledby="blocked-title">
			<h2 id="blocked-title">{t('me.blocked')}</h2>
			<p class="hint">{t('me.blockedHint')}</p>
			<ul class="blocked">
				{#each data.blocked as b (b.uid)}
					<li>
						<span>{b.name}</span>
						<form method="POST" action="?/unblock" {@attach fromAction(enhance, () => () => async ({ update }) => update())}>
							<input type="hidden" name="requestId" value={data.requestId} />
							<input type="hidden" name="userId" value={b.uid} />
							<Button type="submit">{t('block.undo', { name: b.name })}</Button>
						</form>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section class="panel github" aria-labelledby="github-title">
		<h2 id="github-title">GitHub</h2>
		{#if data.githubLogin}
			<p>{t('me.githubIs', { login: data.githubLogin })}</p>
		{:else}
			<p class="hint">{t('me.githubHint')}</p>
			<Button onclick={connect} disabled={githubBusy}>{t('me.githubConnect')}</Button>
			{#if githubProblem}<p class="said refused" role="alert">{githubProblem}</p>{/if}
		{/if}
	</section>

	<section class="panel account">
		<p class="corner-link"><Button tone="outline" href="/me/corner">{t('me.corner')}</Button> <span class="hint">{t('me.cornerHint')}</span></p>
		<p class="corner-link"><a class="download" href="/me/data" download>{t('me.dataCopy')}</a> <span class="hint">{t('me.dataCopyHint')}</span></p>
		{#if data.guides}<p><Button tone="outline" href="/desk">{t('desk.title')}</Button></p>{/if}
		<form method="POST" action="/sign-out">
			<Button type="submit" tone="quiet">{t('me.signOut')}</Button>
		</form>
	</section>
{:else}
	<PlaceHeader eyebrow={t('me.eyebrow')} title={t('me.visitor')} />
	<State kind="empty" text={t('me.visitorHint')} />
	<section class="panel row">
		<Button tone="main" href="/sign-in?next=/me">{t('signIn.title')}</Button>
		<Button href="/apply">{t('apply.title')}</Button>
	</section>
{/if}
</div>

<style>
	.page {
		max-inline-size: 46rem;
		margin-inline: auto;
	}
	/* Every part of Me is a white card on the ground. */
	.work-link,
	.mix,
	.share,
	.panel,
	.language {
		box-sizing: border-box;
		max-inline-size: none;
		margin: 12px 10px 0;
		padding: 18px 18px 16px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.finished {
		margin: 4px 0 0;
		padding: 20px;
		border-radius: var(--r-hero);
		/* Dark, day and night: the one moment the course is done. */
		background: #16150f;
		color: #ffffff;
		box-shadow: 0 0 0 1px rgb(255 255 255 / 0.08);
	}
	.finished .over {
		color: var(--guide);
		margin: 0 0 6px;
	}
	.finished h2 {
		margin: 0 0 6px;
		font-size: 24px;
		color: inherit;
	}
	.finished p {
		margin: 0;
	}
	.finished .acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}
	.finished :global(.btn.main) {
		background: var(--guide);
		color: #16150f;
	}
	.finished :global(.btn.edge) {
		background: transparent;
		color: #ffffff;
		border-color: rgb(255 255 255 / 0.4);
	}
	.work-link {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 14px;
		background: var(--guide-weak);
		box-shadow: none;
	}
	.star {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 40px;
		block-size: 40px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--guide);
	}
	.ww {
		flex: 1 1 14rem;
	}
	.work-link h2 {
		margin: 0;
	}
	.work-link .hint {
		margin: 4px 0 0;
	}
	.bar {
		display: flex;
		gap: 3px;
		block-size: 14px;
		border-radius: var(--r-pill);
		overflow: hidden;
		margin: 14px 0 14px;
	}
	.bar span {
		border-radius: 3px;
	}
	.legend {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px 12px;
		font-size: 15px;
	}
	.legend i {
		display: inline-block;
		inline-size: 12px;
		block-size: 12px;
		border-radius: 50%;
		vertical-align: -1px;
		margin-inline-end: 8px;
	}
	.k-shipping {
		background: var(--ink);
	}
	.k-helping {
		background: var(--member);
	}
	.k-explaining {
		background: var(--guide);
	}
	.k-showing_up {
		background: var(--rule-strong);
	}
	.share summary {
		justify-content: center;
		background: var(--ink);
		color: var(--paper);
		border-radius: var(--r-btn);
		font-weight: 600;
		font-size: 16px;
		min-block-size: 48px;
		list-style: none;
	}
	.share summary::-webkit-details-marker {
		display: none;
	}
	.share details[open] summary {
		margin-block-end: 8px;
	}
	.share form {
		display: grid;
		gap: 12px;
	}
	.address {
		display: grid;
		gap: 4px;
	}
	.field {
		display: flex;
		align-items: center;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		min-block-size: 48px;
		padding-inline: 14px;
		overflow: hidden;
		background: var(--paper);
	}
	.field:focus-within {
		border-color: var(--member);
		box-shadow: 0 0 0 4px var(--member-weak);
	}
	.pre {
		color: var(--muted);
		white-space: nowrap;
	}
	.field input {
		flex: 1;
		min-inline-size: 0;
		border: 0;
		font: inherit;
		background: transparent;
		color: inherit;
		padding: 10px 0;
		box-shadow: none;
		min-block-size: 0;
		outline: none;
	}
	.open {
		margin: 0 0 12px;
		font-weight: 600;
	}
	.open a,
	.download {
		color: var(--member);
		font-weight: 400;
		word-break: break-all;
	}
	.download {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--tap);
	}
	@media (min-width: 760px) {
		.work-link,
		.mix,
		.share,
		.panel,
		.language {
			margin: 16px var(--gutter) 0;
			padding: 22px 24px 20px;
		}
	}
	h2,
	.panel h2 {
		font-size: var(--t-xl);
		line-height: 1.2;
		margin: 0 0 6px;
	}
	.hint {
		margin: 6px 0 12px;
		color: var(--muted);
	}
	.choices {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	.said {
		margin: 12px 0 0;
	}
	.blocked {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.blocked li.report {
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
	}
	.blocked li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.hours .choices {
		margin-block-end: 12px;
	}
	.hour {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: var(--tap);
		padding-inline: 12px 14px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-pill);
		cursor: pointer;
		transition:
			background var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}
	.hour:has(input:checked) {
		background: var(--guide-weak);
		border-color: var(--guide);
	}
	.hour input {
		inline-size: 18px;
		block-size: 18px;
		margin: 0;
		accent-color: var(--ink);
	}
	.refused {
		color: var(--live);
		font-weight: 600;
	}
	.points .big {
		font-family: var(--font-page);
		font-size: var(--t-2xl);
		font-weight: 900;
		margin: 6px 0 8px;
	}
	.needs,
	.lines {
		list-style: none;
		padding: 0;
		margin: 6px 0;
		display: grid;
		gap: 6px;
	}
	.needs .met {
		color: var(--muted);
	}
	.lines time {
		color: var(--muted);
		font-size: 14px;
	}
	summary {
		min-block-size: var(--tap);
		display: flex;
		align-items: center;
		cursor: pointer;
		font-weight: 600;
	}
	.account {
		background: transparent;
		box-shadow: none;
	}
</style>
