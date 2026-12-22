<!-- Bend: change direction. design/path/bend.png -->
<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { tick } from 'svelte';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import PathLine from '#lib/app/path/PathLine.svelte';
	import { fieldName, inWords } from '#lib/app/path/words.ts';
	import { t } from '#lib/app/i18n.ts';
	import { bend, offersOf, orderOf, pathOf, pressField, type Bend } from '#lib/domain/path.ts';
	import type { Field } from '#lib/domain/types.ts';

	let { data, form }: PageProps = $props();
	const send = fromAction(enhance);

	const offers = $derived(offersOf(data.input));
	const start = $derived(orderOf(data.input));
	let changed = $state<string[]>();
	const order = $derived(changed ?? start);
	let said = $state('');
	let picked = $state('');

	const fields = $derived([...new Set(offers.map((o) => o.field))]);
	// One field: its workshops are the buttons. One workshop: its open tries are the choice.
	const buttons = $derived(
		fields.length > 1
			? fields.map((f) => ({ key: f as string, field: f, name: fieldName(f), on: offers.some((o) => o.field === f && order.includes(o.key)) }))
			: offers.map((o) => ({ key: o.key, field: o.field, name: o.title, on: order.includes(o.key) }))
	);
	const stops = $derived(
		inWords(
			pathOf({ ...data.input, choice: { ...data.input.choice, order } }, true)
				.filter((s) => s.state !== 'past')
				.map((s) => ({ ...s, href: '' })),
			data.timeZone
		)
	);
	const tries = $derived(offers.length > 1 ? [] : stops.filter((s) => s.kind === 'try' && s.open));
	const titleOfKey = (key: string) => offers.find((o) => o.key === key)?.title ?? '';
	const at = $derived(order.indexOf(picked));

	async function change(b: Bend | null, what?: string) {
		if (!b) return;
		const next = bend(order, b);
		if (next.order.join() === order.join()) {
			if (b.kind === 'off') said = t('path.said.last');
			return;
		}
		const kind = b.kind === 'to' ? (order.indexOf(b.key) > b.at ? 'earlier' : 'later') : b.kind;
		const name = what ?? titleOfKey(String(b.key));
		// What came in or moved up, and the first workshop that now comes later because of it.
		const pushed = kind === 'in' || kind === 'earlier' ? next.moved.filter((k) => k !== b.key)[0] : undefined;
		said = [t(`path.said.${kind}`, { what: name }), ...(pushed ? [t('path.said.later', { what: titleOfKey(pushed) })] : [])].join(' ');
		changed = next.order;
		if (!next.order.includes(picked)) picked = '';
		await tick();
		toNow();
	}
	const press = (b: (typeof buttons)[number]) =>
		change(fields.length > 1 ? pressField(order, offers, b.field as Field) : { kind: b.on ? 'off' : 'in', key: b.key }, b.name);

	// Now stands just above the sheet, and stays there while the path redraws.
	let dock: HTMLElement | undefined = $state();
	function toNow() {
		const n = document.getElementById('now');
		if (n && dock) scrollTo({ top: n.getBoundingClientRect().top + scrollY - (dock.getBoundingClientRect().top - 40), behavior: 'instant' });
	}
	$effect(() => toNow());
</script>

<PlaceTitle title={t('path.bend')} />

<div class="bend">
	<header>
		<div class="in">
			<a class="back" href="/path" aria-label={t('path.toPath')}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7" /></svg></a>
			<div>
				<h1>{t(offers.length > 1 ? 'path.bend' : 'path.otherTry')}</h1>
				<p>{t(offers.length > 1 ? 'path.bendSub' : 'path.otherTrySub')}</p>
			</div>
		</div>
	</header>

	<div class="climb">
		<PathLine {stops} bend={{ picked, pick: (key) => (picked = picked === key ? '' : key), drag: (key, over) => change({ kind: 'to', key, at: order.indexOf(over) }) }} />
	</div>

	<section class="dock" bind:this={dock}>
		{#if offers.length > 1}
			{#if picked}
				<div class="menu" role="group" aria-label={t('path.choose', { title: titleOfKey(picked) })}>
					<b dir="auto">{titleOfKey(picked)}</b>
					<div>
						<button type="button" disabled={at <= 0} onclick={() => change({ kind: 'earlier', key: picked })}>{t('path.earlier')}</button>
						<button type="button" disabled={at < 0 || at === order.length - 1} onclick={() => change({ kind: 'later', key: picked })}>{t('path.later')}</button>
						<button type="button" disabled={order.length < 2} onclick={() => change({ kind: 'off', key: picked })}>{t('path.off')}</button>
					</div>
				</div>
			{:else}
				<div class="fields" role="group" aria-label={t(fields.length > 1 ? 'path.bendFields' : 'path.bendWorkshops')}>
					{#each buttons as b (b.key)}
						<button type="button" aria-pressed={b.on} onclick={() => press(b)} style:--f="var(--f-{b.field})" style:--on="var(--f-{b.field}-on)">{b.name}</button>
					{/each}
				</div>
			{/if}
			<p aria-live="polite">{#if said}<b>{said}</b>{/if} {t('path.keeps')}</p>
			{#if form && 'error' in form}<p role="alert">{form.error}</p>{/if}
			<form method="POST" action="?/save" {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="cohortId" value={data.cohortId} />
				{#each order as key (key)}<input type="hidden" name="order" value={key} />{/each}
				<button class="save">{t('path.save')}</button>
			</form>
		{:else}
			<ul>
				{#each tries as s (s.key)}<li><a href="/path/{s.lessonKey}/{s.block}{data.q}">{s.title}</a></li>{:else}<li>{t('path.noTries')}</li>{/each}
			</ul>
		{/if}
		<a class="all" href="/courses">{t('path.allCourses')}</a>
	</section>
</div>

<style>
	.bend {
		background: var(--p-ground);
		color: var(--p-ink);
		min-block-size: 100dvh;
		overflow-x: clip;
	}
	header {
		position: sticky;
		inset-block-start: 0;
		z-index: 2;
		background: var(--p-ground);
	}
	.in {
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(30px, env(safe-area-inset-top)) 24px 12px;
		display: flex;
		align-items: flex-start;
		gap: 4px;
	}
	.back {
		display: grid;
		place-items: center;
		inline-size: 44px;
		block-size: 44px;
		margin-block-start: -6px;
		margin-inline-start: -14px;
		border-radius: 22px;
	}
	h1 {
		font-family: var(--font-ui);
		font-size: 29px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: 0;
	}
	header p {
		margin: 4px 0 0;
		font-size: 15.5px;
		line-height: 1.4;
	}
	.climb {
		padding-block: 12px 360px;
	}
	.dock {
		position: fixed;
		z-index: 3;
		inset-inline: 0;
		inset-block-end: 0;
		max-inline-size: 480px;
		max-block-size: 60dvh;
		overflow-y: auto;
		box-sizing: border-box;
		margin-inline: auto;
		padding: 20px 20px max(12px, env(safe-area-inset-bottom));
		border-radius: 30px 30px 0 0;
		background: var(--p-card);
	}
	.fields,
	.menu div {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.fields button,
	.menu button {
		min-block-size: 46px;
		padding-inline: 15px;
		border: 3px solid var(--f, var(--p-ink));
		border-radius: 23px;
		background: var(--p-ground);
		color: var(--p-ink);
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
	.fields button[aria-pressed='true'] {
		background: var(--f);
		color: var(--on);
	}
	.menu b {
		display: block;
		margin-block-end: 8px;
		font-size: 17px;
	}
	.menu button:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.dock p {
		margin: 12px 0;
		font-size: 15.5px;
		line-height: 1.4;
	}
	.save {
		inline-size: 100%;
		min-block-size: 54px;
		border: 0;
		border-radius: 27px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
	.all {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		font-size: 15px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li a {
		display: flex;
		align-items: center;
		min-block-size: 48px;
		font-weight: 700;
	}
	:is(button, a):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 27px;
	}
</style>
