<!--
	Questions and notes on one paragraph of a try, behind one line. The same parts as the lesson page.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import Notes from '../lesson/Notes.svelte';
	import Questions from '../lesson/Questions.svelte';
	import { useLesson } from '../lesson/state.svelte.ts';

	/** `main`: under the thing in your hands, where the line stands in the middle. */
	let { blockId, main = false }: { blockId: string; main?: boolean } = $props();
	const lesson = useLesson();
	let open = $state(false);
	const n = $derived(lesson.countQuestions(blockId));
	const notes = $derived(lesson.notesFor(blockId).length);
	const line = $derived([n === 1 ? t('try.others1') : n ? t('try.others', { n }) : t('try.ask'), ...(notes ? [notes === 1 ? t('page.notes1') : t('page.notes', { n: notes })] : [])].join(' · '));
	const toggle = () => {
		open = !open;
		if (open && !n) lesson.asking = blockId;
	};
</script>

<div class={['threads', { main }]}>
	<button type="button" class={{ quiet: !n && !notes }} aria-expanded={open} aria-controls="t-{blockId}" onclick={toggle}>{line}</button>
	{#if open}
		<div class="panel" id="t-{blockId}">
			{#if notes || lesson.page.guide}<Notes {blockId} prefix="t" />{/if}
			<Questions {blockId} prefix="t" />
		</div>
	{/if}
</div>

<style>
	button[aria-expanded] {
		min-block-size: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--p-ink);
		font: 500 15.5px var(--font-ui);
		text-align: start;
		cursor: pointer;
	}
	button.quiet {
		opacity: 0.75;
	}
	.main > button {
		display: block;
		inline-size: 100%;
		text-align: center;
	}
	button[aria-expanded]:focus-visible {
		outline: 3px solid var(--p-ink);
		border-radius: 12px;
	}
	.panel {
		padding: 14px 16px;
		border-radius: 22px;
		background: var(--paper);
		color: var(--ink);
	}
</style>
