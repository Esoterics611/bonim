<!--
	One course at the desk: the lessons in its outline, a workbench for one lesson at a time
	(prompt, paste, check, see, publish), the outline itself, and the cohorts that take it.
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import Face from './Face.svelte';
	import Shape from './Shape.svelte';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { fixLessonPrompt, writeLessonPrompt } from '#lib/config/prompts.ts';
	import Tool from '#lib/app/path/play/Tool.svelte';
	import Button from '#lib/ui/Button.svelte';
	import FilePick from '#lib/ui/FilePick.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data, form }: PageProps = $props();
	const lessonForm = $derived(form && 'n' in form ? form : null);
	const outlineForm = $derived(form && 'outline' in form ? form : null);
	const w = $derived(data.working);
	// Written by the server, kept if typed or pasted before the script runs, reset for each lesson.
	let source = $derived(lessonForm?.source ?? data.published?.source ?? '');
	let outline = $derived(outlineForm?.outline ?? data.outline);

	let copied = $state('');
	let working = $state('');
	// A failed write comes back without a lesson; a failed change comes back with the lesson it was given.
	const failure = $derived(lessonForm && 'aiFailure' in lessonForm ? (lessonForm.aiFailure as string) : '');
	const writeFailed = $derived(failure && !('source' in (lessonForm ?? {})) ? failure : '');
	const changeFailed = $derived(failure && 'source' in (lessonForm ?? {}) ? failure : '');
	const aiWrote = $derived(!!lessonForm && 'aiWrote' in lessonForm);
	async function copy(what: string, text: string) {
		await navigator.clipboard.writeText(text);
		copied = what;
	}
	const kicker = (kind: string) =>
		({ guide: t('courses.guideNote'), show: t('page.show'), discuss: t('page.discuss'), ship: t('page.ship') })[kind] ?? '';
</script>

<PlaceTitle title={data.course.title.he} />
<PlaceHeader eyebrow={t('courses.eyebrow')} title={data.course.title.he} tone="guide" />

<div class="panel course">
	<p><a href="/desk/courses">{t('courses.all')}</a></p>
	{#if data.course.for}<p class="hint" dir="auto">{t('courses.for')}: {data.course.for}</p>{/if}
	{#if data.course.endsWith}<p class="hint" dir="auto">{t('courses.endsWith')}: {data.course.endsWith}</p>{/if}

	{#key data.requestId}<Face course={data.course} sections={data.sections} requestId={data.requestId} problems={form && 'faceProblems' in form ? (form.faceProblems ?? []) : []} saved={!!form && 'faced' in form} />{/key}

	{#key data.requestId}<Shape course={data.course} requestId={data.requestId} problems={form && 'shapeProblems' in form ? (form.shapeProblems ?? []) : []} saved={!!form && 'shaped' in form} />{/key}

	<h2>{t('courses.lessons')}</h2>
	<ol class="lessons">
		{#each data.course.lessons as l (l.n)}
			<li class={{ on: w?.n === l.n }}>
				<div>
					<strong dir="auto">{l.n}. {l.title}</strong>
					<span class="hint">{t('learn.week', { n: l.week })} · {l.id ? t('courses.published') : t('courses.notYet')}</span>
					<span class="hint" dir="auto">{t('page.ship')}: {l.ship}</span>
				</div>
				<div class="row">
					<Button href="?n={l.n}#work" tone={l.id ? 'outline' : 'main'}>{l.id ? t('courses.change') : t('courses.write')}</Button>
					{#if l.id}<Button href="/learn/{data.course.id}/{l.id}" tone="quiet">{t('courses.open')}</Button>{/if}
				</div>
			</li>
		{/each}
	</ol>

	{#if w}
		<section id="work" class="work" aria-labelledby="work-title">
			<h2 id="work-title" dir="auto">{t('courses.work', { n: w.n })}: {w.title}</h2>
			<form method="POST" action="?n={w.n}&/write#work" enctype="multipart/form-data" class="ai stack" onsubmit={() => setTimeout(() => (working = 'write'))}>
				<input type="hidden" name="n" value={w.n} />
				<p class="hint">{t('courses.aiWriteHint')}</p>
				<label for="material" class="label">{t('courses.material')}</label>
				<textarea id="material" name="material" dir="auto" rows="4"></textarea>
				<p class="label">{t('courses.file')}</p>
				<FilePick id="file" name="file" accept="application/pdf,text/plain,text/markdown,.md,.txt" label={t('courses.pickFile')} none={t('courses.noFile')} />
				{#if writeFailed}<p class="said refused" role="alert">{t(`ai.failure.${writeFailed}` as Key)}</p>{/if}
				{#if working === 'write'}<p class="said" role="status">{t('courses.aiWorking')}</p>{/if}
				<div class="row"><Button type="submit" tone="main" disabled={!!working}>{t('courses.aiWrite')}</Button></div>
			</form>
			<div class="other hint">
				{t('courses.otherTool')}
				<Button tone="quiet" onclick={() => copy('lesson', writeLessonPrompt(data.course, w.n))}>{copied === 'lesson' ? t('courses.copied') : t('courses.lessonPrompt')}</Button>
				{#if data.published}
					<Button tone="quiet" onclick={() => copy('back', data.published!.source)}>{copied === 'back' ? t('courses.copied') : t('courses.copyBack')}</Button>
				{/if}
			</div>
			<form
				method="POST"
				action="?n={w.n}&/lesson#work"
				class="stack"
				onsubmit={(e) => {
					if (e.submitter?.getAttribute('formaction')?.includes('/change')) setTimeout(() => (working = 'change'));
				}}
			>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="n" value={w.n} />
				<label for="source" class="label">{t('courses.paste')}</label>
				{#if aiWrote}<p class="said" role="status">{t('courses.aiWrote')}</p>{/if}
				{#if !source.trim() && page.url.searchParams.get('change')}
					<!-- From the cohort summary: what members said, kept until the lesson's text is here to change. -->
					<div class="said" role="status"><p>{t('courses.membersSaid')}</p><p dir="auto">{page.url.searchParams.get('change')}</p></div>
				{/if}
				<textarea id="source" name="source" dir="auto" rows="18" required spellcheck="false" bind:value={source}></textarea>

				{#if lessonForm?.problems?.length}
					<div class="said refused" role="alert">
						<p>{t('courses.problems', { n: lessonForm.problems.length })}</p>
						<ul>{#each lessonForm.problems as p, i (i)}<li dir="auto">{p}</li>{/each}</ul>
						<div class="row">
							<Button tone="quiet" onclick={() => copy('fix', fixLessonPrompt(lessonForm.source ?? '', lessonForm.problems ?? []))}>{copied === 'fix' ? t('courses.copied') : t('courses.fixPrompt')}</Button>
						</div>
					</div>
				{/if}
				{#if source.trim()}
					<div class="change">
						<label for="change" class="label">{t('courses.changeLabel')}</label>
						<textarea id="change" name="change" dir="auto" rows="2" maxlength="500" placeholder={t('courses.changePlaceholder')} value={lessonForm && 'change' in lessonForm ? String(lessonForm.change) : (page.url.searchParams.get('change') ?? '')}></textarea>
						<p class="hint">{t('courses.changeHint')}</p>
						{#if changeFailed}<p class="said refused" role="alert">{t(`ai.failure.${changeFailed}` as Key)}</p>{/if}
						{#if working === 'change'}<p class="said" role="status">{t('courses.aiWorking')}</p>{/if}
						<div class="row"><Button type="submit" formaction="?n={w.n}&/change#work" disabled={!!working}>{t('courses.aiChange')}</Button></div>
					</div>
				{/if}
				{#if lessonForm && 'publishedId' in lessonForm && lessonForm.publishedId}
					<p class="said" role="status">
						{t('courses.publishedNow')} <a href="/learn/{data.course.id}/{lessonForm.publishedId}">{t('courses.open')}</a>
					</p>
				{/if}
				{#if lessonForm?.shape}
					<div class="shape" role="status">
						<h3>{t('courses.shape')}</h3>
						<ul>
							<li>{t('courses.shapePortions', { n: lessonForm.shape.portions })} · {t('courses.shapeWords', { n: lessonForm.shape.words })}</li>
							{#if !lessonForm.shape.portions}
								<li class="warn">{t('courses.shapeNoPortions')}</li>
							{:else if lessonForm.shape.portionsWithoutDiscuss.length}
								<li class="warn" dir="auto">{t('courses.shapeNoDiscuss', { list: lessonForm.shape.portionsWithoutDiscuss.join(', ') })}</li>
							{:else}
								<li>{t('courses.shapeOk')}</li>
							{/if}
							{#if lessonForm.removed?.length}<li class="warn">{t('courses.removed', { list: lessonForm.removed.join(', ') })}</li>{/if}
						</ul>
					</div>
				{/if}

				<div class="row">
					<Button type="submit" name="do" value="check">{t('courses.check')}</Button>
					<Button type="submit" name="do" value="publish" tone="main">{t('courses.publish')}</Button>
				</div>
			</form>

			{#if lessonForm?.preview?.length}
				<section class="preview" aria-labelledby="preview-title">
					<h3 id="preview-title">{t('courses.preview')}</h3>
					{#each lessonForm.preview as b (b.id)}
						<div class="b kind-{b.kind}">
							{#if kicker(b.kind)}<p class="kicker">{kicker(b.kind)}</p>{/if}
							<!-- Rendered on the server from checked Markdown (render.ts allows no raw HTML). -->
							{#if b.play}<div class="try-tool"><Tool play={b.play} blockId={b.id} /></div>{:else}<div class="md">{@html b.html}</div>{/if}
						</div>
					{/each}
				</section>
			{/if}
		</section>
	{/if}

	<details class="plan" open={!!outlineForm}>
		<summary><h2>{t('courses.outline')}</h2></summary>
		<p class="hint">{t('courses.outlineHint')}</p>
		<form method="POST" action="?/outline" class="stack">
			<input type="hidden" name="requestId" value={data.requestId} />
			<textarea name="outline" dir="auto" rows="14" spellcheck="false" aria-label={t('courses.outline')} bind:value={outline}></textarea>
			{#if outlineForm?.problems?.length}
				<div class="said refused" role="alert">
					<ul>{#each outlineForm.problems as p, i (i)}<li dir="auto">{p}</li>{/each}</ul>
				</div>
			{/if}
			{#if form && 'outlineSaved' in form}<p class="said" role="status">{t('courses.saved')}</p>{/if}
			<div class="row"><Button type="submit" tone="main">{t('courses.saveOutline')}</Button></div>
		</form>
	</details>

	<h2>{t('courses.cohorts')}</h2>
	{#if form && 'cohortError' in form}<p class="said refused" role="alert">{form.cohortError}</p>{/if}
	<ul class="cohorts">
		{#each data.cohorts as c (c.id)}
			<li>
				<span dir="auto">{c.name}</span>
				{#if c.has}
					<span class="hint">{t('courses.inCohort')}</span>
				{:else}
					<form method="POST" action="?/addToCohort">
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={c.id} />
						<Button type="submit">{t('courses.addToCohort')}</Button>
					</form>
				{/if}
			</li>
		{:else}
			<li class="hint">{t('courses.noCohorts')}</li>
		{/each}
	</ul>
</div>

<style>
	/* A tool in the preview, as it stands in its try. */
	.try-tool {
		--f: var(--f-stat);
		--on: var(--f-stat-on);
		--pale: var(--f-stat-pale);
		max-inline-size: 480px;
		padding: 16px;
		border-radius: 26px;
		background: var(--f-stat-pale);
		color: var(--p-ink);
	}
	.course {
		max-width: 64rem;
	}
	.lessons,
	.cohorts {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.lessons li,
	.cohorts li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 8px 12px;
		padding-block: 12px;
		border-bottom: 1px solid var(--rule);
	}
	.lessons li > div:first-child {
		display: flex;
		flex-direction: column;
		gap: 2px;
		flex: 1 1 16rem;
	}
	.lessons li.on {
		background: var(--guide-weak);
		margin-inline: -12px;
		padding-inline: 12px;
	}
	.hint {
		margin: 0;
		color: var(--muted);
	}
	.work {
		margin-top: 18px;
		border-top: 2px solid var(--ink);
		scroll-margin-top: 12px;
	}
	.steps {
		padding-inline-start: 20px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.label {
		font-weight: 600;
	}
	.ai,
	.change {
		padding: 16px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.change {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.other {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
		margin-block: 8px;
	}
	textarea[name='source'],
	textarea[name='outline'] {
		/* Each line takes its own direction: front matter left to right, Hebrew paragraphs right to left. */
		unicode-bidi: plaintext;
		font: 14px/1.5 var(--mono, ui-monospace, monospace);
		padding: 10px;
		border: 1px solid var(--rule-strong);
		border-radius: 8px;
		background: var(--paper);
		color: var(--ink);
		width: 100%;
		box-sizing: border-box;
	}
	.shape h3,
	.preview h3 {
		font-size: 18px;
		margin: 12px 0 4px;
	}
	.shape ul {
		margin: 0;
		padding-inline-start: 20px;
	}
	.warn {
		font-weight: 600;
	}
	.preview {
		border: 1px solid var(--rule);
		border-radius: var(--r-card, 12px);
		padding: 4px 16px 16px;
		margin-top: 16px;
		font-size: 18px;
		line-height: 1.6;
	}
	.b {
		margin-block: 12px;
	}
	.kicker {
		margin: 0 0 4px;
		font-size: 13px;
		font-weight: 600;
	}
	.kind-guide,
	.kind-show {
		background: var(--guide-weak);
		padding: 8px 12px;
	}
	.kind-discuss {
		border-inline-start: 4px solid var(--ink);
		padding-inline-start: 12px;
	}
	.kind-ship {
		background: var(--ink);
		color: var(--paper);
		border-radius: 12px;
		padding: 10px 14px;
	}
	.preview :global(pre) {
		overflow-x: auto;
		background: var(--ink);
		color: var(--paper);
		padding: 10px;
		font-size: 14px;
	}
	.plan summary {
		cursor: pointer;
		min-height: var(--tap);
		margin-top: 18px;
	}
	.plan summary h2 {
		display: inline;
	}
</style>
