<!--
	Under a discussion question: what the pair said (phase 16). A member writes one shared line with
	their partner, either of them can change it, and it stays with the lesson. A guide sees every
	pair's line as it arrives. The pair is the heart of Bonim; this is where it leaves a trace.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { useLesson } from './state.svelte.ts';

	/** `answer`: a question with a solution under it. The two of us answer first. */
	let { blockId, answer = false }: { blockId: string; answer?: boolean } = $props();
	const lesson = useLesson();
	const page = $derived(lesson.page);
	const lines = $derived(lesson.lines.filter((l) => l.blockId === blockId));
	const ours = $derived(page.pair ? (lines.find((l) => l.pairId === page.pair!.id) ?? null) : null);
	const before = $derived(page.pair ? lines.filter((l) => l.pairId !== page.pair!.id) : []);
	const name = (uid: string) => page.names[uid] ?? '';
	const together = (ids: string[]) => ids.map(name).filter(Boolean).join(' ו־');
	const time = (at: string) => new Date(at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

	let text = $state('');
	let seen = $state('');
	// What the partner wrote arrives live; it replaces the box unless I am in the middle of changing it.
	$effect(() => {
		const now = ours?.text ?? '';
		if (now !== seen) {
			if (text === seen) text = now;
			seen = now;
		}
	});
	let busy = $state(false);
	const changed = $derived(text.trim() !== (ours?.text ?? ''));
	async function save() {
		busy = true;
		const ok = await lesson.run({ type: 'writePairLine', cohortId: page.cohort.id, courseId: page.course.id, lessonId: page.lesson.id, blockId, pairId: page.pair!.id, text });
		busy = false;
		if (ok) {
			seen = text.trim();
			text = seen;
			toast(t('pair.saved'));
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="pair-line" onclick={(e) => e.stopPropagation()}>
	{#if page.guide}
		<p class="head">{t('pair.guideTitle')}{#if lines.length}<span class="count">{lines.length}</span>{/if}</p>
		{#if lines.length}
			<ul class="lines">
				{#each lines as l (l.pairId)}
					<li><span class="who">{together(l.memberIds)}</span> <span class="said" dir="auto">{l.text}</span></li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t('pair.guideNone')}</p>
		{/if}
	{:else if page.pair}
		<label class="head" for="pl-{blockId}">{t(answer ? 'pair.answer' : 'pair.title', { names: page.pair.partners.join(' ו־') })}</label>
		<textarea id="pl-{blockId}" rows={answer ? 4 : 2} maxlength="4000" dir="auto" placeholder={t(answer ? 'pair.answerFirst' : 'pair.placeholder')} bind:value={text}></textarea>
		<div class="foot">
			<p class="hint">{ours ? t('pair.by', { name: name(ours.by), time: time(ours.at) }) : t('pair.hint')}</p>
			{#if changed}<Button tone="main" disabled={busy} onclick={save}>{t('pair.save')}</Button>{/if}
		</div>
		{#each before as l (l.pairId)}
			<p class="before"><span class="who">{t('pair.before', { names: together(l.memberIds) })}</span> <span dir="auto">{l.text}</span></p>
		{/each}
	{/if}
</div>

<style>
	.pair-line {
		margin-top: 12px;
		padding: 12px 14px 14px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.head {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--t-sm);
		font-weight: 700;
		color: var(--ink);
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.count {
		min-width: 22px;
		padding: 0 7px;
		border-radius: var(--r-pill);
		background: var(--guide);
		color: #15131f;
		font-size: var(--t-xs);
		text-align: center;
	}
	textarea {
		width: 100%;
		box-sizing: border-box;
		font: 17px/1.55 var(--font-ui);
		padding: 10px 12px;
		resize: vertical;
	}
	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		min-height: 44px;
	}
	.hint {
		margin: 0;
		font-size: var(--t-xs);
		color: var(--muted);
	}
	.lines {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.lines li {
		font-family: var(--font-ui);
		font-size: 17px;
		line-height: 1.55;
	}
	.who {
		font-family: var(--font-ui);
		font-size: var(--t-xs);
		font-weight: 700;
		color: var(--guide-deep);
		display: block;
	}
	.before {
		margin: 0;
		font-size: var(--t-sm);
		color: var(--ink-soft);
	}
</style>
