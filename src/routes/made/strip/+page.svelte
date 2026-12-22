<!--
	The folding strip: A5 pages in a row, one line running across every fold. It leaves each page
	at the height where the next one takes it, so the printed pages join. The first is on the right.
-->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Thumb from '#lib/app/path/Thumb.svelte';

	let { data }: PageProps = $props();
	const FOLD = 150;
	const day = (at: string) => new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(new Date(at));
	const address = (a: string) => (a.startsWith('/') ? data.host + a : a.replace(/^https?:\/\//, ''));
</script>

<PlaceTitle title={t('made.print')} />

<div class="bar">
	<a href="/made">{t('made.backTo')}</a>
	<button onclick={() => print()}>{t('strip.print')}</button>
	<p>{t('strip.how')}</p>
</div>

<div class="row">
	<section class="page" style:--f="var(--f-{data.works[0]?.field ?? 'stat'})">
		<svg viewBox="0 0 148 210" aria-hidden="true"><path d="M104 118V{FOLD - 14}Q104 {FOLD} 90 {FOLD}H-1" class="line" /><rect x="93" y="70" width="22" height="52" rx="11" class="full" /></svg>
		<h1 dir="auto">{data.name}</h1>
		<p>{t('strip.sub', { works: data.works.length, tries: data.tries, fields: data.fields })}</p>
	</section>
	{#each data.works as w, i (w.cohortId + w.key)}
		<section class="page" style:--f="var(--f-{w.field})">
			<svg viewBox="0 0 148 210" aria-hidden="true"><path d={i % 2 ? `M149 ${FOLD}C110 ${FOLD} 104 186 74 186S38 ${FOLD} -1 ${FOLD}` : `M149 ${FOLD}C110 ${FOLD} 104 132 74 132S38 ${FOLD} -1 ${FOLD}`} class="line" /><circle cx="74" cy={i % 2 ? 186 : 132} r="9" class="full" /><path d="M70.5 {i % 2 ? 186 : 132}l2.6 2.8 4.6-5.4" class="tick" /></svg>
			<div class="pic"><Thumb thumb={w.thumb} field={w.field} /></div>
			<h2 dir="auto">{w.title}</h2>
			{#if w.why}<p dir="auto">{w.why}</p>{/if}
			<footer><span>{day(w.at)}{w.reader ? `. ${t('made.readBy', { name: w.reader })}` : ''}</span>{#if w.address}<span dir="ltr">{address(w.address)}</span>{/if}</footer>
		</section>
	{/each}
	<section class="page" style:--f="var(--f-{data.works.at(-1)?.field ?? 'stat'})">
		<svg viewBox="0 0 148 210" aria-hidden="true"><path d="M149 {FOLD}H74" class="line" /><circle cx="70" cy={FOLD} r="16" class="full" />{#if data.finished}<path d="M63 {FOLD}l5.2 5.6 9.2-10.8" class="tick big" />{:else}<circle cx="70" cy={FOLD} r="8" class="hole" />{/if}</svg>
		<h2>{t(data.finished ? 'strip.finish' : 'strip.goesOn')}</h2>
	</section>
</div>

<style>
	@page {
		size: 148mm 210mm;
		margin: 0;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 18px;
		padding: 16px 24px;
		font-family: var(--font-ui);
	}
	.bar a {
		display: grid;
		min-block-size: 44px;
		place-items: center;
	}
	.bar button {
		min-block-size: 46px;
		padding-inline: 22px;
		border: 0;
		border-radius: 23px;
		background: #15131f;
		color: #ffffff;
		font: 700 16px var(--font-ui);
		cursor: pointer;
	}
	.bar p {
		margin: 0;
	}
	.row {
		display: flex;
		inline-size: 100%;
		overflow-x: auto;
		padding-block-end: 20px;
	}
	.page {
		position: relative;
		flex: none;
		inline-size: 148mm;
		block-size: 210mm;
		box-sizing: border-box;
		padding: 14mm 13mm;
		overflow: hidden;
		background: #ffffff;
		color: #15131f;
		font: 400 12pt/1.4 var(--font-ui);
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}
	.page > svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	.page > :not(svg) {
		position: relative;
	}
	h1 {
		font: 900 34pt/1.02 var(--font-ui);
		letter-spacing: 0;
	}
	h2 {
		font: 900 20pt/1.1 var(--font-ui);
		letter-spacing: 0;
	}
	.page p {
		margin: 2mm 0 0;
	}
	.pic {
		inline-size: 96mm;
		margin-block-end: 5mm;
	}
	footer {
		position: absolute !important;
		inset: auto 13mm 5mm;
		display: flex;
		justify-content: space-between;
		gap: 6mm;
		font-size: 9pt;
	}
	.line {
		fill: none;
		stroke: var(--f);
		stroke-width: 9;
	}
	.full {
		fill: var(--f);
	}
	.hole {
		fill: #ffffff;
	}
	.tick {
		fill: none;
		stroke: #ffffff;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.big {
		stroke-width: 3.4;
	}
	@media print {
		:global(.demo-bar) {
			display: none !important;
		}
		.bar {
			display: none;
		}
		.row {
			display: block;
			overflow: visible;
			padding: 0;
		}
		.page {
			break-after: page;
		}
		.page:last-child {
			break-after: auto;
		}
	}
</style>
