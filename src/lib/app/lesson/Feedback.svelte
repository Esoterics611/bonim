<!--
	At the end of a lesson: one line on what was unclear, and whether it was worth the time
	(phase 17). Only guides and the owner read it; the next cohort gets a better lesson.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { useLesson } from './state.svelte.ts';

	const lesson = useLesson();
	const page = $derived(lesson.page);
	const WORTH = ['yes', 'partly', 'no'] as const;
	let unclear = $state(lesson.page.feedback?.unclear ?? '');
	let worth = $state<(typeof WORTH)[number] | null>(lesson.page.feedback?.worth ?? null);
	let sent = $state(lesson.page.feedback ? { unclear: lesson.page.feedback.unclear, worth: lesson.page.feedback.worth } : null);
	let busy = $state(false);
	const changed = $derived(!sent || sent.unclear !== unclear.trim() || sent.worth !== worth);
	async function save() {
		busy = true;
		const ok = await lesson.run({ type: 'giveLessonFeedback', cohortId: page.cohort.id, courseId: page.course.id, lessonId: page.lesson.id, unclear, worth });
		busy = false;
		if (ok) {
			sent = { unclear: unclear.trim(), worth };
			toast(t('feedback.thanks'));
		}
	}
</script>

<section class="feedback" aria-labelledby="feedback-h">
	<h2 id="feedback-h">{t('feedback.title')}</h2>
	<p class="hint">{t('feedback.who')}</p>
	<fieldset>
		<legend>{t('feedback.worth')}</legend>
		<div class="worth">
			{#each WORTH as w (w)}
				<label class={{ on: worth === w }}><input type="radio" name="worth" value={w} bind:group={worth} />{t(`feedback.${w}`)}</label>
			{/each}
		</div>
	</fieldset>
	<label class="unclear">
		{t('feedback.unclear')}
		<textarea rows="2" maxlength="300" dir="auto" placeholder={t('feedback.unclearHint')} bind:value={unclear}></textarea>
	</label>
	{#if changed && (unclear.trim() || worth)}
		<div><Button tone="main" disabled={busy} onclick={save}>{t('feedback.send')}</Button></div>
	{:else if sent}
		<p class="hint">{t('feedback.sent')}</p>
	{/if}
</section>

<style>
	.feedback {
		margin-block-start: 16px;
		padding: 18px 18px 20px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	h2 {
		font-family: var(--font-ui);
		font-size: 17px;
		margin: 0;
	}
	.hint {
		margin: 0;
		font-size: var(--t-xs);
		color: var(--muted);
	}
	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
	}
	legend {
		font-weight: 600;
		margin-bottom: 8px;
	}
	.worth {
		display: flex;
		gap: 8px;
	}
	.worth label {
		flex: 1;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--r-pill);
		background: var(--sunk);
		font-weight: 600;
		cursor: pointer;
	}
	.worth label.on {
		background: var(--ink);
		color: var(--paper);
	}
	.worth input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.worth label:focus-within {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
	.unclear {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	textarea {
		font: 17px/1.55 var(--font-page);
		font-weight: 400;
		padding: 10px 12px;
	}
</style>
