<!-- What a course shows before anyone joins, with its poster as it is written (atlas/ONBOARDING.md, 35). -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { FACE, PLAIN_DRAWING } from '#lib/domain/face.ts';
	import type { Course } from '#lib/domain/types.ts';
	import Poster from '#lib/app/courses/Poster.svelte';
	import Button from '#lib/ui/Button.svelte';

	let { course, sections, requestId, problems, saved }: { course: Course; sections: { key: string; title: string; lesson: string }[]; requestId: string; problems: string[]; saved: boolean } = $props();
	// The form is drawn again after each save, so it starts from what is stored.
	// svelte-ignore state_referenced_locally
	const f = course.face;
	let question = $state(f?.question ?? '');
	let tone = $state(f?.tone ?? 'full');
	// Bound, so what was typed before the script arrived stays.
	// svelte-ignore state_referenced_locally
	const v = $state({ about: f?.about ?? '', hold: f?.hold ?? '', holdLine: f?.holdLine ?? '', needs: f?.needs ?? '', hours: f?.hours ?? '', open: f?.open ?? '', parts: Object.fromEntries((course.workshops ?? []).map((w) => [w.id, f?.parts?.[w.id] ?? ''])) as Record<string, string> });
	const poster = $derived({ id: course.id, title: course.title.he, question: question || '…', weeks: course.weeks, english: course.language === 'en', field: course.field ?? ('stat' as const), tone, drawing: f?.drawing ?? PLAIN_DRAWING });
	const all = $derived(course.lessons.every((l) => l.id));
</script>

<details open={problems.length > 0 || saved || !f || undefined}>
	<summary><h2>{t('face.title')}</h2></summary>
	<p>{t('face.hint')}</p>
	<div class="sides">
		<form method="POST" action="?/face">
			<input type="hidden" name="requestId" value={requestId} />
			<label>{t('face.question')}<input name="question" bind:value={question} maxlength={FACE.question} dir="auto" required /><small>{t('face.questionHint')}</small></label>
			<label>{t('face.about')}<textarea name="about" rows="4" maxlength={FACE.about} dir="auto" required bind:value={v.about}></textarea></label>
			<label>{t('face.hold')}<input name="hold" bind:value={v.hold} maxlength={FACE.hold} dir="auto" /></label>
			<label>{t('face.holdLine')}<input name="hold_line" bind:value={v.holdLine} maxlength={FACE.holdLine} dir="auto" /></label>
			<label>{t('face.needs')}<input name="needs" bind:value={v.needs} maxlength={FACE.needs} dir="auto" /></label>
			<label>{t('face.hours')}<input name="hours" bind:value={v.hours} maxlength="12" dir="ltr" /></label>
			<label>{t('face.open')}<select name="open" bind:value={v.open}><option value="">{t('face.openNone')}</option>{#each sections as s (s.key)}<option value={s.key}>{s.lesson}: {s.title}</option>{/each}</select></label>
			{#each course.workshops ?? [] as w (w.id)}<label>{t('face.part', { part: w.title })}<input name="part-{w.id}" bind:value={v.parts[w.id]} maxlength={FACE.part} dir="auto" /></label>{/each}
			<fieldset><legend>{t('face.tone')}</legend>{#each ['full', 'pale', 'ink'] as const as x (x)}<label class="one"><input type="radio" name="tone" value={x} bind:group={tone} />{t(`face.tone.${x}`)}</label>{/each}</fieldset>
			{#each problems as p, i (i)}<p class="bad" role="alert" dir="auto">{p}</p>{/each}
			{#if saved}<p role="status">{t(all ? 'face.saved' : 'face.notShown')}</p>{/if}
			<div class="end"><Button type="submit" tone="main">{t('face.save')}</Button>{#if f}<Button href="/c/{course.id}" tone="quiet">{t('face.see')}</Button>{/if}</div>
		</form>
		<div class="look"><b>{t('face.look')}</b><Poster c={poster} /><small>{t('face.drawingHint')}</small></div>
	</div>
</details>

<style>
	summary {
		min-block-size: 44px;
		cursor: pointer;
	}
	summary h2 {
		display: inline;
	}
	.sides {
		display: grid;
		gap: 22px;
	}
	form {
		display: grid;
		gap: 12px;
	}
	label {
		display: grid;
		gap: 5px;
		font-weight: 600;
	}
	small {
		color: var(--muted);
		font-weight: 400;
	}
	:is(input:not([type='radio']), textarea, select) {
		inline-size: 100%;
		min-block-size: 46px;
		box-sizing: border-box;
		padding: 10px 14px;
		border: 2px solid var(--rule-strong);
		border-radius: 16px;
		background: var(--paper);
		color: var(--ink);
		font: 400 16.5px/1.4 var(--font-ui);
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 20px;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		padding: 0;
		font-weight: 600;
	}
	.one {
		display: flex;
		align-items: center;
		gap: 8px;
		min-block-size: 44px;
		font-weight: 400;
	}
	.bad {
		color: var(--live);
	}
	.end {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.look {
		display: grid;
		gap: 10px;
		align-content: start;
		max-inline-size: 340px;
	}
	@media (min-width: 900px) {
		.sides {
			grid-template-columns: 1fr 300px;
		}
		.look {
			position: sticky;
			inset-block-start: 20px;
			align-self: start;
		}
	}
</style>
