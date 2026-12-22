<!-- The course's field and its workshops, without writing the outline by hand (phase 23, H-O1). -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Course } from '#lib/domain/types.ts';
	import Button from '#lib/ui/Button.svelte';

	let { course, requestId, problems, saved }: { course: Course; requestId: string; problems: string[]; saved: boolean } = $props();
	const FIELDS = ['stat', 'phys', 'econ', 'law', 'hist', 'code', 'write'] as const;
	// The form is drawn again after each save, so it starts from what is stored.
	// svelte-ignore state_referenced_locally
	let rows = $state((course.workshops ?? []).map((w) => ({ id: w.id, title: w.title, makes: w.makes, seats: String(w.seats ?? 6), opensAfter: w.opensAfter ? String(w.opensAfter) : '', lessons: w.lessons })));
	const at = (n: number) => rows.findIndex((w) => w.lessons.includes(n));
	function put(n: number, i: number) {
		rows.forEach((w, j) => (w.lessons = j === i ? [...w.lessons.filter((x) => x !== n), n].sort((a, b) => a - b) : w.lessons.filter((x) => x !== n)));
	}
</script>

<details open={problems.length > 0 || saved || undefined}>
	<summary><h2>{t('courses.shapeTitle')}</h2></summary>
	<form method="POST" action="?/shape" class="stack">
		<input type="hidden" name="requestId" value={requestId} />
		<fieldset>
			<legend>{t('courses.field')}</legend>
			<div class="fields">
				{#each FIELDS as f (f)}<label style:--f="var(--f-{f})" style:--on="var(--f-{f}-on)"><input type="radio" name="field" value={f} checked={(course.field ?? 'stat') === f} required />{t(`field.${f}` as Key)}</label>{/each}
			</div>
		</fieldset>
		<h3>{t('courses.workshops')}</h3>
		<p>{t('courses.workshopsHint')}</p>
		{#each rows as w, i (i)}
			<fieldset class="w">
				<legend>{t('courses.workshopN', { n: i + 1 })}</legend>
				<input type="hidden" name="w-id" value={w.id} />
				<label>{t('courses.wTitle')}<input name="w-title" bind:value={w.title} maxlength="80" dir="auto" required /></label>
				<label>{t('courses.wMakes')}<input name="w-makes" bind:value={w.makes} maxlength="200" dir="auto" required /></label>
				<div class="two">
					<label>{t('courses.wSeats')}<input name="w-seats" type="number" min="2" max="12" bind:value={w.seats} /></label>
					<label>{t('courses.wOpens')}<input name="w-opensAfter" type="number" min="1" max="60" bind:value={w.opensAfter} placeholder={t('courses.wOpensHint')} /></label>
				</div>
				<Button tone="quiet" onclick={() => (rows = rows.filter((_, j) => j !== i))}>{t('courses.wDrop')}</Button>
			</fieldset>
		{/each}
		<Button onclick={() => rows.push({ id: '', title: '', makes: '', seats: '6', opensAfter: '', lessons: [] })}>{t('courses.wAdd')}</Button>
		{#if rows.length}
			<ul>
				{#each course.lessons as l (l.n)}
					<li><label><span dir="auto">{l.n}. {l.title}</span><select name="l-{l.n}" value={String(at(l.n))} onchange={(e) => put(l.n, Number(e.currentTarget.value))}><option value="-1">{t('courses.wNone')}</option>{#each rows as w, i (i)}<option value={String(i)}>{w.title || t('courses.workshopN', { n: i + 1 })}</option>{/each}</select></label></li>
				{/each}
			</ul>
		{/if}
		{#each problems as p, i (i)}<p class="bad" role="alert" dir="auto">{p}</p>{/each}
		{#if saved}<p role="status">{t('courses.shapeSaved')}</p>{/if}
		<Button type="submit" tone="main">{t('courses.shapeSave')}</Button>
	</form>
</details>

<style>
	summary {
		min-block-size: 44px;
		cursor: pointer;
	}
	summary h2 {
		display: inline;
	}
	form,
	.w {
		display: grid;
		gap: 12px;
	}
	form > :global(.btn) {
		justify-self: start;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}
	.w {
		padding: 14px 16px;
		border-radius: 22px;
		background: var(--p-card);
	}
	legend {
		font-weight: 700;
	}
	.w legend {
		float: inline-start;
		inline-size: 100%;
	}
	.fields {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block-start: 8px;
	}
	.fields label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-block-size: 44px;
		padding-inline: 16px;
		border-radius: 22px;
		background: var(--f);
		color: var(--on);
		font-weight: 700;
	}
	.w label {
		display: grid;
		gap: 4px;
	}
	.two {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.two input {
		inline-size: 100%;
		box-sizing: border-box;
	}
	ul {
		list-style: none;
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
	}
	li label {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 11rem);
		align-items: center;
		gap: 10px;
	}
	p {
		margin: 0;
	}
	.bad {
		font-weight: 700;
	}
</style>
