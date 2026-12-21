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

	let { data, form }: PageProps = $props();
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

{#if data.me}
	<PlaceHeader eyebrow={t('me.eyebrow')} title={data.me.name}>
		{#snippet end()}<Avatar name={data.me!.name} size={52} />{/snippet}
	</PlaceHeader>
	{#if !data.points.some((p) => p.lines.length)}<State kind="empty" text={t('me.empty')} />{/if}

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

<style>
	.language {
		padding: 8px 20px 20px;
		max-width: 36rem;
	}
	h2 {
		font-size: 23px;
		line-height: 1.18;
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
		padding-inline: 12px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
	}
	.hour input {
		inline-size: 20px;
		block-size: 20px;
		margin: 0;
		accent-color: var(--ink);
	}
	.refused {
		border-inline-start: 4px solid var(--live);
		padding-inline-start: 8px;
	}
	@media (min-width: 760px) {
		.language {
			padding-inline: 30px;
		}
	}
	.points .big {
		font-size: 22px;
		font-weight: 700;
		margin: 4px 0 8px;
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
	}
</style>
