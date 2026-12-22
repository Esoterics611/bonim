<!-- My חיבור: the course's last phase. My shipped cards, in my order, with a title and an opening,
     published as a page, printed as a book, kept as a file. -->
<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data, form }: PageProps = $props();
	// The chosen chapters, in order; the rest below, to add.
	let order = $state<string[]>([]);
	$effect.pre(() => {
		const keep = (data.work?.chapters ?? []).filter((k) => data.shipped.some((s) => s.key === k));
		order = keep.length || data.work ? keep : data.shipped.map((s) => s.key);
	});
	const byKey = (k: string) => data.shipped.find((s) => s.key === k)!;
	const rest = $derived(data.shipped.filter((s) => !order.includes(s.key)));
	const move = (i: number, d: number) => {
		const j = i + d;
		if (j < 0 || j >= order.length) return;
		const next = [...order];
		[next[i], next[j]] = [next[j], next[i]];
		order = next;
	};
</script>

<PlaceTitle title={t('work.title')} />
<PlaceHeader eyebrow={data.cohort?.name ?? t('nav.me')} title={t('work.title')} />

{#if !data.cohort}
	<State kind="empty" text={t('work.noSeat')} />
{:else}
	<section class="intro">
		<p>{t('work.why')}</p>
		{#if data.work?.on}<p class="live">{t('work.isOn')} <a href="/w/{data.work.link}">{t('work.open')}</a></p>{/if}
	</section>

	{#if !data.shipped.length}
		<State kind="empty" text={t('work.nothingShipped')}>{#snippet action()}<Button tone="main" href="/build">{t('empty.toBuild')}</Button>{/snippet}</State>
	{:else}
		<form method="POST" action="?/save" class="work" {@attach fromAction(enhance, () => () => async ({ update }) => update({ reset: false }))}>
			<input type="hidden" name="requestId" value={data.requestId} />
			<input type="hidden" name="cohortId" value={data.cohort.id} />
			{#if data.courses.length > 1}
				<label class="field">{t('work.course')}
					<select name="courseId">{#each data.courses as c (c.id)}<option value={c.id} selected={c.id === data.work?.courseId}>{c.title}</option>{/each}</select>
				</label>
			{:else}
				<input type="hidden" name="courseId" value={data.courses[0]?.id ?? ''} />
			{/if}
			<label class="field">{t('work.name')}
				<input name="title" value={data.work?.title ?? ''} maxlength="120" dir="auto" placeholder={t('work.namePlaceholder')} />
			</label>
			<label class="field">{t('work.opening')}
				<textarea name="opening" rows="5" maxlength="3000" dir="auto" placeholder={t('work.openingPlaceholder')}>{data.work?.opening ?? ''}</textarea>
			</label>

			<h2>{t('work.chapters')}</h2>
			<ol class="chapters">
				{#each order as k, i (k)}
					<li>
						<input type="hidden" name="chapters" value={k} />
						<span class="n">{i + 1}</span>
						<span class="t"><b dir="auto">{byKey(k).title}</b><small>{byKey(k).written ? t('build.pieceWords', { n: byKey(k).words }) : t('work.codeChapter')}</small></span>
						<span class="ctl">
							<button type="button" aria-label={t('work.up')} disabled={i === 0} onclick={() => move(i, -1)}>↑</button>
							<button type="button" aria-label={t('work.down')} disabled={i === order.length - 1} onclick={() => move(i, 1)}>↓</button>
							<button type="button" aria-label={t('work.remove')} onclick={() => (order = order.filter((x) => x !== k))}>✕</button>
						</span>
					</li>
				{/each}
			</ol>
			{#if rest.length}
				<p class="hint">{t('work.notIn')}</p>
				<ul class="rest">
					{#each rest as s (s.key)}<li><span dir="auto">{s.title}</span><button type="button" onclick={() => (order = [...order, s.key])}>{t('work.add')}</button></li>{/each}
				</ul>
			{/if}

			<label class="check"><input type="checkbox" name="library" checked={data.work?.library ?? true} />{t('work.library')}</label>
			<label class="check"><input type="checkbox" name="shelf" checked={data.work?.shelf ?? false} />{t('work.shelf')}</label>

			<div class="acts">
				<Button tone="main" type="submit" name="on" value="true">{data.work?.on ? t('work.saveOn') : t('work.publish')}</Button>
				<Button type="submit" name="on" value="false">{data.work?.on ? t('work.unpublish') : t('work.saveDraft')}</Button>
				{#if data.work}<Button tone="quiet" href="/w/{data.work.link}">{t('work.preview')}</Button>{/if}
			</div>
			{#if form && 'saved' in form}<p class="said" role="status">{form.saved === 'on' ? t('work.savedOn') : t('work.savedOff')}</p>{/if}
			{#if form && 'error' in form}<p class="said refused" role="alert">{form.error}</p>{/if}
		</form>
	{/if}
{/if}

<style>
	.intro,
	.work {
		padding: 8px 20px 20px;
		max-width: 40rem;
	}
	.intro p {
		margin: 0 0 8px;
		font-size: 17px;
	}
	.live {
		font-weight: 600;
	}
	.live a {
		color: var(--member);
	}
	.work {
		display: grid;
		gap: 14px;
	}
	.field {
		display: grid;
		gap: 4px;
		font-weight: 600;
	}
	.field input,
	.field textarea,
	.field select {
		font: 400 18px/1.5 var(--font-ui);
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		padding: 10px 12px;
		background: var(--paper);
		color: var(--ink);
		min-block-size: var(--tap);
	}
	.field input[name='title'] {
		font-size: 24px;
		font-weight: 700;
	}
	h2 {
		font-size: 21px;
		margin: 8px 0 0;
	}
	.chapters,
	.rest {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.chapters li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 0;
		border-block-end: 1px solid var(--rule);
	}
	.n {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 34px;
		block-size: 34px;
		border-radius: 50%;
		background: var(--guide);
		font-weight: 700;
	}
	.t {
		flex: 1;
		display: grid;
		min-inline-size: 0;
	}
	.t small {
		color: var(--muted);
	}
	.ctl {
		display: flex;
		gap: 4px;
	}
	.ctl button,
	.rest button {
		min-inline-size: var(--tap);
		min-block-size: var(--tap);
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
	.ctl button:disabled {
		opacity: 0.3;
	}
	.rest li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		padding: 6px 0;
		color: var(--muted);
	}
	.rest button {
		padding-inline: 12px;
	}
	.hint {
		color: var(--muted);
		margin: 0;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: center;
		min-block-size: var(--tap);
	}
	.check input {
		inline-size: 20px;
		block-size: 20px;
		accent-color: var(--ink);
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.said {
		margin: 0;
	}
	.refused {
		border-inline-start: 4px solid var(--live);
		padding-inline-start: 8px;
	}
	@media (min-width: 760px) {
		.intro,
		.work {
			padding-inline: 30px;
		}
	}
</style>
