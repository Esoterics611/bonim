<!--
	The cohort's summary: who finished, their works, and per lesson what members said, with one
	press to improve the lesson from it (the owner's course workbench, with the lines in
	"what to change"). Bonim's own loop: the material gets better every cohort.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data }: PageProps = $props();
	const done = $derived(data.people.filter((p) => p.done).length);
	/** What members said, as one line for the AI's "what to change". */
	const changeFrom = (lines: string[]) => `${t('summary.changeIntro')} ${lines.join('; ')}`.slice(0, 480);
</script>

<PlaceTitle title={t('summary.title')} />
<PlaceHeader eyebrow={data.cohort.name} title={t('summary.title')} tone="guide" />

<div class="page">
	<p><a href="/desk?c={data.cohort.id}">{t('courses.backToDesk')}</a></p>

	<section class="surface card" aria-labelledby="who-h">
		<h2 id="who-h">{t('summary.finished', { n: done, of: data.people.length })}</h2>
		<p class="hint">{t('summary.finishedHint')}</p>
		<ul class="people">
			{#each data.people as p (p.name)}
				<li>
					<span class={['mark', { on: p.done }]} aria-hidden="true">{p.done ? '✓' : ''}</span>
					<strong dir="auto">{p.name}</strong>
					{#if p.work}
						<a href="/w/{p.work.link}" dir="auto">{p.work.title}</a><span class="hint">{t('summary.chapters', { n: p.work.chapters })}</span>
					{:else}
						<span class="hint">{t('summary.notYet')}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</section>

	{#each data.courses as c (c.id)}
		<section class="surface card" aria-labelledby="c-{c.id}">
			<h2 id="c-{c.id}" dir="auto">{t('summary.said', { course: c.title })}</h2>
			<p class="hint">{t('summary.saidHint')}</p>
			<ol class="lessons">
				{#each c.lessons as l (l.n)}
					<li>
						<div class="head">
							<strong dir="auto">{l.n}. {l.title}</strong>
							{#if l.said.yes + l.said.partly + l.said.no}
								<span class="tally" aria-label={t('feedback.worth')}>
									<span class="yes">{t('feedback.yes')} {l.said.yes}</span>
									<span class="partly">{t('feedback.partly')} {l.said.partly}</span>
									<span class="no">{t('feedback.no')} {l.said.no}</span>
								</span>
							{/if}
						</div>
						{#if l.said.lines.length}
							<ul class="lines">{#each l.said.lines as line, i (i)}<li dir="auto">{line}</li>{/each}</ul>
							{#if data.owner}<Button href="/desk/courses/{c.id}?n={l.n}&change={encodeURIComponent(changeFrom(l.said.lines))}#work">{t('summary.improve')}</Button>{/if}
						{:else if !(l.said.yes + l.said.partly + l.said.no)}
							<p class="hint">{t('summary.nothingSaid')}</p>
						{/if}
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</div>

<style>
	.page {
		max-width: 48rem;
		padding-inline: var(--gutter);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.card {
		padding: 16px 18px;
	}
	h2 {
		font-family: var(--font-ui);
		font-size: 18px;
		margin: 0 0 4px;
	}
	.hint {
		margin: 0;
		font-size: var(--t-xs);
		color: var(--muted);
	}
	.people {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.people li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
		min-height: 44px;
		border-top: 1px solid var(--rule);
	}
	.mark {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--sunk);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
	}
	.mark.on {
		background: var(--ok);
		color: #ffffff;
	}
	.lessons {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.lessons > li {
		padding-block: 12px;
		border-top: 1px solid var(--rule);
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: flex-start;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 12px;
		width: 100%;
	}
	.tally {
		display: inline-flex;
		gap: 6px;
		font-size: var(--t-xs);
		font-weight: 600;
	}
	.tally span {
		padding: 2px 8px;
		border-radius: var(--r-pill);
		background: var(--sunk);
	}
	.tally .yes {
		background: color-mix(in srgb, var(--ok) 22%, transparent);
	}
	.tally .no {
		background: var(--live-weak);
	}
	.lines {
		margin: 0;
		padding-inline-start: 18px;
		font-family: var(--font-page);
		font-size: 16px;
		line-height: 1.55;
	}
</style>
