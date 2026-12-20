<!--
	The guide's notes on one paragraph: the lesson's own, then those written on this
	cohort's page. Three show; more open on request, so twenty stay calm.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import NoteForm from './NoteForm.svelte';
	import { useLesson } from './state.svelte.ts';

	let { blockId, prefix }: { blockId: string; prefix: string } = $props();
	const lesson = useLesson();
	const SHOWN = 3;
	let all = $state(false);
	const notes = $derived(lesson.notesFor(blockId));
	const shown = $derived(all ? notes : notes.slice(0, SHOWN));
	const editing = $derived(lesson.noting?.blockId === blockId);

	async function copy(md: string) {
		await navigator.clipboard.writeText(md).then(
			() => toast(t('page.copied')),
			() => toast(md)
		);
	}
	async function remove(noteId: string) {
		const p = lesson.page;
		await lesson.run({ type: 'savePageNote', cohortId: p.cohort.id, courseId: p.course.id, lessonId: p.lesson.id, blockId, noteId, body: '' });
	}
</script>

<ul class="notes" data-notes={blockId}>
	{#each shown as n (n.id)}
		<li class="note" data-note={n.id}>
			<Avatar name={n.authorName ?? t('page.guide')} tone="guide" />
			<div class="words">
				<div class="who">{n.authorName ?? t('page.guide')}</div>
				{#if lesson.noting?.noteId === n.id}
					<NoteForm {blockId} noteId={n.id} body={n.body} {prefix} />
				{:else}
					<div class="body" dir="auto">{n.body}</div>
					{#if n.page && lesson.page.guide}
						<p class="cohort-note">{t('page.cohortNote')}</p>
						<div class="tools">
							<button type="button" onclick={() => (lesson.noting = { blockId, noteId: n.id })}>{t('page.editNote')}</button>
							<button type="button" onclick={() => remove(n.id)}>{t('page.removeNote')}</button>
							{#if n.md}<button type="button" onclick={() => copy(n.md!)}>{t('page.copyNote')}</button>{/if}
						</div>
					{/if}
				{/if}
			</div>
		</li>
	{/each}
</ul>
{#if notes.length > SHOWN}
	<button type="button" class="more" aria-expanded={all} onclick={() => (all = !all)}>
		{all ? t('page.fewer') : t('page.more', { n: notes.length - SHOWN })}
	</button>
{/if}
{#if lesson.page.guide}
	{#if editing && !lesson.noting?.noteId}
		<NoteForm {blockId} {prefix} />
	{:else}
		<button type="button" class="add" onclick={() => (lesson.noting = { blockId })}>{t('page.addNote')}</button>
	{/if}
{/if}

<style>
	.notes {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.note {
		display: flex;
		gap: 9px;
		padding: 11px 0;
		border-block-start: 1px solid var(--rule);
	}
	.note:first-child {
		border-block-start: 0;
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	.who {
		font-size: 13px;
		font-weight: 600;
	}
	.body {
		font-size: 14.5px;
		line-height: 1.42;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.cohort-note {
		margin: 4px 0 0;
		font-size: 13px;
		color: var(--muted);
	}
	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
	}
	.tools button,
	.more,
	.add {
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
</style>
