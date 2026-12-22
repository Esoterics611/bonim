<!--
	The owner's courses, and a new one from an outline. The planning prompt is copied from here.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { planCoursePrompt } from '#lib/config/prompts.ts';
	import Button from '#lib/ui/Button.svelte';
	import FilePick from '#lib/ui/FilePick.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data, form }: PageProps = $props();
	let copied = $state(false);
	let working = $state(false);
	const aiFailure = $derived(form && 'aiFailure' in form ? (form.aiFailure as string) : '');
	// Written by the server, and kept if pasted before the script runs.
	let outline = $derived(form?.outline ?? '');
	async function copyPrompt() {
		await navigator.clipboard.writeText(planCoursePrompt());
		copied = true;
	}
</script>

<PlaceTitle title={t('courses.title')} />
<PlaceHeader eyebrow={t('desk.eyebrow')} title={t('courses.title')} tone="guide" />

<div class="panel courses">
	<p><a href="/desk">{t('courses.backToDesk')}</a></p>

	{#if data.courses.length}
		<ul class="list">
			{#each data.courses as c (c.id)}
				<li>
					<a href="/desk/courses/{c.id}"><strong>{c.title}</strong></a>
					<span class="hint">{t('courses.count', { listed: c.listed, published: c.published })}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<State kind="empty" text={t('courses.none')} />
	{/if}

	<h2>{t('courses.new')}</h2>
	<form method="POST" action="?/plan" enctype="multipart/form-data" class="ai stack" onsubmit={() => setTimeout(() => (working = true))}>
		<p class="hint">{t('courses.aiPlanHint')}</p>
		<label for="material" class="label">{t('courses.material')}</label>
		<textarea id="material" name="material" dir="auto" rows="5"></textarea>
		<p class="label">{t('courses.file')}</p>
		<FilePick id="file" name="file" accept="application/pdf,text/plain,text/markdown,.md,.txt" label={t('courses.pickFile')} none={t('courses.noFile')} />
		{#if aiFailure}<p class="said refused" role="alert">{t(`ai.failure.${aiFailure}` as Key)}</p>{/if}
		{#if working}<p class="said" role="status">{t('courses.aiWorking')}</p>{/if}
		<div class="row"><Button type="submit" tone="main" disabled={working}>{t('courses.aiPlan')}</Button></div>
	</form>
	<p class="other hint">
		{t('courses.otherTool')}
		<Button tone="quiet" onclick={copyPrompt}>{copied ? t('courses.copied') : t('courses.planPrompt')}</Button>
	</p>

	<form method="POST" action="?/outline" class="ai stack">
		<input type="hidden" name="requestId" value={data.requestId} />
		<label for="outline" class="label">{t('courses.outline')}</label>
		<textarea id="outline" name="outline" dir="auto" rows="14" required spellcheck="false" bind:value={outline}></textarea>
		{#if form && 'aiWrote' in form && form.aiWrote}<p class="said" role="status">{t('courses.aiWrote')}</p>{/if}
		{#if form?.problems?.length}
			<div class="said refused" role="alert">
				<p>{t('courses.problems', { n: form.problems.length })}</p>
				<ul>{#each form.problems as p, i (i)}<li dir="auto">{p}</li>{/each}</ul>
			</div>
		{:else if form && 'checked' in form && form.checked}
			<p class="said" role="status">{t('courses.outlineOk', { title: form.title ?? '', n: form.lessons ?? 0 })}</p>
		{/if}
		<div class="row">
			<Button type="submit" name="do" value="check">{t('courses.check')}</Button>
			<Button type="submit" name="do" value="save" tone="main">{t('courses.create')}</Button>
		</div>
	</form>
	{#if data.fromCode.length}
		<h2>{t('courses.fromCode')}</h2>
		<p class="hint">{t('courses.fromCodeHint')}</p>
		<ul class="list">
			{#each data.fromCode as c (c.id)}
				<li>
					<strong dir="auto">{c.title}</strong>
					<span class="hint">{c.problems ? t('courses.codeProblems', { n: c.problems }) : t('courses.codePages', { n: c.pages })}</span>
					{#if form && 'codeId' in form && form.codeId === c.id}
						{#if form.codeProblems?.length}
							<div class="said refused" role="alert"><ul>{#each form.codeProblems as p, i (i)}<li dir="auto">{p}</li>{/each}</ul></div>
						{:else if form.codePublished !== undefined}
							<p class="said" role="status">{t('courses.codeDone', { n: form.codePublished })} <a href="/desk/courses/{c.id}">{t('courses.openCourse')}</a></p>
						{/if}
					{/if}
					<form method="POST" action="?/fromCode" class="row">
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="id" value={c.id} />
						<Button type="submit" tone={c.pages ? 'main' : 'outline'} disabled={!c.pages || c.problems > 0}>{t('courses.publishFromCode')}</Button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.courses {
		max-width: 48rem;
	}
	.list {
		list-style: none;
		padding: 4px 16px;
		margin: 12px 0 0;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.list li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding-block: 12px;
	}
	.list > li + li {
		border-top: 1px solid var(--rule);
	}
	.list a {
		min-height: var(--tap);
		display: flex;
		align-items: center;
	}
	.ai {
		margin-top: 12px;
		padding: 16px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.other {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
	}
	.label {
		font-weight: 600;
	}
	textarea[name='outline'] {
		/* Each line takes its own direction: front matter left to right, Hebrew paragraphs right to left. */
		unicode-bidi: plaintext;
		font: 14px/1.5 var(--mono, ui-monospace, monospace);
		padding: 12px;
		width: 100%;
		box-sizing: border-box;
	}
</style>
