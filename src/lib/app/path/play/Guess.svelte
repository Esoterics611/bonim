<!--
	guess: commit to an answer, then see how the group split, as counts and never names. The server
	keeps the first answer, and sends the counts only to someone who has answered.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { useLesson } from '#lib/app/lesson/state.svelte.ts';
	import type { Split } from '#lib/app/lesson/types.ts';
	import type { Guess } from '#lib/domain/play.ts';
	import Result from './Result.svelte';

	let { play, blockId, split }: { play: Guess; blockId: string; split?: Split } = $props();
	/** None in the desk's preview: there an answer is tried and not kept. */
	const lesson = useLesson();
	let got = $state<Split>();
	const now = $derived(got ?? split);
	let busy = $state(false);
	let awake = $state(false);
	onMount(() => void (awake = true));
	const all = $derived(now?.counts.reduce((a, b) => a + b, 0) ?? 0);

	async function choose(n: number) {
		if (now || busy) return;
		if (!lesson) {
			got = { mine: n, counts: play.choices.map((_, i) => Number(i + 1 === n)), right: play.right, still: play.still };
			return;
		}
		busy = true;
		const p = lesson.page;
		const at = { cohortId: p.cohort.id, courseId: p.course.id, lessonId: p.lesson.id, blockId };
		const sent = await send({ type: 'guess', ...at, choice: n }, t('app.offline'));
		if (sent.ok) {
			const res = await working(fetch(`/api/guess?${new URLSearchParams({ cohort: at.cohortId, course: at.courseId, lesson: at.lessonId, block: blockId })}`)).catch(() => null);
			got = res?.ok ? ((await res.json()) as Split) : { mine: n, counts: play.choices.map((_, i) => Number(i + 1 === n)), still: '' };
		} else if ('message' in sent) toast(sent.message, 'refused');
		busy = false;
	}
</script>

<fieldset class="card" disabled={!awake || busy}>
	<legend dir="auto">{play.ask}</legend>
	{#each play.choices as c, i (i)}
		{const n = i + 1}
		{#if now}
			<div class={['choice', 'shown', { mine: now.mine === n }]}>
				<span class="bar" style:inline-size="{all ? (100 * now.counts[i]) / all : 0}%"></span>
				<span dir="auto">{c}{#if now.right === n || now.mine === n}<b class="tag">{[...(now.right === n ? [t('try.right')] : []), ...(now.mine === n ? [t('try.yours')] : [])].join(' · ')}</b>{/if}</span><b class="n">{now.counts[i]}</b>
			</div>
		{:else}<button type="button" class="choice" dir="auto" onclick={() => choose(n)}>{c}</button>{/if}
	{/each}
</fieldset>
{#if now && now.mine}
	<Result n={String(now.counts[now.mine - 1])} text={t('try.sameAsYou', { of: all })} note={now.still} />
{:else if !now}<p class="hint">{t('try.guessHint')}</p>{/if}

<style>
	.card {
		display: grid;
		gap: 8px;
		min-inline-size: 0;
		margin: 0;
		padding: 18px 14px 14px;
		border: 0;
		border-radius: 26px;
		background: var(--p-ground);
	}
	legend {
		float: inline-start;
		inline-size: 100%;
		margin-block-end: 6px;
		padding: 0;
		font-size: 19px;
		font-weight: 700;
		line-height: 1.3;
	}
	.choice {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		min-block-size: 52px;
		padding: 8px 16px;
		box-sizing: border-box;
		overflow: hidden;
		border: 3px solid var(--f);
		border-radius: 22px;
		background: var(--p-ground);
		color: var(--p-ink);
		font: 700 17px/1.3 var(--font-ui);
		text-align: start;
	}
	button.choice {
		cursor: pointer;
	}
	.shown {
		border-color: var(--p-card);
	}
	.shown.mine {
		border-color: var(--f);
	}
	.bar {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		background: var(--pale, var(--p-card));
	}
	.choice span:not(.bar),
	.n {
		position: relative;
	}
	.tag {
		display: block;
		font-size: 14px;
		font-weight: 500;
	}
	.hint {
		margin: 12px 0 0;
		font-size: 15.5px;
	}
	button:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
</style>
