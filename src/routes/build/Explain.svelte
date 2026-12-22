<!--
	On a card: the reader's short form and "useful or not"; the questions of Explain, the recorded
	answers (90 seconds in one go each) and the examiner's pass and score, not yet, or one more question.
	Built for a phone: scoring is four rows of four buttons and one line.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { invalidateAll } from '$app/navigation';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { Command } from '#lib/domain/commands.ts';
	import type { Card, Mark } from '#lib/domain/types.ts';
	import { citations } from '#lib/domain/sources.ts';

	type Place = { file: string; lines: string; label: string };
	let {
		c,
		cohortId,
		uid,
		examiner,
		canRead,
		busy,
		run,
		nameOf
	}: {
		c: Card;
		cohortId: string;
		uid: string;
		examiner: boolean;
		canRead: boolean;
		busy: boolean;
		run: (cmd: Command, done?: string) => Promise<boolean>;
		nameOf: (uid?: string) => string;
	} = $props();

	const owner = $derived(c.ownerId === uid);
	const asks = $derived(examiner && !owner);
	const ex = $derived(c.explanation);

	// ── The reader's form ──
	let review = $state({ works: '', question: '', suggestion: '' });
	async function sendReview() {
		if (await run({ type: 'writeReview', cohortId, key: c.key, ...review }, t('build.reviewSent'))) review = { works: '', question: '', suggestion: '' };
	}

	// ── Questions ──
	let mode: 'live' | 'recorded' = $state('recorded');
	let questions: { text: string; file: string; lines: string }[] = $state([{ text: '', file: '', lines: '' }]);
	let places: Place[] | null = $state(null);
	async function suggest() {
		const res = await working(fetch(`/build/places?c=${cohortId}&key=${c.key}`));
		places = res.ok ? (((await res.json()) as { places: Place[] }).places ?? []) : [];
	}
	function usePlace(p: Place) {
		const empty = questions.findIndex((q) => !q.text && !q.file);
		const q = { text: '', file: p.file, lines: p.lines };
		if (empty >= 0) questions[empty] = q;
		else if (questions.length < 3) questions.push(q);
	}
	async function setQuestions() {
		const qs = questions.filter((q) => q.text.trim()).map((q) => ({ text: q.text, file: q.file || undefined, lines: q.lines || undefined }));
		await run({ type: 'setQuestions', cohortId, key: c.key, mode, questions: qs }, t('build.questionsSet'));
	}
	let more = $state('');
	let why = $state('');

	// ── Recording an answer: 90 seconds, in one go ──
	const LIMIT = 90;
	let recording: number | null = $state(null);
	let left = $state(LIMIT);
	let recorder: MediaRecorder | null = null;
	async function record(q: number) {
		let stream: MediaStream;
		try {
			stream = await navigator.mediaDevices.getUserMedia({ audio: true });
		} catch {
			toast(t('build.noMic'), 'refused', 7000);
			return;
		}
		const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((x) => MediaRecorder.isTypeSupported(x)) ?? '';
		recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
		const parts: Blob[] = [];
		recorder.ondataavailable = (e) => e.data.size && parts.push(e.data);
		recorder.onstop = async () => {
			stream.getTracks().forEach((tr) => tr.stop());
			clearInterval(timer);
			recording = null;
			const blob = new Blob(parts, { type: (recorder?.mimeType || type || 'audio/webm').split(';')[0] });
			const res = await working(fetch(`/api/explain?cohort=${cohortId}&key=${c.key}&q=${q}`, { method: 'POST', headers: { 'content-type': blob.type }, body: blob }));
			if (res.ok) {
				toast(t('build.answerSaved'));
				await invalidateAll();
			} else toast(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? t('app.offline'), 'refused', 7000);
		};
		recording = q;
		left = LIMIT;
		recorder.start();
		const timer = setInterval(() => {
			left--;
			if (left <= 0) recorder?.stop();
		}, 1000);
	}

	// ── Pass and score ──
	let scoring = $state(false);
	// What a written piece quotes, beside "grounded in sources" (phase 15).
	const refs = $derived(c.piece ? citations(c.piece.md) : []);
	// For a written piece the partner's three lines are three checks: the claim, the source, a question.
	const rk = (f: 'works' | 'question' | 'suggestion') => (c.piece && !c.pr ? (`build.rW.${f}` as const) : f === 'works' ? 'build.rWorks' : f === 'question' ? 'build.rQuestion' : 'build.rSuggestion');
	const LINES = ['works', 'clear', 'tested', 'explained'] as const;
	// Written work reads two of the four marks in its own words (phase 12).
	const mk = (l: (typeof LINES)[number]) => (c.piece && !c.pr && (l === 'works' || l === 'tested') ? 'build.markW' : 'build.mark');
	let marks: Record<(typeof LINES)[number], Mark | 0> = $state({ works: 0, clear: 0, tested: 0, explained: 0 });
	let note = $state('');
	const ready = $derived(LINES.every((l) => marks[l]) && note.trim());
	async function score() {
		if (marks.explained === 1) {
			if (await run({ type: 'notYet', cohortId, key: c.key, why: note }, t('build.notYetSent'))) scoring = false;
			return;
		}
		if (await run({ type: 'scoreCard', cohortId, key: c.key, works: marks.works as Mark, clear: marks.clear as Mark, tested: marks.tested as Mark, explained: marks.explained as Mark, note }, t('build.scored'))) scoring = false;
	}
</script>

{#if c.notYet && c.stage === 'building'}
	<p class="box">{t('build.notYetWas', { why: c.notYet.why || '…' })}</p>
{/if}

<!-- The reader's short form -->
{#if c.stage === 'show' || c.stage === 'explain'}
	{#if c.review}
		<section class="box" aria-labelledby="review-{c.key}">
			<h4 id="review-{c.key}">{t('build.reviewBy', { name: nameOf(c.review.by) })}</h4>
			{#if c.review.works}<p><strong>{t(rk('works'))}</strong> <span dir="auto">{c.review.works}</span></p>{/if}
			{#if c.review.question}<p><strong>{t(rk('question'))}</strong> <span dir="auto">{c.review.question}</span></p>{/if}
			{#if c.review.suggestion}<p><strong>{t(rk('suggestion'))}</strong> <span dir="auto">{c.review.suggestion}</span></p>{/if}
			{#if c.review.useful !== undefined}
				<p class="hint">{c.review.useful ? t('build.markedUseful') : t('build.markedNotUseful')}</p>
			{:else if owner}
				<p class="hint">{t('build.wasItUseful')}</p>
				<div class="row">
					<Button tone="main" disabled={busy} onclick={() => run({ type: 'markReview', cohortId, key: c.key, useful: true }, t('build.thanksUseful'))}>{t('build.useful')}</Button>
					<Button disabled={busy} onclick={() => run({ type: 'markReview', cohortId, key: c.key, useful: false })}>{t('build.notUseful')}</Button>
				</div>
			{/if}
		</section>
	{:else if c.stage === 'show' && canRead}
		<form class="form" onsubmit={(e) => (e.preventDefault(), sendReview())}>
			<h4>{t(c.piece && !c.pr ? 'build.reviewTitleW' : 'build.reviewTitle')}</h4>
			{#if c.piece && !c.pr}<p class="cites" dir="auto">{refs.length ? t('source.cites', { list: refs.join(' · ') }) : t('source.citesNone')}</p>{/if}
			<label class="field">{t(rk('works'))}<textarea rows="2" maxlength="400" bind:value={review.works} dir="auto"></textarea></label>
			<label class="field">{t(rk('suggestion'))}<textarea rows="2" maxlength="400" bind:value={review.suggestion} dir="auto"></textarea></label>
			<label class="field">{t(rk('question'))}<textarea rows="2" maxlength="400" bind:value={review.question} dir="auto"></textarea></label>
			<Button type="submit" disabled={busy}>{t('build.sendReview')}</Button>
		</form>
	{/if}
{/if}

<!-- Explain -->
{#if c.stage === 'explain'}
	<section class="box" aria-labelledby="ex-{c.key}">
		<h4 id="ex-{c.key}">{t('build.explainTitle')}</h4>
		{#if !ex?.questions.length}
			{#if asks}
				<p class="hint">{t('build.pickPlaces')}</p>
				{#if c.pr}
					{#if places === null}<Button onclick={suggest}>{t('build.suggestPlaces')}</Button>
					{:else if !places.length}<p class="hint">{t('build.noPlaces')}</p>
					{:else}
						<ul class="places">
							{#each places as p (p.file + p.lines)}
								<li><button type="button" onclick={() => usePlace(p)}><span dir="ltr">{p.file}:{p.lines}</span><code dir="ltr">{p.label}</code></button></li>
							{/each}
						</ul>
					{/if}
				{/if}
				<form class="form" onsubmit={(e) => (e.preventDefault(), setQuestions())}>
					{#each questions as q, i (i)}
						<fieldset class="q">
							<legend>{t('build.questionN', { n: i + 1 })}</legend>
							<div class="row">
								<input aria-label={t('build.file')} placeholder={t('build.file')} bind:value={q.file} dir="ltr" maxlength="200" />
								<input aria-label={t('build.linesOf')} placeholder="12-30" bind:value={q.lines} dir="ltr" maxlength="20" class="short" />
							</div>
							<textarea aria-label={t('build.questionText')} placeholder={t('build.questionHint')} rows="2" maxlength="300" bind:value={q.text} dir="auto"></textarea>
						</fieldset>
					{/each}
					{#if questions.length < 3}<Button tone="quiet" onclick={() => questions.push({ text: '', file: '', lines: '' })}>{t('build.addQuestion')}</Button>{/if}
					<div class="row" role="radiogroup" aria-label={t('build.mode')}>
						<label><input type="radio" bind:group={mode} value="recorded" /> {t('build.modeRecorded')}</label>
						<label><input type="radio" bind:group={mode} value="live" /> {t('build.modeLive')}</label>
					</div>
					<Button type="submit" tone="main" disabled={busy || !questions.some((q) => q.text.trim())}>{t('build.askThem')}</Button>
				</form>
			{:else}
				<p class="hint">{t('build.waitQuestions')}</p>
			{/if}
		{:else}
			<ol class="questions">
				{#each ex.questions as q, i (i)}
					<li>
						<span dir="auto">{q.text}</span>
						{#if q.file}<small dir="ltr">{q.file}{q.lines ? `:${q.lines}` : ''}</small>{/if}
						{#if ex.answers?.[i]}
							<audio controls preload="none" src="/api/explain?cohort={cohortId}&key={c.key}&q={i}"></audio>
						{:else if owner && ex.mode === 'recorded'}
							{#if recording === i}
								<Button tone="now" onclick={() => recorder?.stop()}>{t('build.stopRecording', { n: left })}</Button>
							{:else}
								<Button disabled={recording !== null} onclick={() => record(i)}>{t('build.recordAnswer')}</Button>
							{/if}
						{/if}
					</li>
				{/each}
			</ol>
			{#if owner}<p class="hint">{ex.mode === 'live' ? t('build.answerLive') : t('build.answerRecorded')} {t('build.aiSay')}</p>{/if}
			{#if !owner && ex.mode === 'live'}<p class="hint">{t('build.inLiveSession')}</p>{/if}

			{#if asks}
				{#if !scoring}
					<div class="col">
						<Button tone="main" wide onclick={() => (scoring = true)}>{t('build.passScore')}</Button>
						<form class="row grow" onsubmit={(e) => (e.preventDefault(), run({ type: 'askMore', cohortId, key: c.key, question: { text: more } }, t('build.questionsSet')).then((ok) => ok && (more = '')))}>
							<input aria-label={t('build.oneMore')} placeholder={t('build.oneMore')} bind:value={more} maxlength="300" dir="auto" />
							<Button type="submit" disabled={busy || !more.trim()}>{t('build.ask')}</Button>
						</form>
						<form class="row grow" onsubmit={(e) => (e.preventDefault(), run({ type: 'notYet', cohortId, key: c.key, why }, t('build.notYetSent')))}>
							<input aria-label={t('build.notYetWhy')} placeholder={t('build.notYetWhy')} bind:value={why} maxlength="300" dir="auto" />
							<Button type="submit" disabled={busy}>{t('build.notYet')}</Button>
						</form>
					</div>
				{:else}
					<form class="form" onsubmit={(e) => (e.preventDefault(), score())}>
						{#each LINES as l (l)}
							<fieldset class="marks">
								<legend>{t(`${mk(l)}.${l}` as 'build.mark.works')}</legend>
								<div class="four">
									{#each [1, 2, 3, 4] as n (n)}
										<label class={{ on: marks[l] === n }} title={t(`${mk(l)}.${l}.${n}` as 'build.mark.works.1')}><input type="radio" name="m-{l}" value={n} bind:group={marks[l]} />{n}</label>
									{/each}
								</div>
								{#if marks[l]}<small>{t(`${mk(l)}.${l}.${marks[l]}` as 'build.mark.works.1')}</small>{/if}
								{#if l === 'tested' && c.piece && !c.pr}
									<p class="cites" dir="auto">{refs.length ? t('source.cites', { list: refs.join(' · ') }) : t('source.citesNone')}</p>
								{/if}
							</fieldset>
						{/each}
						<label class="field">{t('build.scoreNote')}<input bind:value={note} maxlength="300" required dir="auto" /></label>
						{#if marks.explained === 1}<p class="hint">{t('build.explainedLowHint')}</p>{/if}
						<div class="row">
							<Button type="submit" tone="main" disabled={busy || !ready}>{marks.explained === 1 ? t('build.notYet') : t('build.passAndShip')}</Button>
							<Button onclick={() => (scoring = false)}>{t('build.cancel')}</Button>
						</div>
					</form>
				{/if}
			{/if}
		{/if}
	</section>
{/if}

{#if c.stage === 'shipped' && c.score}
	<section class="box">
		<h4>{t('build.scoreTitle', { name: nameOf(c.score.by) })}</h4>
		<p>{LINES.map((l) => `${t(`${mk(l)}.${l}` as 'build.mark.works')} ${c.score![l]}`).join(' · ')}</p>
		<p dir="auto">{c.score.note}</p>
	</section>
{/if}

<style>
	.cites {
		margin: 6px 0 0;
		font-size: var(--t-sm);
		color: var(--source-edge);
		font-weight: 600;
	}
	.box {
		margin-top: 16px;
		padding: 14px 16px;
		background: var(--ground);
		border-radius: var(--r-card);
	}
	h4 {
		margin: 0 0 8px;
		font-size: 18px;
	}
	.box p {
		margin: 6px 0;
	}
	.hint {
		color: var(--muted);
	}
	.form,
	.col {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-top: 12px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
	}
	.row label {
		display: flex;
		gap: 6px;
		align-items: center;
		min-block-size: var(--tap);
	}
	.grow input {
		flex: 1 1 12rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	input:not([type='radio']),
	textarea {
		font: inherit;
		font-weight: 400;
		min-block-size: var(--tap);
		padding: 8px 12px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		box-sizing: border-box;
		inline-size: 100%;
	}
	.row input {
		inline-size: auto;
		flex: 1 1 8rem;
	}
	.row input.short {
		flex: 0 1 6rem;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	legend {
		font-weight: 700;
		margin-bottom: 6px;
	}
	.places {
		list-style: none;
		padding: 0;
		margin: 8px 0;
		display: grid;
		gap: 6px;
	}
	.places button {
		inline-size: 100%;
		min-block-size: var(--tap);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		padding: 8px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		text-align: start;
	}
	.places code {
		font-size: 13px;
		color: var(--muted);
		overflow: hidden;
		text-overflow: ellipsis;
		max-inline-size: 100%;
		white-space: nowrap;
	}
	.questions {
		margin: 0;
		padding-inline-start: 20px;
		display: grid;
		gap: 12px;
	}
	.questions li {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.questions small {
		color: var(--muted);
	}
	audio {
		inline-size: 100%;
	}
	.four {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 6px;
	}
	.four label {
		min-block-size: var(--tap);
		display: grid;
		place-items: center;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		font-weight: 700;
		cursor: pointer;
	}
	.four label.on {
		background: var(--ink);
		color: var(--paper);
	}
	.four input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.four label:focus-within {
		outline: 3px solid var(--member);
	}
	.marks small {
		color: var(--muted);
	}
</style>
