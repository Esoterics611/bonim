<!--
	A try: one idea on one coloured page. design/path/try.png
	The title, a few sentences, the thing in your hands and its result, then the rest to read.
	It ends when I say it in one sentence. Complete text with no script.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidate, preloadData } from '$app/navigation';
	import { locale, t } from '#lib/app/i18n.ts';
	import { flush, send, waiting } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import type { TryPage } from '#lib/server/try.ts';
	import { beat } from '../hall/presence.svelte.ts';
	import { LessonState, provideLesson } from '../lesson/state.svelte.ts';
	import Tool from './play/Tool.svelte';
	import Voices from './Voices.svelte';
	import HearPart from './HearPart.svelte';
	import Say from './Say.svelte';
	import Reading from './Reading.svelte';
	import Threads from './Threads.svelte';
	import { fieldName } from './words.ts';

	let { found, me, myName, q }: { found: TryPage; me: string; myName: string; q: string } = $props();
	const page = $derived(found.page);
	// The page is keyed by the try, so this is made once.
	// svelte-ignore state_referenced_locally
	const lesson = provideLesson(new LessonState(found.page, me, myName, t('app.offline')));
	const path = $derived(`${page.course.id}/${page.lesson.id}`);

	// What stands before the tool leads; the opening of the lesson and the rest are read below it.
	const own = $derived(page.blocks.filter((b) => b.kind !== 'portion' && b.kind !== 'discuss'));
	const tool = $derived(own.find((b) => b.play));
	const start = $derived(page.blocks.findIndex((b) => b.kind === 'portion'));
	const opening = $derived(start > 0 ? page.blocks.slice(0, start) : []);
	const lead = $derived(tool ? own.slice(0, own.indexOf(tool)).filter((b) => !opening.includes(b)) : []);
	const rest = $derived(own.filter((b) => b !== tool && !lead.includes(b)));
	const ask = $derived(page.blocks.find((b) => b.id === found.try.ask)?.html);

	let saying = $state(false);
	/** My sentence, written with no connection: it waits in this browser. */
	let held = $state('');
	let grown = $state(false);
	const said = $derived(held || found.mine?.said || '');
	const partner = $derived(found.partners.join(' ו'));
	const missing = $derived(found.partners.filter((n) => !found.theirs.some((x) => x.name === n)));
	const done = $derived(!!held || !!found.mine);

	const mineWaiting = () => waiting().map((w) => w.command).findLast((c) => c.type === 'finishTry' && c.lessonId === page.lesson.id && c.portionId === found.try.at && c.cohortId === page.cohort.id);
	async function finish(text: string): Promise<boolean> {
		const sent = await send({ type: 'finishTry', cohortId: page.cohort.id, courseId: page.course.id, lessonId: page.lesson.id, portionId: found.try.at, said: text }, t('app.offline'), true);
		if (!sent.ok && !sent.queued) {
			toast(sent.message, 'refused');
			return false;
		}
		grown = true;
		if (sent.ok) {
			held = '';
			await invalidate('try');
			if (found.next) void preloadData(found.next.href);
		} else held = text;
		return true;
	}

	onMount(() => {
		const w = mineWaiting();
		if (w?.type === 'finishTry') held = w.said;
		const back = async () => {
			const had = waiting().length;
			(await flush()).forEach((m) => toast(m, 'refused'));
			if (!mineWaiting()) held = '';
			if (had) await invalidate('try');
		};
		window.addEventListener('online', back);
		if (navigator.onLine && waiting().length) void back();
		if (found.mine && found.next && navigator.onLine) void preloadData(found.next.href).catch(() => {});

		// Where I am, for whoever is at the same try. Presence loads after the page has settled.
		const settle = setTimeout(() => {
			if (page.open || page.guide) beat.at(page.cohort.id, `/learn/${path}#b-${found.try.at}`);
			// Reached by a press, only its data was kept. Keep the page too, so its address opens with no connection.
			if (navigator.serviceWorker?.controller && navigator.onLine) void caches.open('pages').then((c) => c.add(location.pathname + location.search)).catch(() => {});
		}, 2500);
		// New questions without reloading, as on the lesson page.
		let events: EventSource | undefined;
		if (page.open || page.guide) {
			events = new EventSource(`/learn/${path}/events?cohort=${encodeURIComponent(page.cohort.id)}`);
			events.addEventListener('page', (e) => {
				const d = JSON.parse((e as MessageEvent).data);
				lesson.update(d.questions, d.notes, found.reading ? d.lines : undefined);
			});
		}
		return () => {
			clearTimeout(settle);
			window.removeEventListener('online', back);
			events?.close();
		};
	});
	const day = (date: string) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
</script>

{#snippet end()}
	{#if page.guide}
		<section class="said" aria-labelledby="said-title">
			<h2 id="said-title">{t('try.allSaid')}</h2>
			<ul>{#each found.everyone ?? [] as s, i (i)}<li dir="auto"><b>{s.name}</b> {s.said}</li>{:else}<li>{t('try.noneSaid')}</li>{/each}</ul>
		</section>
	{:else if done}
		<section class="said" aria-live="polite">
			<!-- The circle fills, and a short line of colour grows to the next stop. -->
			<svg width="150" height="38" viewBox="0 0 150 38" role="img" aria-label={t('try.done')} direction="ltr">
				<path d="M131 19H25" class={['grow', { grown }]} />
				<circle cx="131" cy="19" r="17" class="full" /><path d="M124.5 19l4.8 5.1 8.5-9.9" class="tick" />
				{#if found.next}<circle cx="19" cy="19" r="15" class="ring" style:stroke="var(--f-{found.next.field})" />{/if}
			</svg>
			{#if said}<p dir="auto"><b>{t('try.mine')}</b> {said}</p>{/if}
			{#if held}<p class="wait">{t('try.waiting')}</p>
			{:else if said}
				{#each found.theirs as x (x.name)}<p dir="auto"><b>{t('try.theirs', { name: x.name })}</b> {x.said}</p>{/each}
				{#each missing as name (name)}<p>{t('try.theirsNot', { name })}</p>{/each}
			{/if}
			<button type="button" class="link" onclick={() => (saying = true)}>{t(said ? 'try.change' : partner ? 'try.say' : 'try.sayAlone', { name: partner })}</button>
		</section>
		{#if found.voices.length}<Voices voices={found.voices} from={page.cohort.id} />{/if}
		<a class="go" href={found.next?.href ?? '/path'}>{t(found.next ? 'try.nextStop' : 'try.back')}</a>
	{:else}
		<button type="button" class="go" onclick={() => (saying = true)}>{partner ? t('try.say', { name: partner }) : t('try.sayAlone')}</button>
	{/if}
{/snippet}

<article class={{ try: !found.reading }} style:--f="var(--f-{found.field})" style:--on="var(--f-{found.field}-on)" style:--pale="var(--f-{found.field}-pale)" style:--f-ink="var(--f-{found.field}-ink)">
	{#if found.reading && (page.open || page.guide)}<Reading {found} {q} {end} />
	{:else}<div class="in">
		<div class="top">
			<a href="/path">{t('try.back')}</a>
			{#if found.here.length}
				<span class="here"><i aria-hidden="true">{[...found.here[0]][0]}</i>{found.here.length === 1 ? t('try.hereOne', { name: found.here[0] }) : t('try.hereMore', { name: found.here[0], n: found.here.length - 1 })}</span>
			{:else}<span>{fieldName(found.field)}</span>{/if}
		</div>
		<h1 dir="auto">{found.try.title}</h1>

		{#if !page.open && !page.guide}
			<p class="lead">{t('page.closed', { date: day(page.opensOn) })}</p>
			<a class="go" href="/path">{t('try.back')}</a>
		{:else}
			{#each lead as b (b.id)}<div class="lead" id="b-{b.id}">{@html b.html}</div>{/each}
			{#if tool}
				<div id="b-{tool.id}"><Tool play={tool.play!} blockId={tool.id} split={tool.split} /></div>
				<div class="end">{@render end()}</div>
				<Threads blockId={tool.id} main />
			{/if}
			{#if found.hear}<HearPart cohortId={page.cohort.id} liveId={found.hear.liveId} at={found.hear.at} />{/if}
			{#each rest as b (b.id)}
				<div class="block kind-{b.kind}" id="b-{b.id}">
					{@html b.html}
					<Threads blockId={b.id} />
				</div>
			{/each}
			{#if !tool}<div class="end">{@render end()}</div>{/if}
			<a class="whole" href="/learn/{path}{q}#b-{found.try.at}">{t('try.whole')}</a>
		{/if}
	</div>{/if}
	<!-- Inside the page, so it has the field's colour. -->
	{#if !page.guide && page.open}<Say bind:open={saying} {ask} {partner} was={said} send={finish} />{/if}
</article>

<style>
	.try {
		min-block-size: 100dvh;
		background: var(--pale);
		color: var(--p-ink);
		font-family: var(--font-ui);
	}
	.in {
		max-inline-size: 560px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(24px, env(safe-area-inset-top)) 24px max(32px, env(safe-area-inset-bottom));
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-block-size: 44px;
		font-size: 15px;
		font-weight: 500;
	}
	.top a {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		text-decoration: none;
	}
	.here {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.here i {
		display: grid;
		place-items: center;
		inline-size: 28px;
		block-size: 28px;
		border-radius: 50%;
		background: var(--f-stat);
		color: #ffffff;
		font-size: 12px;
		font-style: normal;
		font-weight: 700;
		box-shadow: 0 0 0 2.5px var(--pale);
	}
	h1,
	h2 {
		font-family: var(--font-ui);
		font-weight: 900;
		letter-spacing: 0;
	}
	h1 {
		margin: 4px 0 8px;
		font-size: 33px;
		line-height: 1.05;
	}
	.lead {
		margin: 0 0 16px;
		font-size: 17.5px;
		line-height: 1.45;
	}
	.try :global(:is(.lead, .block) p) {
		margin: 0;
	}
	.end {
		margin-block: 14px 12px;
	}
	.go {
		display: grid;
		place-items: center;
		inline-size: 100%;
		box-sizing: border-box;
		min-block-size: 54px;
		padding-inline: 22px;
		border: 0;
		border-radius: 27px;
		background: var(--f);
		color: var(--on);
		font: 700 18px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	/* The rest: long reading at an easy pace. */
	.block {
		margin-block-start: 14px;
		font-size: 17.5px;
		line-height: 1.5;
	}
	.block :global(pre) {
		overflow-x: auto;
		padding: 14px 16px;
		border-radius: 18px;
		background: var(--p-ground);
		font-size: 15px;
		line-height: 1.5;
	}
	.block :global(img) {
		max-inline-size: 100%;
		border-radius: 18px;
	}
	.said {
		margin-block-end: 14px;
	}
	.said p {
		margin: 8px 0;
		font-size: 17.5px;
		line-height: 1.45;
	}
	.said b {
		display: block;
		font-size: 14.5px;
	}
	.said h2 {
		font-size: 21px;
	}
	.said ul {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
	}
	.said li {
		padding-block: 8px;
		border-block-start: 2px solid var(--p-ground);
		font-size: 17px;
	}
	.link,
	.whole {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 500 15.5px var(--font-ui);
		text-decoration: underline;
		cursor: pointer;
	}
	.whole {
		margin-block-start: 18px;
	}
	.full {
		fill: var(--f);
	}
	.ring {
		fill: var(--p-ground);
		stroke-width: 4.1;
	}
	.tick {
		fill: none;
		stroke: var(--on);
		stroke-width: 2.9;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.grow {
		stroke: var(--f);
		stroke-width: 17;
		stroke-linecap: round;
		stroke-dasharray: 110;
	}
	/* 400 ms, once, when a try is finished here. Off under reduced motion, in layout.css. */
	.grown {
		animation: grow 400ms var(--ease);
	}
	@keyframes grow {
		from {
			stroke-dashoffset: 110;
		}
	}
	:is(a, button):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
		border-radius: 27px;
	}
</style>
