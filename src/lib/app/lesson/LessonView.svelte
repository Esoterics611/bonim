<!--
	The lesson page (design/Main.png, PagePhone.png, PageHe.png).
	Computer: the guide's notes on the starting side, the text in the middle, members'
	questions on the far side, each group level with its paragraph. Phone: the text only,
	with yellow and blue tabs under a paragraph that open its notes in place.
	The text comes from the server as HTML and reads before any script runs.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { flush, send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import State from '#lib/ui/State.svelte';
	import Notes from './Notes.svelte';
	import Questions from './Questions.svelte';
	import Live from '../live/Live.svelte';
	import Replay from './Replay.svelte';
	import { clock, type ReplayPlayer } from './replay.svelte.ts';
	import { LiveRoom } from '../live/room.svelte.ts';
	import { beat } from '../hall/presence.svelte.ts';
	import { seat } from '../hall/seat.svelte.ts';
	import { placeGroups } from './place.ts';
	import { LessonState, provideLesson } from './state.svelte.ts';
	import type { PageData } from './types.ts';

	let { page, me, myName, voice = false }: { page: PageData; me: string; myName: string; voice?: boolean } = $props();
	// svelte-ignore state_referenced_locally
	const lesson = provideLesson(new LessonState(page, me, myName, t('app.offline')));
	// svelte-ignore state_referenced_locally
	const room = new LiveRoom(page.cohort.id, me, page.guide, t('app.offline'), voice);
	const live = $derived(room.live?.state === 'live' ? room.live : null);
	/** The time the guide made the paragraph "now", in the reader's own clock. */
	const nowAt = $derived.by(() => {
		const mark = live?.marks.at(-1);
		if (!live?.startedAt || !mark) return '';
		return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(Date.parse(live.startedAt) + mark.at * 1000));
	});
	// Every open page glides to "now", unless following is off.
	$effect(() => {
		const id = live?.liveBlockId;
		if (!id || !room.following || page.guide) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		document.getElementById(`b-${id}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
	});
	/**
	 * A tap on a paragraph. Live, the guide's tap makes it "now". After the session, it plays what
	 * was said about it; a paragraph that was live twice offers both. Links, buttons and fields keep their own clicks.
	 */
	function tap(e: MouseEvent, blockId: string) {
		if ((e.target as Element).closest('a, button, input, textarea, select, summary, label')) return;
		if (getSelection()?.toString()) return;
		if (page.guide && live) {
			void room.command({ type: 'setNow', courseId: page.course.id, lessonId: page.lesson.id, blockId }).then((r) => !r.ok && 'message' in r && r.message && toast(r.message, 'refused'));
			return;
		}
		const times = player?.times.get(blockId);
		if (!player || !times?.length) return;
		if (times.length === 1) void player.play(times[0], blockId);
		else choosing = choosing === blockId ? null : blockId;
	}

	// ── The replay ───────────────────────────────────────────────────
	let player = $state<ReplayPlayer | null>(null);
	let choosing = $state<string | null>(null);
	/** The stream's word once it speaks, the page's until then. Not while a session is live. */
	const replayView = $derived(live ? null : (room.replay ?? page.replay));
	const replayKey = $derived(replayView ? `${replayView.live.id}/${replayView.live.recording.version}/${replayView.live.recording.state}` : '');
	const playable = (id: string) => !live && !!player?.ready && !!player.times.get(id)?.length;
	// As the sound plays, the page follows the paragraph that was live.
	let followed: string | null = null;
	$effect(() => {
		const id = player?.playing ? player.block : null;
		if (!id || id === followed) return;
		followed = id;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		document.getElementById(`b-${id}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
	});
	// Caught up: heard to the end, and one question or answer written on the page since the session.
	$effect(() => {
		const p = player;
		const since = replayView?.live.startedAt;
		if (!p || !since) return;
		let latest: { id: string; at: string } | null = null;
		for (const q of lesson.questions) {
			const times = [q.authorId === me ? q.at : '', ...q.answers.filter((a) => a.authorId === me).map((a) => a.at)];
			for (const at of times) if (at && at >= since && (!latest || at > latest.at)) latest = { id: q.id, at };
		}
		p.mine = latest?.id ?? null;
		if (latest && p.heard && !p.caughtUp) void p.catchUp(latest.id, false);
	});
	const blockText = (id: string) => document.querySelector(`#b-${id} .md`)?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 140) ?? '';

	/** Wide enough for three columns. Below this the phone layout is used. */
	const WIDE = '(min-width: 1180px)';
	// The page is keyed by lesson, so these are read once.
	// svelte-ignore state_referenced_locally
	const blocks = page.blocks;
	const first = blocks[0]?.id;
	// svelte-ignore state_referenced_locally
	const day = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${page.opensOn}T00:00:00Z`));

	/** Phone: which tab is open under each paragraph. */
	let tabs: Record<string, 'notes' | 'questions' | undefined> = $state({});
	const toggle = (id: string, kind: 'notes' | 'questions') => (tabs[id] = tabs[id] === kind ? undefined : kind);

	const count = (n: number, one: 'page.notes1' | 'page.questions1', many: 'page.notes' | 'page.questions') => (n === 1 ? t(one) : t(many, { n }));
	const asksAbout = (kind: string) => kind === 'text' || kind === 'code' || kind === 'image' || kind === 'show' || kind === 'ship' || kind === 'discuss';

	// ── Computer: groups beside their paragraphs, one measured pass ─────────
	let root: HTMLElement | undefined = $state();
	let placed = $state(false);
	/** Unknown until the browser says: the server draws both, the browser keeps one. */
	let wide: boolean | null = $state(null);

	function place() {
		if (!root) return;
		wide = matchMedia(WIDE).matches;
		if (!wide) {
			placed = false;
			return;
		}
		placed = true;
		for (const col of root.querySelectorAll<HTMLElement>('[data-col]')) {
			const groups = [...col.querySelectorAll<HTMLElement>(':scope > [data-for]')];
			const top = col.getBoundingClientRect().top;
			const anchors = groups.map((g) => (document.getElementById(`b-${g.dataset.for}`)?.getBoundingClientRect().top ?? top) - top);
			const tops = placeGroups(anchors, groups.map((g) => g.offsetHeight), 12);
			groups.forEach((g, i) => (g.style.insetBlockStart = `${tops[i]}px`));
			const last = groups.length ? tops[tops.length - 1] + groups[groups.length - 1].offsetHeight : 0;
			col.style.minBlockSize = `${last}px`;
		}
	}

	let observer: ResizeObserver | undefined;
	function watch() {
		if (!root || !observer) return;
		observer.disconnect();
		root.querySelectorAll('[data-col] > [data-for], article').forEach((el) => observer!.observe(el));
	}

	$effect(() => {
		// Run again when anything beside the text changes size or number.
		void [lesson.questions, lesson.pageNotes, lesson.pending, lesson.asking, lesson.answering, lesson.noting];
		tick().then(() => (watch(), place()));
	});

	// ── Reading place ───────────────────────────────────────────────────────
	// svelte-ignore state_referenced_locally
	let reading = page.place;
	// svelte-ignore state_referenced_locally
	let saved = page.place;
	let reachedEnd = false;
	function savePlace(done = false) {
		if (!reading || (reading === saved && !done)) return;
		saved = reading;
		const p = page;
		void send({ type: 'saveReadingPlace', cohortId: p.cohort.id, courseId: p.course.id, lessonId: p.lesson.id, blockId: reading, done }, '');
	}

	onMount(() => {
		observer = new ResizeObserver(() => place());
		watch();
		place();
		const wide = matchMedia(WIDE);
		wide.addEventListener('change', place);

		// A link to a question opens it: its paragraph's questions, then the question itself.
		const asked = new URL(location.href).searchParams.get('q');
		const question = asked ? lesson.questions.find((q) => q.id === asked) : null;
		if (question) {
			tabs[question.blockId] = 'questions';
			void tick().then(() => {
				const el = [...document.querySelectorAll<HTMLElement>(`[data-question="${CSS.escape(question.id)}"]`)].find((x) => x.offsetParent);
				el?.scrollIntoView({ block: 'center' });
				el?.classList.add('asked');
			});
		}
		// Back to where this person was, unless the address names a paragraph or a question.
		else if (page.place && page.place !== first && !location.hash) {
			document.getElementById(`b-${page.place}`)?.scrollIntoView({ block: 'start' });
		}

		const seen = new IntersectionObserver(
			(entries) => {
				// Several short paragraphs can be in the band at once: the topmost is where I am.
				const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
				for (const e of top ? [top] : []) {
					const id = (e.target as HTMLElement).dataset.block!;
					reading = id;
					// Where I am, for my partner and my table; the one who leads takes the others along.
					here = { id, para: blocks.indexOf(e.target) + 1 };
					seat.moved(location.pathname, id);
					if (told) beat.at(page.cohort.id, `${location.pathname}#b-${id}`, here.para);
					if (id === 'ship' || (e.target as HTMLElement).dataset.kind === 'ship') {
						if (!reachedEnd) {
							reachedEnd = true;
							savePlace(true);
						}
					}
				}
			},
			{ rootMargin: '0px 0px -70% 0px' }
		);
		const blocks: Element[] = [...(root?.querySelectorAll('[data-block]') ?? [])];
		blocks.forEach((el) => seen.observe(el));
		// Presence loads Firestore, so it starts once the page has settled, and only for its members.
		let here = { id: '', para: 0 };
		let told = false;
		const settle = setTimeout(() => {
			if (!me || (!page.open && !page.guide)) return;
			told = true;
			beat.at(page.cohort.id, here.id ? `${location.pathname}#b-${here.id}` : location.pathname, here.para);
		}, 3000);
		const every = setInterval(() => savePlace(), 8000);
		const hide = () => document.visibilityState === 'hidden' && savePlace();
		document.addEventListener('visibilitychange', hide);

		// New questions and notes without reloading.
		let events: EventSource | undefined;
		if (page.open || page.guide) {
			events = new EventSource(`/learn/${page.course.id}/${page.lesson.id}/events?cohort=${encodeURIComponent(page.cohort.id)}`);
			events.addEventListener('page', (e) => {
				const d = JSON.parse((e as MessageEvent).data);
				lesson.update(d.questions, d.notes);
				lesson.live = 'on';
			});
			events.addEventListener('live', (e) => room.update(JSON.parse((e as MessageEvent).data)));
			events.onerror = () => {
				if (events?.readyState === EventSource.CLOSED) lesson.live = 'lost';
			};
		}

		// Questions written offline go when the connection is back.
		const back = async () => {
			const refused = await flush();
			refused.forEach((m) => toast(m, 'refused'));
			lesson.pending = lesson.pending.map((p) => ({ ...p, waiting: false }));
		};
		window.addEventListener('online', back);
		if (navigator.onLine) void back();

		return () => {
			observer?.disconnect();
			seen.disconnect();
			clearInterval(every);
			clearTimeout(settle);
			savePlace();
			wide.removeEventListener('change', place);
			document.removeEventListener('visibilitychange', hide);
			window.removeEventListener('online', back);
			events?.close();
			void room.leave();
		};
	});

	/** A link to a paragraph or a group moves the focus there too, so the keyboard follows. */
	function follow(e: MouseEvent) {
		const id = (e.currentTarget as HTMLAnchorElement).hash.slice(1);
		const el = document.getElementById(id);
		if (!el) return;
		e.preventDefault();
		el.focus({ preventScroll: true });
		el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}

	async function openNow() {
		const ok = await lesson.run({ type: 'openLesson', cohortId: page.cohort.id, courseId: page.course.id, lessonId: page.lesson.id });
		if (ok) location.reload();
	}
</script>

<header class="head">
	<div class="words">
		<p class="eyebrow">{t('page.eyebrow', { course: page.course.title, week: page.lesson.week, n: page.lesson.n })}</p>
		<h1>{page.lesson.title}</h1>
	</div>
	{#if live && !page.guide}
		<Button tone={room.following ? 'outline' : 'now'} aria-pressed={room.following} onclick={() => room.setFollowing(!room.following)}>
			{t(room.following ? 'live.following' : 'live.follow', { name: room.name(live.guideId) })}
		</Button>
	{/if}
</header>

<Live {room} questions={lesson.questions} crew={page.crew} />

{#if replayView && (page.open || page.guide)}
	{#key replayKey}
		<Replay view={replayView} cohortId={page.cohort.id} title={page.lesson.title} name={room.name} text={blockText} bind:player />
	{/key}
{/if}

{#if page.fallback}<p class="notice">{t('page.inEnglish')}</p>{/if}

{#if !page.open && !page.guide}
	<State kind="empty" text={t('page.closed', { date: day })} />
{:else}
	{#if !page.open}
		<div class="notice closed-guide">
			<span>{t('page.closedGuide', { date: day })}</span>
			<Button tone="now" onclick={openNow}>{t('page.openNow')}</Button>
		</div>
	{/if}
	{#if lesson.live === 'lost'}<p class="notice" role="status">{t('page.liveLost')}</p>{/if}

	<div class={["lesson", { placed }]} bind:this={root} data-live={lesson.live} lang={page.fallback ? 'en' : undefined} dir={page.fallback ? 'ltr' : undefined}>
		<!-- The two opening notes run across the top (computer). -->
		{#if wide !== false && first && (lesson.notesFor(first).length || page.guide)}
			<section class="band guide-band wide-only" aria-labelledby="band-guide">
				<h2 class="label guide-label" id="band-guide">{t('page.guide')}</h2>
				<Notes blockId={first} prefix="band" />
			</section>
		{/if}
		{#if wide !== false && first}
			<section class="band members-band wide-only" aria-labelledby="band-members">
				<h2 class="label members-label" id="band-members">{t('page.members')}</h2>
				<div id="m-{first}"><Questions blockId={first} prefix="band" /></div>
			</section>
		{/if}

		<aside class="col guide-col wide-only" data-col="guide" aria-label={t('page.guide')}>
			{#each wide === false ? [] : blocks.slice(1) as b (b.id)}
				{#if lesson.notesFor(b.id).length || lesson.noting?.blockId === b.id}
					<section class="group" data-for={b.id} id="g-{b.id}" tabindex="-1" aria-label={t('page.toThread')}>
						<Notes blockId={b.id} prefix="col" />
						<a class="back" href="#b-{b.id}" onclick={follow}>{t('page.backToText')}</a>
					</section>
				{/if}
			{/each}
		</aside>

		<article class="text">
			{#each blocks as b, i (b.id)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div
					class={['block', `kind-${b.kind}`, { now: live?.liveBlockId === b.id, pointable: (page.guide && live && b.kind !== 'guide') || playable(b.id), playing: !live && player && (player.playing || player.pos > 0) && player.block === b.id }]}
					id="b-{b.id}"
					data-block={b.id}
					data-kind={b.kind}
					tabindex="-1"
					onclick={(e) => tap(e, b.id)}
					title={page.guide && live ? t('live.makeNow') : undefined}
				>
					{#if live?.liveBlockId === b.id}<p class="kicker now-label">{t('live.nowAt', { time: nowAt })}</p>{/if}
					{#if playable(b.id)}
						<!-- The paragraph's moments in the replay: shown when it was live twice and tapped, and to the keyboard. -->
						<div class={['from', { open: choosing === b.id }]}>
							{#each player!.times.get(b.id)! as at (at)}
								<button type="button" class="from-btn" onclick={() => ((choosing = null), player!.play(at, b.id))}>
									<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
									{t('replay.playFrom', { time: clock(at) })}
								</button>
							{/each}
						</div>
					{/if}
					{#if b.kind === 'show'}<p class="kicker">{t('page.show')}</p>{/if}
					{#if b.kind === 'ship'}<p class="kicker">{t('page.ship')}</p>{/if}
					{#if b.kind === 'discuss'}<p class="kicker">{t('page.discuss')}</p>{/if}
					<div class="md">{@html b.html}</div>

					{#if asksAbout(b.kind)}
						<!-- Phone: tabs that open the notes in place. -->
						<div class="tabs narrow-only">
							{#if lesson.notesFor(b.id).length}
								<button type="button" class="tab note" aria-expanded={tabs[b.id] === 'notes'} aria-controls="p-{b.id}" onclick={() => toggle(b.id, 'notes')}>
									{count(lesson.notesFor(b.id).length, 'page.notes1', 'page.notes')}
								</button>
							{/if}
							{#if lesson.countQuestions(b.id)}
								<button type="button" class="tab question" aria-expanded={tabs[b.id] === 'questions'} aria-controls="p-{b.id}" onclick={() => toggle(b.id, 'questions')}>
									{count(lesson.countQuestions(b.id), 'page.questions1', 'page.questions')}
								</button>
							{:else}
								<button type="button" class="tab ask" aria-expanded={tabs[b.id] === 'questions'} aria-controls="p-{b.id}" onclick={() => ((tabs[b.id] = 'questions'), (lesson.asking = b.id))}>
									{t('page.askSend')}
								</button>
							{/if}
							{#if !lesson.notesFor(b.id).length && page.guide}
								<button type="button" class="tab ask" aria-expanded={tabs[b.id] === 'notes'} aria-controls="p-{b.id}" onclick={() => toggle(b.id, 'notes')}>
									{t('page.addNote')}
								</button>
							{/if}
						</div>
						{#if tabs[b.id] && wide === false}
							<div class="panel narrow-only {tabs[b.id]}" id="p-{b.id}">
								{#if tabs[b.id] === 'notes'}
									<Notes blockId={b.id} prefix="p" />
								{:else}
									<Questions blockId={b.id} prefix="p" />
								{/if}
							</div>
						{/if}

						<!-- Computer: from the paragraph to its notes and questions, by keyboard too. -->
						{#if i > 0}
							<div class="to-thread wide-only">
								{#if lesson.notesFor(b.id).length || lesson.countQuestions(b.id)}<a class="skip" href={lesson.notesFor(b.id).length ? `#g-${b.id}` : `#m-${b.id}`} onclick={follow}>{t('page.toThread')}</a>{/if}
								<button type="button" class="ask-side" data-ask-side={b.id} onclick={() => (lesson.asking = b.id)}>{t('page.askSend')}</button>
							</div>
						{/if}
					{/if}
				</div>
			{/each}

			<section class="explain" aria-labelledby="explain-h">
				<h2 id="explain-h">{t('page.explain')}</h2>
				<ul>
					{#each page.lesson.explain as e, i (i)}<li>{e}</li>{/each}
				</ul>
				<h2>{t('page.home')}</h2>
				<p class="home">{page.lesson.home}</p>
			</section>
		</article>

		<aside class="col members-col wide-only" data-col="members" aria-label={t('page.members')}>
			{#each wide === false ? [] : blocks.slice(1) as b (b.id)}
				{#if lesson.countQuestions(b.id) || lesson.asking === b.id}
					<section class="group" data-for={b.id} id="m-{b.id}" tabindex="-1" aria-label={t('page.toThread')}>
						<Questions blockId={b.id} prefix="col" />
						<a class="back" href="#b-{b.id}" onclick={follow}>{t('page.backToText')}</a>
					</section>
				{/if}
			{/each}
		</aside>
	</div>
{/if}

<style>
	.head {
		padding: 26px 20px 14px;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}
	.eyebrow {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}
	h1 {
		margin-block-start: 1px;
		font-family: var(--font-page);
		font-weight: 900;
		font-size: 31px;
		line-height: 1.06;
		overflow-wrap: anywhere;
	}
	.notice {
		margin: 0 20px 12px;
		padding: 10px 14px;
		background: var(--ground);
		border-radius: var(--r-card);
		font-size: 15px;
	}
	.closed-guide {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		background: var(--guide-weak);
	}

	/* ── Phone first: the text only ───────────────────────────── */
	.lesson {
		padding: 4px 20px 40px;
	}
	.wide-only {
		display: none;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.block {
		scroll-margin-block-start: 16px;
	}
	.block:focus {
		outline: none;
	}
	.md :global(p) {
		margin: 0;
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.47;
	}
	.md :global(p + p) {
		margin-block-start: 10px;
	}
	.md :global(ul),
	.md :global(ol) {
		margin: 0;
		padding-inline-start: 1.3em;
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.47;
	}
	.md :global(code) {
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 0.86em;
		background: var(--ground);
		padding: 0 4px;
		border-radius: 4px;
		unicode-bidi: isolate;
	}
	.md :global(pre) {
		margin: 0;
		background: #16150f;
		color: #ffffff;
		border-radius: 8px;
		padding: 14px 16px;
		font-size: 14.5px;
		line-height: 1.6;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		overflow-x: auto;
		text-align: left;
	}
	.md :global(pre code) {
		background: none;
		padding: 0;
		font-size: inherit;
		color: inherit;
	}
	.md :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
		background: #ffffff;
		border-radius: 8px;
		border: 1px solid var(--rule);
	}
	.md :global(a) {
		color: inherit;
		text-underline-offset: 3px;
	}
	.md :global(kbd) {
		font-family: var(--font-ui);
		font-size: 0.8em;
		border: 1px solid var(--ink);
		border-radius: 4px;
		padding: 0 5px;
	}
	.kicker {
		margin: 0 0 4px;
		font-size: 13px;
		font-weight: 600;
	}
	.kind-show {
		background: var(--guide-weak);
		margin-inline: -20px;
		padding: 12px 20px;
	}
	/* "Now": the paragraph the guide is on (design/Main.png). */
	.block.playing {
		background: var(--guide-weak);
		margin-inline: -20px;
		padding: 12px 20px;
		scroll-margin-block: 140px 120px;
	}
	.from {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.from.open,
	.from:focus-within {
		position: static;
		width: auto;
		height: auto;
		clip-path: none;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block: 0 10px;
	}
	.from-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: var(--tap);
		padding: 0 14px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.block.now {
		background: var(--guide);
		color: var(--on-guide);
		margin-inline: -20px;
		padding: 12px 20px 14px;
		scroll-margin-block: 280px 120px;
	}
	.now-label {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		margin: 0 0 4px;
	}
	.pointable {
		cursor: pointer;
	}
	@media (hover: hover) {
		.pointable:hover:not(.now) {
			background: var(--guide-weak);
		}
	}
	.kind-portion :global(h2) {
		margin: 28px 0 0;
		font-size: 22px;
		line-height: 1.3;
	}
	.kind-discuss {
		border-inline-start: 4px solid var(--ink);
		padding-inline-start: 14px;
	}
	.kind-ship {
		background: var(--ink);
		color: var(--paper);
		border-radius: var(--r-card);
		padding: 14px 16px;
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block-start: 8px;
	}
	.tab {
		position: relative;
		min-width: var(--tap);
		height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: 16px;
		font: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
	}
	/* 32 px drawn, 44 px to touch */
	.tab::after {
		content: '';
		position: absolute;
		inset: -6px -2px;
	}
	.tab.note {
		background: var(--guide);
		color: var(--on-guide);
	}
	.tab.question {
		background: var(--member);
		color: var(--on-member);
	}
	.tab.ask {
		background: transparent;
		color: var(--muted);
		border: 1px solid var(--rule);
		font-weight: 400;
	}
	.tab[aria-expanded='true'] {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
	.kind-ship .tab.ask {
		color: var(--paper);
		border-color: var(--muted);
	}
	.panel {
		margin-block-start: 12px;
		color: var(--ink);
	}
	.panel.notes {
		background: var(--guide-weak);
		margin-inline: -20px;
		padding: 4px 20px;
	}
	.panel.questions {
		border: var(--line) solid var(--member);
		border-radius: var(--r-card);
		padding: 4px 14px 12px;
		background: var(--paper);
	}

	.explain {
		margin-block-start: 18px;
		padding-block-start: 14px;
		border-block-start: 3px solid var(--ink);
	}
	.explain h2 {
		font-size: 15px;
		font-weight: 700;
		margin-block: 10px 6px;
	}
	.explain ul,
	.home {
		margin: 0;
		font-family: var(--font-page);
		font-size: 19px;
		line-height: 1.47;
	}
	.explain ul {
		padding-inline-start: 1.2em;
		list-style: disc;
	}
	.md :global(ul) {
		list-style: disc;
	}
	.md :global(ol) {
		list-style: decimal;
	}

	/* ── Computer: guide, text, members ──────────────────────────── */
	@media (min-width: 760px) {
		.head {
			padding: 22px 30px 14px;
		}
		h1 {
			font-size: 38px;
			line-height: 1.05;
		}
		.lesson {
			padding-inline: 30px;
		}
		.notice {
			margin-inline: 30px;
		}
		.text {
			max-width: 40rem;
		}
	}

	@media (min-width: 1180px) {
		.head {
			border-block-end: 3px solid var(--ink);
			margin-inline: 30px;
			padding-inline: 0;
		}
		.wide-only {
			display: revert;
		}
		.narrow-only {
			display: none;
		}
		.lesson {
			display: grid;
			grid-template-columns: 232px minmax(0, 1fr) minmax(0, 1fr) 232px;
			column-gap: 26px;
			align-items: start;
		}
		.band {
			padding: 14px 0 12px;
			font-size: 14.5px;
		}
		.guide-band {
			grid-column: 1 / 3;
		}
		.members-band {
			grid-column: 3 / 5;
		}
		.label {
			display: inline-block;
			font-family: var(--font-ui);
			line-height: 1.3;
			margin: 0 0 8px;
			padding: 3px 10px;
			font-size: 14px;
			font-weight: 700;
		}
		.guide-label {
			background: var(--guide);
			color: var(--on-guide);
		}
		.members-label {
			background: var(--member);
			color: var(--on-member);
		}
		.text {
			grid-column: 2 / 4;
			grid-row: 2;
			max-width: none;
			border: 1px solid var(--ink);
			border-block-end: 0;
			padding: 22px 26px 40px;
			gap: 15px;
		}
		.md :global(p),
		.md :global(ul),
		.md :global(ol),
		.home,
		.explain ul {
			font-size: 20px;
			line-height: 1.48;
		}
		.block.now,
		.block.playing {
			margin-inline: -26px;
			padding-inline: 26px;
			scroll-margin-block: 120px;
		}
		.kind-show {
			margin-inline: -26px;
			padding: 13px 26px 15px;
		}
		.col {
			grid-row: 2;
			position: relative;
		}
		.guide-col {
			grid-column: 1;
		}
		.members-col {
			grid-column: 4;
		}
		.group {
			border-block-start: 1px solid var(--rule);
		}
		.placed .col .group {
			position: absolute;
			inset-inline: 0;
		}
		.group:focus {
			outline: 2px solid var(--member);
			outline-offset: 4px;
		}
		.back,
		.skip {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.back:focus,
		.skip:focus {
			position: static;
			inline-size: auto;
			block-size: auto;
			clip-path: none;
			display: inline-flex;
			align-items: center;
			min-height: var(--tap);
			font-size: 13.5px;
			font-weight: 600;
			color: var(--ink);
		}
		.to-thread {
			display: flex;
			justify-content: flex-end;
			gap: 12px;
			block-size: 0;
			overflow: visible;
		}
		.ask-side {
			position: relative;
			inset-block-start: -2px;
			min-height: 32px;
			padding: 0 10px;
			border: var(--line) solid var(--member);
			border-radius: 8px;
			background: var(--paper);
			color: var(--member);
			font: inherit;
			font-size: 13px;
			font-weight: 600;
			cursor: pointer;
			opacity: 0;
			transition: opacity 0.15s;
		}
		.block:hover .ask-side,
		.ask-side:focus {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ask-side {
			transition: none;
		}
	}
</style>
