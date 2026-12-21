<!-- The course as pages (design/Print.png). On the screen: a bar with one button, then the pages.
     On paper: A4, Hebrew opening from the right, the course and lesson on top of each page, the
     page number, and on a member's copy their name at the foot. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import { brand } from '#lib/config/brand.ts';

	let { data }: PageProps = $props();
	const q = (s: string) => `"${s.replace(/[\\"]/g, '\\$&').replace(/\n/g, ' ')}"`;
	const box = 'font-family: Rubik, sans-serif; font-size: 9.5pt; vertical-align: bottom; padding-bottom: 2.5mm; border-bottom: 1.4pt solid #16150f;';
	const date = (s: string) => new Date(s).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });

	// Each lesson of each copy is a named page: its own words on top, the copy's name at the foot.
	const pageCss = $derived.by(() => {
		const foot = (who: string | null) => (who ? `@bottom-center { content: ${q(t('print.copyOf', { name: who }))}; font-family: Rubik, sans-serif; font-size: 8.5pt; color: #5c594d; }` : '');
		let css = `@page { size: A4; margin: 21mm 15mm 18mm; }
@page :left { margin-right: 21mm; margin-left: 14mm; }
@page :right { margin-left: 21mm; margin-right: 14mm; }`;
		// A browser cannot start the page count again for each copy: a member's copy has no page numbers,
		// and the lesson on top of each page says where one is.
		const num = (who: string | null) => (who ? '' : `@top-left { content: counter(page); ${box} }`);
		data.copies.forEach((who, c) => {
			css += `\n@page cover${c} { margin: 25mm 20mm; ${foot(who)} }`;
			css += `\n@page front${c} { @top-right { content: ${q(data.course.title)}; ${box} } @top-center { content: ''; ${box} } ${num(who)} ${foot(who)} }`;
			for (const l of data.lessons)
				css += `\n@page l${l.n}c${c} { @top-right { content: ${q(data.course.title)}; ${box} } @top-center { content: ${q(t('print.lesson', { n: l.n }))}; ${box} } ${num(who)} ${foot(who)} }`;
		});
		return `<style>${css}</style>`;
	});
</script>

<PlaceTitle title={`${data.course.title} · ${t('print.title')}`} />
<svelte:head>{@html pageCss}</svelte:head>

<div class="bar">
	<div class="what">
		<p class="eyebrow">{data.cohort.name}</p>
		<h1>{data.handout ? t('print.handoutOf', { n: data.lessons[0]?.n ?? '', title: data.lessons[0]?.title ?? '' }) : t('print.bookOf', { title: data.course.title })}</h1>
		<p class="hint">
			{data.copies[0] ? t('print.copiesFor', { n: data.copies.length }) : t('print.oneCopy')} · {t('print.howToSave')}
		</p>
		{#if data.copies[0]}<p class="hint honest">{t('print.namesHonest')}</p>{/if}
	</div>
	<div class="go">
		<Button tone="main" onclick={() => print()}>{t('print.print')}</Button>
		<Button href="/desk?c={data.cohort.id}#s-print">{t('print.back')}</Button>
	</div>
</div>

{#if !data.lessons.length}
	<p class="none">{t('print.noLessons')}</p>
{/if}

{#each data.copies as who, c (c)}
	<article class={["copy", { handout: data.handout }]}>
		{#if !data.handout}
			<section class="sheet cover" style:page="cover{c}">
				<p class="mark">{brand.mark}</p>
				<h1>{data.course.title}</h1>
				<p class="sub">{data.cohort.name} · {t('print.from', { date: date(data.cohort.startsOn) })}</p>
				{#if who}<p class="who">{t('print.copyOf', { name: who })}</p>{/if}
			</section>
			<section class="sheet toc" style:page="front{c}">
				<h2>{t('print.contents')}</h2>
				<ol>
					{#each data.lessons as l (l.id)}
						<li><span class="n">{l.n}</span><span class="t">{l.title}</span><span class="w">{t('print.week', { n: l.week })}</span></li>
					{/each}
				</ol>
			</section>
		{/if}
		{#each data.lessons as l (l.id)}
			<section class="sheet lesson" style:page="l{l.n}c{c}" lang={l.locale} dir={l.locale === 'he' ? 'rtl' : 'ltr'}>
				<div class="row head">
					<div class="notes"></div>
					<div class="text"><p class="kicker">{t('print.lessonWeek', { n: l.n, week: l.week })}</p><h1>{l.title}</h1></div>
					<div class="qs"></div>
				</div>
				{#each l.rows as r (r.id)}
					<div class="row k-{r.kind}">
						<div class="notes">
							{#each r.notes as n, i (i)}<p><b>{#if n.who}<bdi>{n.who}</bdi>{:else}{t('print.guideNote')}{/if}.</b> <bdi>{n.body}</bdi></p>{/each}
						</div>
						<div class="text">
							{#if r.kind === 'ship'}<div class="ship"><b>{t('print.ship')}</b>{@html r.html}</div>{:else}{@html r.html}{/if}
						</div>
						<div class="qs">
							{#each r.questions as k, i (i)}
								<p><b>{k.who ? t('print.askedBy', { name: k.who }) : t('print.asked')}</b> <bdi>{k.body}</bdi></p>
								{#each k.answers as a, j (j)}<p class="answer"><b>{a.guide ? t('print.guideAnswer') : t('print.answer')}</b> <bdi>{a.body}</bdi></p>{/each}
							{/each}
						</div>
					</div>
				{/each}
				<div class="row end">
					<div class="notes"></div>
					<div class="text">
						{#if !l.hasShip && l.ship}<div class="ship"><b>{t('print.ship')}</b><p>{l.ship}</p></div>{/if}
						{#if l.explain.length}
							<div class="explain">
								<p class="label">{t('print.explain')}</p>
								{#each l.explain as e, i (i)}<p class="prompt">{e}</p><span class="line"></span><span class="line"></span>{/each}
							</div>
						{/if}
					</div>
					<div class="qs"></div>
				</div>
			</section>
		{/each}
	</article>
{/each}

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		padding: 22px 20px;
		background: var(--guide);
		color: var(--on-guide);
	}
	.bar h1 {
		font-size: 28px;
		line-height: 1.1;
	}
	.eyebrow,
	.hint {
		margin: 0;
		font-size: 15px;
	}
	.hint {
		margin-block-start: 6px;
		max-inline-size: 46rem;
	}
	.honest {
		font-weight: 600;
	}
	.go {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	.none {
		padding: 20px;
	}

	/* On the screen: sheets on the ground, about as wide as A4. */
	.copy {
		background: var(--ground);
		padding: 20px 10px;
		display: grid;
		gap: 20px;
		justify-items: center;
	}
	.sheet {
		background: #fff;
		color: #16150f;
		inline-size: min(100%, 210mm);
		padding: 18mm 14mm;
		box-shadow: 0 1px 4px rgb(0 0 0 / 0.12);
		font-family: var(--font-ui);
	}
	.cover {
		min-block-size: 240mm;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		border-block-start: 14mm solid var(--guide);
	}
	.cover .mark {
		font-family: var(--font-page);
		font-size: 22pt;
		margin: 0 0 auto;
	}
	.cover h1 {
		font-family: var(--font-page);
		font-size: 44pt;
		line-height: 1.05;
		margin: 0 0 6mm;
	}
	.cover .sub {
		font-size: 14pt;
		margin: 0;
	}
	.cover .who {
		margin: 10mm 0 0;
		font-size: 12pt;
	}
	.toc h2 {
		font-family: var(--font-page);
		font-size: 26pt;
	}
	.toc ol {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.toc li {
		display: grid;
		grid-template-columns: 12mm 1fr auto;
		gap: 4mm;
		padding: 3mm 0;
		border-block-end: 0.6pt solid #dddacb;
		font-size: 12pt;
	}
	.toc .n {
		font-family: var(--font-page);
		font-weight: 700;
	}
	.toc .w {
		color: #5c594d;
	}

	/* A lesson: notes | text | kept questions, one row per paragraph, so each note sits by its paragraph. */
	.row {
		display: grid;
		grid-template-columns: 31mm 1fr 31mm;
	}
	.notes,
	.qs {
		font-size: 9pt;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}
	.notes p,
	.qs p {
		margin: 0 0 3mm;
		padding-block-start: 2mm;
		border-block-start: 0.6pt solid #16150f;
		break-inside: avoid;
	}
	.qs p.answer {
		border: 0;
		padding: 0;
		margin-block-start: -1.5mm;
	}
	.notes {
		padding-inline-end: 4.5mm;
	}
	.qs {
		padding-inline-start: 4.5mm;
	}
	.text {
		border-inline: 0.8pt solid #16150f;
		padding-inline: 5mm;
		font-family: var(--font-page);
		font-size: 12.5pt;
		line-height: 1.6;
		min-inline-size: 0;
	}
	.text :global(p) {
		margin: 0 0 3.5mm;
	}
	.text :global(h2) {
		font-size: 15pt;
		margin: 4mm 0 2mm;
	}
	.text :global(pre) {
		font-size: 9pt;
		line-height: 1.4;
		background: #f6f5ef;
		padding: 3mm;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		break-inside: avoid;
	}
	.text :global(img) {
		max-inline-size: 100%;
		break-inside: avoid;
	}
	.head h1 {
		font-family: var(--font-page);
		font-size: 25pt;
		line-height: 1.1;
		margin: 0 0 4mm;
	}
	.kicker {
		font-family: var(--font-ui);
		font-size: 9.5pt;
		margin: 0 0 1mm;
	}
	.k-portion,
	.head {
		break-after: avoid;
	}
	.k-discuss .text {
		font-style: italic;
	}
	.ship {
		background: var(--guide);
		padding: 4mm 5mm;
		margin: 3mm 0;
		break-inside: avoid;
		print-color-adjust: exact;
		-webkit-print-color-adjust: exact;
	}
	.ship b {
		display: block;
		font-family: var(--font-ui);
		font-size: 10.5pt;
		margin-block-end: 1mm;
	}
	.ship :global(p) {
		margin: 0;
	}
	.explain {
		margin-block-start: 5mm;
		break-inside: avoid;
	}
	.explain .label {
		font-family: var(--font-ui);
		font-size: 10pt;
		margin: 0 0 2mm;
	}
	.explain .prompt {
		font-size: 11pt;
		margin: 3mm 0 0;
	}
	.line {
		display: block;
		block-size: 9mm;
		border-block-end: 0.6pt solid #16150f;
	}

	/* A handout: one lesson on two sides of one sheet. The text alone, in two columns; the notes
	   and kept questions are in the book. */
	.handout .lesson {
		columns: 2;
		column-gap: 7mm;
		column-rule: 0.6pt solid #16150f;
	}
	.handout .row {
		display: block;
	}
	.handout .notes,
	.handout .qs {
		display: none;
	}
	.handout .head {
		column-span: all;
	}
	.handout .text {
		border: 0;
		padding: 0;
		font-size: 9.5pt;
		line-height: 1.42;
	}
	.handout .text :global(p) {
		margin-block-end: 2mm;
	}
	.handout .text :global(pre) {
		font-size: 7.5pt;
		padding: 2mm;
	}
	.handout .text :global(h2) {
		font-size: 11.5pt;
		margin: 2.5mm 0 1mm;
	}
	.handout .text :global(img) {
		max-block-size: 45mm;
	}
	.handout .head h1 {
		font-size: 18pt;
		margin-block-end: 3mm;
	}
	.handout .line {
		block-size: 7mm;
	}

	@media print {
		:global(.demo),
		.bar,
		.none {
			display: none !important;
		}
		:global(main) {
			padding: 0 !important;
		}
		.copy {
			display: block;
			padding: 0;
			background: none;
		}
		.sheet {
			inline-size: auto;
			padding: 0;
			box-shadow: none;
		}
		.cover {
			min-block-size: 0;
			block-size: 240mm;
			border: 0;
		}
		.toc,
		.lesson {
			break-before: page;
		}
	}
</style>
