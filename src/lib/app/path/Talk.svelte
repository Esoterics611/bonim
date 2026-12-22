<!--
	What people say about one paragraph, table or example of a book. On a computer it stands in the
	margin beside it; on a phone it opens under it. One is open at a time, so the page stays a page.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import Notes from '../lesson/Notes.svelte';
	import Questions from '../lesson/Questions.svelte';
	import { useLesson } from '../lesson/state.svelte.ts';

	let { blockId, near = false, open = $bindable() }: { blockId: string; near?: boolean; open: string | null } = $props();
	const lesson = useLesson();
	const n = $derived(lesson.countQuestions(blockId));
	const notes = $derived(lesson.notesFor(blockId).length);
	const latest = $derived(lesson.questions.filter((q) => q.blockId === blockId).at(-1));
	const here = $derived(open === blockId);
	const label = $derived([n === 1 ? t('page.questions1') : n ? t('page.questions', { n }) : t('try.ask'), ...(notes ? [notes === 1 ? t('page.notes1') : t('page.notes', { n: notes })] : [])].join(' · '));
	function toggle() {
		open = here ? null : blockId;
		if (!here && !n) lesson.asking = blockId;
	}
</script>

<div class={['talk', { some: n || notes, near, here }]}>
	<button type="button" aria-expanded={here} aria-controls="t-{blockId}" onclick={toggle}>
		<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M4 5.5h16v11H11l-5 4v-4H4z" /></svg>
		<span dir="rtl">{label}</span>
	</button>
	{#if latest && !here}
		<!-- The margin shows what was said, not only that something was. -->
		<button type="button" class="peek" tabindex="-1" aria-hidden="true" onclick={toggle}><b dir="auto">{latest.authorName}</b><span dir="auto">{latest.body}</span></button>
	{/if}
	{#if here}
		<div class="panel" id="t-{blockId}" dir="rtl">
			{#if notes || lesson.page.guide}<Notes {blockId} prefix="t" />{/if}
			<Questions {blockId} prefix="t" />
		</div>
	{/if}
</div>

<style>
	button {
		border: 0;
		background: none;
		color: var(--ink);
		font: 500 15px var(--font-ui);
		cursor: pointer;
	}
	.talk > button:first-child {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-block-size: 44px;
		padding: 0;
	}
	svg path {
		fill: none;
		stroke: currentcolor;
		stroke-width: 2.2;
		stroke-linejoin: round;
	}
	.some svg path {
		fill: var(--member);
		stroke: var(--member);
	}
	button:focus-visible {
		outline: 3px solid var(--ink);
		border-radius: 12px;
	}
	.peek {
		display: none;
	}
	.panel {
		padding: 14px 16px;
		border-radius: 22px;
		background: var(--ground);
	}
	/* A phone keeps the text whole: the way to ask comes with a touch on the paragraph, or with the keyboard. */
	@media (max-width: 1179.98px) {
		.talk:not(.some, .near, .here):not(:focus-within) {
			block-size: 0;
			overflow: hidden;
		}
	}
	@media (min-width: 1180px) {
		.talk {
			position: absolute;
			inset-block-start: -8px;
			/* The text's own direction decides which margin: the one where its lines end. */
			inset-inline: auto;
			inline-size: 280px;
			z-index: 0;
		}
		/* What was said covers the quiet marks of the lines under it, until one of them is touched. */
		.some {
			z-index: 1;
		}
		.some > button {
			background: var(--paper);
		}
		:global(.block:hover) > .talk {
			z-index: 2;
		}
		.talk:not(.some, .here) > button:first-child {
			opacity: 0.42;
			transition: opacity 120ms;
		}
		.talk:not(.some, .here) span {
			opacity: 0;
			transition: opacity 120ms;
		}
		:global(.block:hover) > .talk > button:first-child,
		:global(.block:hover) > .talk span,
		.talk:focus-within > button:first-child,
		.talk:focus-within span {
			opacity: 1 !important;
		}
		.here {
			z-index: 3;
		}
		.panel {
			max-block-size: 70vh;
			overflow: auto;
			box-shadow: 0 18px 44px -18px rgb(21 19 31 / 0.45);
			background: var(--paper);
		}
		.peek {
			display: grid;
			gap: 2px;
			inline-size: fit-content;
			max-inline-size: 100%;
			padding: 0 0 8px;
			text-align: start;
			line-height: 1.4;
		}
		.peek span {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
			overflow: hidden;
			color: var(--ink-soft);
			font-weight: 400;
		}
	}
</style>
