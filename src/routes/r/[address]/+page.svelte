<!-- A member's record, for anyone with the address. Shipped work, who read it, the course and its
     dates; scores only if they chose. Never points, never a school word. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import RecordBody from '#lib/app/record/RecordBody.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import { brand } from '#lib/config/brand.ts';

	let { data }: PageProps = $props();
	const r = $derived(data.record);
	const date = (s: string) => new Date(s).toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
</script>

<PlaceTitle title={r.name} />

<div class="page">
	<PlaceHeader eyebrow={t('record.eyebrow')} title={r.name}>
		{#snippet end()}<Avatar name={r.name} size={64} />{/snippet}
	</PlaceHeader>
	{#if r.courses.length}
		<ul class="courses">
			{#each r.courses as c (c.cohort + c.title)}
				<li><strong>{c.title}</strong> · {c.cohort} · {t('record.from', { date: date(c.from) })}{#if c.finished} · <span class="done">{t('record.finished')}</span>{/if}{#if c.work}<br /><a class="work" href="/w/{c.work.link}" dir="auto">{t('record.work', { title: c.work.title })}</a>{/if}</li>
			{/each}
		</ul>
	{/if}
	<RecordBody record={r} />
	<p class="foot">{t('record.foot', { brand: brand.name.he })}</p>
</div>

<style>
	.page {
		max-width: 44rem;
		margin-inline: auto;
		padding-block-end: 40px;
	}
	.courses {
		list-style: none;
		margin: 0 0 16px;
		padding: 0 20px;
		color: var(--muted);
	}
	.courses strong {
		color: var(--ink);
	}
	.done {
		color: var(--ink);
		font-weight: 600;
	}
	.foot {
		padding: 24px 20px 0;
		color: var(--muted);
		font-size: 14px;
	}
	@media (min-width: 760px) {
		.courses,
		.foot {
			padding-inline: 30px;
		}
	}
</style>
