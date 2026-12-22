<!-- While away: what can be done in quiet, as Today had it. Nothing here asks for anything. -->
<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import { t } from '#lib/app/i18n.ts';
	type Data = Extract<PageProps['data'], { stops: unknown }>;
	let { data }: { data: Data } = $props();
	const send = fromAction(enhance);
	const q = $derived(data.quiet!);
</script>

<ul>
	{#if q.sound}<li><a href={q.sound.href}><b dir="auto">{t('today.soundOnly', { title: q.sound.title })}</b> {t('today.minutes', { n: q.sound.minutes })}</a></li>{/if}
	{#if q.page}<li><a href={q.page.href}><b dir="auto">{t('today.thePage', { title: q.page.title })}</b> {t('today.pageOffline')}</a></li>{/if}
	<li>
		<b>{t('today.missed')}</b>
		{#each q.missed as m (m.title + m.text)}<p dir="auto">{m.title}: {m.text}</p>{:else}<p>{t('today.missedNone')}</p>{/each}
	</li>
	{#if data.myCards.length}
		<li>
			<form method="POST" action="?/handOver" {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="cohortId" value={data.seat.cohortId} />
				{#each data.myCards as c (c.key)}<input type="hidden" name="keys" value={c.key} />{/each}
				<p>{t('today.handHint', { cards: data.myCards.map((c) => c.key).join(', ') })}</p>
				<button>{t('today.handOver')}</button>
			</form>
		</li>
	{/if}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 15px;
		line-height: 1.45;
	}
	li {
		padding-block: 10px;
		border-block-start: 2px solid var(--p-card);
	}
	li a {
		display: block;
		min-block-size: 24px;
	}
	p {
		margin: 2px 0;
		white-space: pre-line;
	}
	button {
		min-block-size: 44px;
		padding-inline: 18px;
		border: 0;
		border-radius: 22px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 700 15px var(--font-ui);
		cursor: pointer;
	}
</style>
