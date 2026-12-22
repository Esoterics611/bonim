<!-- The record (design/before/Record.png): three numbers on yellow, then what shipped. Drawn the same on Me
     and on the public page, so a member sees what others see. Never points here. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { RecordView } from '#lib/server/record.ts';

	let { record }: { record: RecordView } = $props();
	const date = (s: string) => new Date(s).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
	const safe = (u: string | null) => (u && /^https:\/\//.test(u) ? u : null);
</script>

<div class="band">
	<p><b>{record.shipped.length}</b>{t('record.shippedCount')}</p>
	<p><b>{record.reviews}</b>{t('record.reviewsCount')}</p>
	{#if record.average !== null}<p><b>{record.average}</b>{t('record.averageOf4')}</p>{/if}
</div>

<section class="shipped" aria-labelledby="shipped-title">
	<h2 id="shipped-title">{t('record.shipped')}</h2>
	{#if record.shipped.length}
		<ul>
			{#each record.shipped as s (s.key)}
				<li>
					<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="6" cy="5" r="2.4" /><circle cx="6" cy="19" r="2.4" /><circle cx="18" cy="7" r="2.4" /><path d="M6 7.4v9.2M18 9.4c0 5-12 3-12 7.2" /></svg>
					<div>
						<h3>{s.title}</h3>
						<p class="sub">
							{t('record.shippedOn', { date: date(s.at) })}{#if s.readBy}{' · '}{t('record.readBy', { name: s.readBy })}{/if}{#if s.score}{' · '}{t('record.score', { n: Math.round(((s.score.works + s.score.clear + s.score.tested + s.score.explained) / 4) * 10) / 10 })}{/if}
						</p>
						{#if s.why}<p class="why">{s.why}</p>{/if}
						{#if safe(s.url)}<a href={safe(s.url)} dir="ltr" rel="noopener">{s.key} ↗</a>{/if}
					</div>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="sub">{t('record.nothingYet')}</p>
	{/if}
</section>

<style>
	.band {
		margin: 4px 10px 0;
		background: var(--guide);
		color: var(--on-guide);
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		padding: 20px 18px;
		border-radius: var(--r-hero);
	}
	.band p {
		margin: 0;
		font-size: 14px;
		line-height: 1.3;
	}
	.band p + p {
		padding-inline-start: 12px;
		border-inline-start: 1px solid rgb(22 21 15 / 0.15);
	}
	.band b {
		display: block;
		font-family: var(--font-ui);
		font-size: 40px;
		line-height: 1.05;
		font-variant-numeric: tabular-nums;
	}
	.shipped {
		margin: 12px 10px 0;
		padding: 18px 18px 6px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	h2 {
		font-size: 21px;
		margin: 0 0 6px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		gap: 14px;
		padding: 14px 0;
	}
	li + li {
		border-top: 1px solid var(--rule);
	}
	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		margin-block-start: 2px;
	}
	h3 {
		margin: 0;
		font-size: 18px;
	}
	.sub,
	.why {
		margin: 3px 0 0;
		color: var(--muted);
	}
	.why {
		color: var(--ink);
	}
	a {
		display: inline-block;
		margin-block-start: 4px;
		color: var(--member);
		min-block-size: 32px;
	}
	@media (min-width: 760px) {
		.band,
		.shipped {
			margin-inline: var(--gutter);
			padding-inline: 24px;
		}
	}
</style>
