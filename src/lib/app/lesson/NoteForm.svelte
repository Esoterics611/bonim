<!-- The guide writes or changes a note on this cohort's page. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import { useLesson } from './state.svelte.ts';

	let { blockId, noteId, body = '', prefix }: { blockId: string; noteId?: string; body?: string; prefix: string } = $props();
	const lesson = useLesson();
	// svelte-ignore state_referenced_locally
	let text = $state(body);
	let busy = $state(false);
	const id = $derived(`${prefix}-note-${blockId}`);

	async function save(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		const p = lesson.page;
		const ok = await lesson.run({ type: 'savePageNote', cohortId: p.cohort.id, courseId: p.course.id, lessonId: p.lesson.id, blockId, ...(noteId ? { noteId } : {}), body: text });
		busy = false;
		if (ok) lesson.noting = null;
	}
</script>

<form class="note-form" onsubmit={save}>
	<label for={id}>{t('page.noteLabel')}</label>
	<!-- svelte-ignore a11y_autofocus -->
	<textarea dir="auto" {id} bind:value={text} rows="3" maxlength="2000" required autofocus></textarea>
	<div class="row">
		<Button tone="now" type="submit" disabled={busy || !text.trim()}>{t('page.saveNote')}</Button>
		<Button tone="quiet" onclick={() => (lesson.noting = null)}>{t('page.cancel')}</Button>
	</div>
</form>

<style>
	.note-form {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-block: 8px;
	}
	label {
		font-size: 13px;
		font-weight: 600;
	}
	textarea {
		font: inherit;
		/* 16 px, so a phone does not zoom in when it gets focus. */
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
</style>
