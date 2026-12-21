<!--
	Members' questions on one paragraph: this cohort's, those kept from earlier cohorts,
	and any still waiting to send. Then the way to ask.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import type { Question } from '#lib/domain/types.ts';
	import AskForm from './AskForm.svelte';
	import { report } from '../hall/report.svelte.ts';
	import { useLesson } from './state.svelte.ts';

	let { blockId, prefix }: { blockId: string; prefix: string } = $props();
	const lesson = useLesson();
	const SHOWN = 3;
	let all = $state(false);
	let answer = $state('');
	let busy = $state(false);

	const questions = $derived(lesson.questionsFor(blockId));
	const kept = $derived(lesson.keptFor(blockId));
	const pending = $derived(lesson.pendingFor(blockId));
	const total = $derived(questions.length + kept.length);
	// Folded, the newest show: a question just asked is never hidden.
	const shownQuestions = $derived(all ? questions : questions.slice(-SHOWN));
	const shownKept = $derived(all ? kept : kept.slice(0, Math.max(0, SHOWN - shownQuestions.length)));
	const p = lesson.page;
	const base = { cohortId: p.cohort.id, courseId: p.course.id };

	async function sendAnswer(e: SubmitEvent, q: Question) {
		e.preventDefault();
		if (!answer.trim()) return;
		busy = true;
		const ok = await lesson.run({ type: 'answerQuestion', cohortId: p.cohort.id, questionId: q.id, body: answer.trim() }, true);
		busy = false;
		if (ok) {
			answer = '';
			lesson.answering = null;
		}
	}
</script>

<ul class="questions" data-questions={blockId}>
	{#each shownQuestions as q (q.id)}
		<li class="q" data-question={q.id} data-resolved={q.resolved}>
			<Avatar name={q.authorName} />
			<div class="words">
				<div class="who">
					{q.authorName}
					{#if q.resolved}<Chip tone="done">{t('page.answered')}</Chip>{/if}
				</div>
				<div class="body" dir="auto">{q.body}</div>
				{#if q.picture}
					<a class="pic" href="/pictures/{p.cohort.id}/{q.picture}" target="_blank" rel="noopener">
						<img src="/pictures/{p.cohort.id}/{q.picture}" alt={t('page.pictureAlt')} loading="lazy" />
					</a>
				{/if}
				{#each q.answers as a (a.id)}
					<div class={["answer", { guide: a.guide }]} dir="auto"><b>{a.authorName}:</b> {a.body}</div>
				{/each}
				<div class="tools">
					{#if lesson.answering === q.id}
						<form class="answer-form" onsubmit={(e) => sendAnswer(e, q)}>
							<label for="{prefix}-answer-{q.id}">{t('page.answerLabel')}</label>
							<!-- svelte-ignore a11y_autofocus -->
							<textarea dir="auto" id="{prefix}-answer-{q.id}" bind:value={answer} rows="2" maxlength="2000" required autofocus></textarea>
							<div class="row">
								<Button tone="main" type="submit" disabled={busy || !answer.trim()}>{t('page.answerSend')}</Button>
								<Button tone="quiet" onclick={() => (lesson.answering = null)}>{t('page.cancel')}</Button>
							</div>
						</form>
					{:else}
						<button type="button" class="link" onclick={() => ((lesson.answering = q.id), (answer = ''))}>{t('page.answer')}</button>
						{#if q.authorId === lesson.me || p.guide}
							<button type="button" class="link" onclick={() => lesson.run({ type: 'setResolved', cohortId: p.cohort.id, questionId: q.id, resolved: !q.resolved })}>
								{q.resolved ? t('page.reopen') : t('page.markAnswered')}
							</button>
						{/if}
						{#if q.authorId !== lesson.me}
							<button type="button" class="link" onclick={() => report(p.cohort.id, 'question', q.id, t('report.title'))}>{t('talk.report')}</button>
						{/if}
					{/if}
				</div>
				{#if p.guide}
					<button
						type="button"
						class="keep"
						aria-pressed={q.kept}
						onclick={() => lesson.run({ type: 'keepQuestion', ...base, questionId: q.id, kept: !q.kept })}
					>
						{q.kept ? t('page.kept') : t('page.keep')}
					</button>
				{/if}
				{#if q.authorId === lesson.me}
					<label class="print">
						<input
							type="checkbox"
							checked={q.nameInPrint}
							onchange={(e) => lesson.run({ type: 'setNameInPrint', ...base, questionId: q.id, nameInPrint: e.currentTarget.checked })}
						/>
						{t('page.nameInPrint')}
					</label>
				{/if}
			</div>
		</li>
	{/each}
	{#each shownKept as k (k.id)}
		<li class="q kept" data-kept={k.id}>
			<Avatar name={k.authorName ?? t('page.aMember')} />
			<div class="words">
				<div class="who">
					{k.authorName ?? t('page.aMember')}
					<Chip tone="member">{t('page.fromCohort', { cohort: k.cohortName })}</Chip>
				</div>
				<div class="body" dir="auto">{k.body}</div>
				{#each k.answers as a, i (i)}
					<div class={["answer", { guide: a.guide }]} dir="auto">{#if a.guide}<b>{t('page.guideAnswer')}:</b> {/if}{a.body}</div>
				{/each}
			</div>
		</li>
	{/each}
	{#each pending as w (w.key)}
		<li class="q pending" data-pending>
			<Avatar name={lesson.myName} />
			<div class="words">
				<div class="body" dir="auto">{w.body}</div>
				{#if w.waiting}<p class="wait" role="status">{t('page.waiting')}</p>{/if}
			</div>
		</li>
	{/each}
</ul>
{#if total > SHOWN}
	<button type="button" class="link more" aria-expanded={all} onclick={() => (all = !all)}>
		{all ? t('page.fewer') : t('page.more', { n: total - SHOWN })}
	</button>
{/if}
{#if lesson.asking === blockId}
	<AskForm {blockId} {prefix} />
{:else}
	<button type="button" class="ask-btn" data-ask-open={blockId} onclick={() => (lesson.asking = blockId)}>{t('page.ask')}</button>
{/if}

<style>
	.questions {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.q {
		display: flex;
		gap: 9px;
		padding: 11px 0;
		border-block-start: 1px solid var(--rule);
	}
	.q:first-child {
		border-block-start: 0;
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	.who {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 13px;
		font-weight: 600;
	}
	.body {
		font-size: 14.5px;
		line-height: 1.42;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.answer {
		margin-block-start: 3px;
		font-size: 13.5px;
		line-height: 1.42;
		color: var(--muted);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.answer.guide {
		color: var(--ink);
		background: var(--guide-weak);
		padding: 2px 6px;
		border-radius: 4px;
	}
	.pic img {
		display: block;
		margin-block-start: 6px;
		max-width: 100%;
		max-height: 220px;
		border-radius: 8px;
		border: 1px solid var(--rule);
	}
	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 0 14px;
	}
	.link {
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		font-size: 13.5px;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.keep {
		margin-block-start: 4px;
		min-height: 32px;
		padding: 0 10px;
		border: var(--line) solid var(--member);
		border-radius: 8px;
		background: var(--paper);
		color: var(--member);
		font: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		/* 32 px drawn, 44 px to touch */
		position: relative;
	}
	.keep::after {
		content: '';
		position: absolute;
		inset: -6px 0;
	}
	.keep[aria-pressed='true'] {
		background: var(--member);
		color: var(--on-member);
	}
	.print {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: var(--tap);
		font-size: 13.5px;
	}
	.print input {
		width: 20px;
		height: 20px;
		accent-color: var(--member);
	}
	.pending {
		opacity: 0.75;
	}
	.wait {
		margin: 2px 0 0;
		font-size: 13px;
		color: var(--muted);
	}
	.answer-form {
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 100%;
		padding-block: 6px;
	}
	.answer-form label {
		font-size: 13px;
		font-weight: 600;
	}
	textarea {
		font: inherit;
		font-size: 16px;
		padding: 8px 10px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		resize: vertical;
	}
	.row {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}
	.ask-btn {
		width: 100%;
		min-height: var(--tap);
		margin-block-start: 6px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
	}
	.q:global(.asked) {
		outline: 3px solid var(--member);
		outline-offset: 4px;
		border-radius: 4px;
	}
</style>
