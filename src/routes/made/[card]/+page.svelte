<!-- A work I made: the piece, who read it, my voice, its marks and the line, the notes. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { act } from '#lib/app/workshop/act.ts';
	import NotesOn from '#lib/app/workshop/NotesOn.svelte';

	let { data }: PageProps = $props();
	const LINES = ['works', 'clear', 'tested', 'explained'] as const;
	const mark = (l: (typeof LINES)[number]) => t(data.written && l === 'works' ? 'build.markW.works' : data.written && l === 'tested' ? 'build.markW.tested' : `build.mark.${l}`);
	const day = $derived(new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(data.at)));
	const down = (id: string) => act({ type: 'removeVoice', cohortId: data.cohortId, id });
</script>

<PlaceTitle title={data.title} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href="/made">{t('made.backTo')}</a>
		<div>
			<p class="kind">{[...(data.done ? [day] : []), ...(data.reader ? [t('made.readBy', { name: data.reader })] : [])].join('. ')}</p>
			<h1 dir="auto">{data.title}</h1>
		</div>
		{#if data.html}<article class="white text" dir="auto">{@html data.html}</article>{:else if data.why}<p dir="auto">{data.why}</p>{/if}
		{#if data.pr}<p><a href={data.pr} target="_blank" rel="noopener noreferrer">{t('ws.seeLink')}</a></p>{/if}

		{#if data.answers.length || data.others.length}
			<section class="deep" aria-labelledby="voice-h">
				<h2 id="voice-h">{t('made.voice')}</h2>
				{#each data.answers as a (a.i)}
					<div class="voice">
						<p dir="auto">{a.text}</p>
						<audio controls preload="none" src="/api/explain?cohort={data.cohortId}&key={data.key}&q={a.i}"></audio>
						{#if a.left}
							<p>{t(a.left === 'course' ? 'made.leftCourse' : 'made.leftCohort')}{a.thanks ? ` ${a.thanks === 1 ? t('made.helped1') : t('made.helped', { n: a.thanks })}` : ''}</p>
							<button class="small" onclick={() => down(`${data.key}-${a.i}`)}>{t('made.takeDown')}</button>
						{:else}<a href="/path/explain/{data.key}?c={data.cohortId}">{t('made.leaveIt')}</a>{/if}
					</div>
				{/each}
				{#each data.others as v (v.id)}<div class="voice"><p dir="auto">{v.question}</p><button class="small" onclick={() => down(v.id)}>{t('made.takeDown')}</button></div>{/each}
			</section>
		{/if}

		{#if data.score}
			<section class="white" aria-labelledby="marks-h">
				<h2 id="marks-h">{t('made.marks', { name: data.score.by })}</h2>
				<dl>{#each LINES as l (l)}<div><dt>{mark(l)}</dt><dd aria-label={t('made.of4', { n: data.score[l] })}>{#each [1, 2, 3, 4] as n (n)}<i class={{ on: n <= data.score[l] }}></i>{/each}</dd></div>{/each}</dl>
				{#if data.score.note}<p dir="auto">{data.score.note}</p>{/if}
			</section>
		{/if}
		{#if data.notes.length}<section class="notes" aria-labelledby="notes-h"><h2 id="notes-h">{t('ws.onWork')}</h2><NotesOn notes={data.notes} /></section>{/if}
	</div>
</div>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 33px;
		line-height: 1.05;
	}
	h2 {
		margin-block-end: 8px;
		font-size: 19px;
	}
	.voice {
		display: grid;
		gap: 8px;
		padding-block: 6px 12px;
	}
	.voice a {
		min-block-size: 44px;
		align-content: center;
	}
	.voice .small {
		justify-self: start;
	}
	audio {
		inline-size: 100%;
	}
	dl {
		display: grid;
		gap: 8px;
		margin: 0 0 10px;
	}
	dl div {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	dd {
		display: flex;
		gap: 6px;
		margin: 0;
	}
	i {
		inline-size: 20px;
		block-size: 20px;
		box-sizing: border-box;
		border: 3px solid var(--f);
		border-radius: 50%;
	}
	i.on {
		background: var(--f);
	}
</style>
