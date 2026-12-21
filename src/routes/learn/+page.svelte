<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data } = $props();

	const day = (iso: string) =>
		new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
</script>

<PlaceTitle title={t('nav.learn')} />
{#if data.groups.length === 0}
	<PlaceHeader eyebrow={t('learn.eyebrow')} title={t('learn.title')} />
	<State kind="empty" text={t('learn.empty')} />
{:else}
	<PlaceHeader eyebrow={t('learn.eyebrow')} title={t('learn.titleSome')} />
	{#each data.groups as g (g.cohort.id + g.course.id)}
		<section class="course" aria-labelledby="c-{g.cohort.id}-{g.course.id}">
			<p class="cohort">{g.cohort.name}</p>
			<h2 id="c-{g.cohort.id}-{g.course.id}">{g.course.title}</h2>
			{#each g.weeks as w (w.n)}
				<h3>{t('learn.week', { n: w.n })}</h3>
				<ol class="lessons">
					{#each w.lessons as l (l.n)}
						<li class={{ open: l.open, done: l.done }} data-lesson={l.n}>
							<span class="n" aria-hidden="true">{l.n}</span>
							<div class="words">
								{#if l.href && (l.open || g.guide)}
									<a href={l.href}>{l.title}</a>
								{:else}
									<span class="title">{l.title}</span>
								{/if}
								<span class="ship">{t('learn.ship', { ship: l.ship })}</span>
							</div>
							<span class="status">
								{#if !l.href}
									<Chip>{t('learn.notWritten')}</Chip>
								{:else if l.done}
									<Chip tone="done">{t('learn.done')}</Chip>
								{:else if l.open}
									<Chip tone="guide">{t('learn.open')}</Chip>
								{:else}
									<Chip>{t('learn.opensOn', { date: day(w.opensOn) })}</Chip>
								{/if}
							</span>
						</li>
					{/each}
				</ol>
			{/each}
			<!-- The course ends in each member's own חיבור (phase 12). -->
			<div class="finale">
				<span class="n" aria-hidden="true">✦</span>
				<div class="words">
					<b>{t('learn.finale')}</b>
					<span class="ship">{t('learn.finaleSub')}</span>
				</div>
				{#if g.member}<Button href="/me/work?c={g.cohort.id}">{t('me.workOpen')}</Button>{/if}
			</div>
			{#if g.library.length}
				<h3>{t('learn.library')}</h3>
				<ul class="library">
					{#each g.library as w (w.link)}
						<li><a href="/w/{w.link}"><b dir="auto">{w.title}</b><span>{w.author} · {t('learn.chapters', { n: w.chapters })}</span></a></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
{/if}

<style>
	.course {
		padding: 8px 20px 28px;
		max-width: 46rem;
	}
	.cohort {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}
	h2 {
		font-family: var(--font-page);
		font-weight: 900;
		font-size: 26px;
		line-height: 1.1;
		padding-block-end: 10px;
		border-block-end: 3px solid var(--ink);
	}
	h3 {
		margin-block: 18px 4px;
		font-size: 15px;
		font-weight: 700;
	}
	.lessons {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 0;
		border-block-start: 1px solid var(--rule);
	}
	.n {
		flex: none;
		width: 28px;
		height: 28px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: var(--line) solid var(--ink);
		border-radius: 50%;
		font-size: 13px;
		font-weight: 600;
	}
	li.open .n {
		background: var(--guide);
		color: var(--on-guide);
	}
	li.done .n {
		background: var(--ink);
		color: var(--paper);
	}
	.words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	a,
	.title {
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.3;
	}
	a {
		color: var(--ink);
		text-underline-offset: 3px;
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		margin-block: -10px;
	}
	.title {
		color: var(--muted);
	}
	.ship {
		font-size: 14px;
		color: var(--muted);
	}
	.status {
		flex: none;
	}
	@media (min-width: 760px) {
		.course {
			padding-inline: 30px;
		}
	}
	.finale {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-block-start: 14px;
		padding: 14px;
		background: var(--guide);
		color: var(--on-guide);
		border-radius: var(--r-card);
	}
	.finale .words {
		flex: 1;
		display: grid;
	}
	.finale .ship {
		color: inherit;
		opacity: 0.85;
	}
	.library {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.library a {
		display: grid;
		padding: 10px 0;
		border-block-end: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
		min-block-size: var(--tap);
	}
	.library b {
		font-family: var(--font-page);
		font-size: 19px;
	}
	.library span {
		color: var(--muted);
		font-size: 15px;
	}
</style>
