<!--
	The board (design/before/Board.png): the crew's sprint and goal, five stages, the line of recent events.
	On a phone one stage at a time, swiped or picked from the tabs. On a computer all five, with
	dragging, and Alt + arrow on a focused card. Every move is a command, and a refused move says why.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { page } from '$app/state';
	import { invalidateAll } from '$app/navigation';
	import { untrack } from 'svelte';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Explain from './Explain.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import State from '#lib/ui/State.svelte';
	import { STAGES, type Card, type Stage } from '#lib/domain/types.ts';
	import { citations, sourceBlock } from '#lib/domain/sources.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import type { Command } from '#lib/domain/commands.ts';

	let { data }: PageProps = $props();
	const b = $derived(data.board);
	const crew = $derived(b?.crew ?? null);

	// ── Names and times ──
	const nameOf = (uid?: string) => (uid ? (b?.people.find((p) => p.uid === uid)?.name ?? (uid.startsWith('github:') ? uid.slice(7) : uid === 'system' ? 'GitHub' : '')) : '');
	const rtf = $derived(new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }));
	function ago(iso: string): string {
		const s = (Date.parse(iso) - Date.now()) / 1000;
		const abs = Math.abs(s);
		if (abs < 60) return rtf.format(Math.round(s), 'second');
		if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute');
		if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour');
		return rtf.format(Math.round(s / 86400), 'day');
	}
	const dayOf = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
	const localDay = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: b?.cohort.timeZone ?? 'Asia/Jerusalem' }).format(new Date(iso));
	const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

	// ── Sending ──
	let busy = $state(false);
	async function run(cmd: Command, done?: string): Promise<boolean> {
		busy = true;
		const r = await send(cmd, t('app.offline'));
		busy = false;
		if (!r.ok) {
			toast('message' in r ? r.message : t('app.offline'), 'refused', 7000);
			return false;
		}
		if (done) toast(done);
		await invalidateAll();
		return true;
	}

	// New point lines since this browser last looked: say what it was for, once; many at once are one toast.
	$effect(() => {
		const mine = b?.myPoints ?? [];
		if (!mine.length) return;
		const seen = localStorage.getItem('bonim.pointsSeen') ?? '';
		const news = mine.filter((x) => x.at > seen);
		if (news.length === 1) {
			const l = news[0];
			toast(t(l.points > 0 ? 'points.notice' : 'points.noticeLess', { n: Math.abs(l.points), why: t(`points.kind.${l.kind}`), about: l.about ?? '' }), 'done', 7000);
		} else if (news.length > 1) toast(t('points.noticeMany', { n: news.reduce((a, l) => a + l.points, 0), count: news.length }), 'done', 7000);
		localStorage.setItem('bonim.pointsSeen', mine[0].at);
	});

	// Others move cards too, and GitHub does: look again every 20 seconds while the page is in view.
	$effect(() => {
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible' && !busy && !openCard && !adding && !planning && !closing) invalidateAll();
		}, 20_000);
		return () => clearInterval(timer);
	});

	// ── Stages ──
	const byStage = $derived(Object.fromEntries(STAGES.map((s) => [s, (b?.cards ?? []).filter((c) => c.stage === s)])) as Record<Stage, Card[]>);
	let shown: Stage = $state('next');
	let columns: HTMLElement | undefined = $state();
	// A tapped stage wins over the swipe watcher while its column glides in.
	let tappedAt = 0;
	function showStage(s: Stage) {
		shown = s;
		tappedAt = Date.now();
		columns?.querySelector(`#stage-${s}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
	}
	// A swipe moves the tabs with it.
	$effect(() => {
		if (!columns) return;
		const seen = new IntersectionObserver(
			(entries) => {
				if (Date.now() - tappedAt < 1000) return;
				for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0.6) shown = (e.target as HTMLElement).dataset.stage as Stage;
			},
			{ root: columns, threshold: [0.6] }
		);
		for (const el of columns.querySelectorAll('[data-stage]')) seen.observe(el);
		return () => seen.disconnect();
	});

	const rtl = () => document.documentElement.dir === 'rtl';
	async function moveTo(card: Card, to: Stage) {
		if (to === card.stage) return;
		await run({ type: 'moveCard', cohortId: b!.cohort.id, key: card.key, to }, t('build.moved', { key: card.key, stage: t(`build.stage.${to}`) }));
	}
	function onKey(e: KeyboardEvent, card: Card) {
		if (!e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
		e.preventDefault();
		const forward = (e.key === 'ArrowLeft') === rtl();
		const i = STAGES.indexOf(card.stage) + (forward ? 1 : -1);
		if (i >= 0 && i < STAGES.length) moveTo(card, STAGES[i]);
	}
	let dragging: Card | null = $state(null);
	let over: Stage | null = $state(null);

	// What a card says at its foot (design/before/Board.png).
	function foot(c: Card): string {
		switch (c.stage) {
			case 'next':
				return c.ownerId ? nameOf(c.ownerId) : t('build.anyone');
			case 'building':
				return c.pr ? t('build.pull', { n: c.pr.number }) : c.branch ? t('build.branchOpen') : t('build.since', { when: ago(c.movedAt) });
			case 'show':
				return c.pr ? `${t('build.pull', { n: c.pr.number })}${c.pr.checks === 'failed' ? ` · ${t('build.checksFailed')}` : c.pr.checks === 'passed' ? ` · ${t('build.checksPassed')}` : ''}` : '';
			case 'explain': {
				const ex = c.explanation;
				if (!ex?.questions.length) return t('build.waitsQuestions');
				if (ex.mode === 'live') return t('build.explainLive');
				return t('build.answered', { n: Object.keys(ex.answers ?? {}).length, of: ex.questions.length });
			}
			case 'shipped':
				return c.score ? t('build.worksExplained', { w: c.score.works, e: c.score.explained }) : c.pr?.state === 'merged' ? t('build.merged') : t('build.shippedOn', { when: ago(c.movedAt) });
		}
	}
	const late = (c: Card) => !!c.dueAt && c.stage !== 'shipped' && Date.parse(c.dueAt) < Date.now();

	// ── One card, in a sheet ──
	let openKey: string | null = $state(null);
	const openCard = $derived(openKey ? (b?.cards.find((c) => c.key === openKey) ?? null) : null);
	let pullUrl = $state('');
	let pieceDraft = $state('');
	let editing = $state(false);
	let edit = $state({ title: '', why: '', lessonId: '', dueOn: '', reviewerId: '' });
	function open(c: Card) {
		openKey = c.key;
		pullUrl = c.pr?.url ?? '';
		pieceDraft = c.piece?.md ?? '';
		editing = false;
		edit = { title: c.title, why: c.why, lessonId: c.lessonId ?? '', dueOn: c.dueAt ? localDay(c.dueAt) : '', reviewerId: c.reviewerId ?? '' };
	}
	// Opened from the desk: /build?…&card=BON-14
	$effect(() => {
		const key = new URL(location.href).searchParams.get('card');
		const c = key && b?.cards.find((x) => x.key === key);
		if (c && openKey === null) untrack(() => open(c));
	});
	const isOwner = (c: Card) => c.ownerId === b?.uid;
	const inCrew = $derived(!!b?.mine);
	const readers = $derived((b?.people ?? []).filter((p) => p.role === 'member' && p.uid !== openCard?.ownerId));
	const canRead = (c: Card) => !isOwner(c) && (b!.guide || c.reviewerId === b!.uid || (!c.reviewerId && !!b!.people.find((p) => p.uid === b!.uid)));
	async function saveEdit() {
		const c = openCard!;
		if (await run({ type: 'editCard', cohortId: b!.cohort.id, key: c.key, title: edit.title, why: edit.why, lessonId: edit.lessonId || undefined, dueOn: edit.dueOn || undefined, reviewerId: edit.reviewerId || undefined }, t('build.saved'))) editing = false;
	}
	async function linkPull() {
		const c = openCard!;
		if (await run({ type: 'linkPullRequest', cohortId: b!.cohort.id, key: c.key, url: pullUrl.trim() }, t('build.pullLinked'))) pullUrl = '';
	}
	// Written work, here instead of GitHub (phase 12).
	async function savePiece(handIn: boolean) {
		const c = openCard!;
		await run({ type: 'writePiece', cohortId: b!.cohort.id, key: c.key, md: pieceDraft, handIn }, t(handIn ? 'build.pieceHanded' : 'build.pieceSaved'));
	}
	const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

	// A source in the piece (phase 15): a reference, its words from the open library, put where the cursor is.
	let area: HTMLTextAreaElement | undefined = $state();
	let cite = $state({ open: false, ref: '', busy: false, found: null as { ref: string; words: string } | null, failure: '' });
	async function findSource() {
		cite.busy = true;
		cite.failure = '';
		cite.found = null;
		try {
			const res = await working(fetch(`/api/library?ref=${encodeURIComponent(cite.ref.trim())}`));
			const body = await res.json();
			if (res.ok) cite.found = body;
			else cite.failure = String(body.failure ?? 'unreachable');
		} catch {
			cite.failure = 'unreachable';
		}
		cite.busy = false;
	}
	function putSource(ref: string, text: string) {
		const at = area?.selectionStart ?? pieceDraft.length;
		const before = pieceDraft.slice(0, at).replace(/\s*$/, '');
		const after = pieceDraft.slice(at).replace(/^\s*/, '');
		pieceDraft = `${before}${before ? '\n\n' : ''}${sourceBlock(ref, text)}\n\n${after}`;
		cite = { open: false, ref: '', busy: false, found: null, failure: '' };
	}
	const lessonTitle = (id?: string) => b?.lessons.find((l) => l.id === id)?.title ?? '';

	// ── A new card ──
	let adding = $state(false);
	let fresh = $state({ title: '', why: '', lessonId: '', dueOn: '' });
	let fromLesson = $state({ lessonId: '', all: false });
	async function addCard() {
		if (await run({ type: 'addCard', cohortId: b!.cohort.id, crewId: crew!.id, title: fresh.title, why: fresh.why, lessonId: fresh.lessonId || undefined, dueOn: fresh.dueOn || undefined }, t('build.added'))) {
			fresh = { title: '', why: '', lessonId: '', dueOn: '' };
			adding = false;
		}
	}
	async function addFromLesson() {
		const l = b!.lessons.find((x) => x.id === fromLesson.lessonId);
		if (!l) return;
		if (await run({ type: 'addLessonCards', cohortId: b!.cohort.id, crewId: fromLesson.all ? 'all' : crew!.id, courseId: l.courseId, lessonId: l.lessonId }, t('build.addedFromLesson'))) adding = false;
	}
	// Choosing a lesson for a card by hand offers its ship as the title.
	function pickLesson(id: string) {
		fresh.lessonId = id;
		const l = b?.lessons.find((x) => x.id === id);
		if (l && !fresh.title) fresh.title = l.ship.split('\n').map((s) => s.replace(/[#*_`>[\]]/g, '').trim()).find(Boolean)?.slice(0, 120) ?? '';
	}

	// ── The sprint ──
	let planning = $state(false);
	let plan = $state({ goal: '', endsOn: '', target: 6 });
	function startPlan() {
		plan = { goal: '', endsOn: addDays(b!.today, 14), target: Math.max(1, Math.min(12, crew!.memberIds.length * 2)) };
		planning = true;
	}
	async function planSprint() {
		if (await run({ type: 'planSprint', cohortId: b!.cohort.id, crewId: crew!.id, goal: plan.goal, endsOn: plan.endsOn, target: Number(plan.target) }, t('build.sprintPlanned'))) planning = false;
	}
	const sprintOn = $derived(!!b?.sprint && !b.sprint.closedAt);
	const sprintOver = $derived(sprintOn && b!.today > b!.sprint!.endsOn);
	let closing = $state(false);
	let keep: Record<string, boolean> = $state({});
	let line = $state({ helped: '', change: '' });
	const unfinished = $derived((b?.cards ?? []).filter((c) => c.stage !== 'shipped' && c.stage !== 'next'));
	function startClose() {
		keep = Object.fromEntries(unfinished.map((c) => [c.key, true]));
		const mine = b?.sprintLines[b.uid];
		line = { helped: mine?.helped ?? '', change: mine?.change ?? '' };
		closing = true;
	}
	async function writeLine() {
		if (!line.helped.trim() && !line.change.trim()) return true;
		return run({ type: 'writeSprintLine', cohortId: b!.cohort.id, crewId: crew!.id, n: b!.sprint!.n, helped: line.helped, change: line.change });
	}
	async function closeSprint() {
		if (inCrew && !(await writeLine())) return;
		const returned = unfinished.filter((c) => !keep[c.key]).map((c) => c.key);
		if (await run({ type: 'closeSprint', cohortId: b!.cohort.id, crewId: crew!.id, n: b!.sprint!.n, returned }, t('build.sprintClosed'))) closing = false;
	}

	// ── The line of recent events ──
	function said(e: NonNullable<typeof b>['events'][number]): string {
		const who = nameOf(e.actorId);
		const key = e.refs.cardKey ?? '';
		switch (e.type) {
			case 'card_added':
				return t('build.ev.added', { who, key });
			case 'card_from_issue':
				return t('build.ev.issue', { key, n: e.refs.n ?? '' });
			case 'card_moved':
				return t('build.ev.moved', { who, key, stage: t(`build.stage.${e.refs.stage ?? 'next'}`) });
			case 'pr_linked':
				return t('build.ev.linked', { who, key, n: e.refs.n ?? '' });
			case 'pr_merged':
				return t('build.ev.merged', { key, n: e.refs.n ?? '' });
			case 'pr_closed':
				return t('build.ev.closed', { key, n: e.refs.n ?? '' });
			case 'sprint_planned':
				return t('build.ev.sprintPlanned', { who, n: e.refs.n ?? '' });
			case 'sprint_closed':
				return t('build.ev.sprintClosed', { who, n: e.refs.n ?? '' });
			case 'review_written':
				return t('build.ev.review', { who, key });
			case 'questions_set':
			case 'question_more':
				return t('build.ev.questions', { key });
			case 'answer_recorded':
				return t('build.ev.answer', { key, n: e.refs.n ?? '' });
			case 'not_yet':
				return t('build.ev.notYet', { key });
		}
		return '';
	}
	const q = (crewId?: string) => `?c=${b?.cohort.id}${crewId ? `&crew=${crewId}` : ''}`;
</script>

{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}
{#snippet makeCrews()}<Button tone="main" href="/desk#s-crews">{t('build.makeCrews')}</Button>{/snippet}

<PlaceTitle title={t('nav.build')} />

{#if !b}
	<PlaceHeader eyebrow={t('build.eyebrow')} title={t('build.title')} />
	<State kind="empty" text={t('build.empty')} action={page.data.me?.owner ? toDesk : undefined} />
{:else}
	{#if b.cohorts.length > 1 || b.crews.length > 1}
		<nav class="switch" aria-label={t('build.crews')}>
			{#if b.cohorts.length > 1}
				{#each b.cohorts as c (c.id)}<a href="/build?c={c.id}" aria-current={c.id === b.cohort.id ? 'page' : undefined} dir="auto">{c.name}</a>{/each}
			{/if}
			{#each b.crews as c (c.id)}<a class="crew" href="/build{q(c.id)}" aria-current={c.id === crew?.id ? 'page' : undefined} dir="auto">{c.name}</a>{/each}
		</nav>
	{/if}

	{#if !crew}
		<PlaceHeader eyebrow={b.cohort.name} title={t(b.guide ? 'build.noCrews' : 'build.noCrewYet')} />
		<State kind="empty" text={t(b.guide ? 'build.noCrewsText' : 'build.noCrewYetText')} action={b.guide ? makeCrews : undefined} />
	{:else}
		<header class="top">
			<div class="what">
				<p class="eyebrow">
					{t('build.crewLine', { crew: crew.name })}{#if sprintOn}, {t('build.sprintLine', { n: b.sprint!.n, day: dayOf(b.sprint!.endsOn) })}{/if}
				</p>
				<h1 dir="auto">{sprintOn ? b.sprint!.goal : t('build.noSprint')}</h1>
			</div>
			<div class="side">
				{#if sprintOn}
					<div class="goal" aria-label={t('build.goalOf', { n: b.shipped, of: b.sprint!.target })}>
						<div class="goal-words"><strong>{t('build.crewGoal')}</strong><span>{t('build.shippedOf', { n: b.shipped, of: b.sprint!.target })}</span></div>
						<div class="bar"><span style:inline-size="{Math.min(100, (100 * b.shipped) / b.sprint!.target)}%"></span></div>
					</div>
				{/if}
				<div class="acts">
					{#if (inCrew || b.guide) && !sprintOn}<Button tone="now" onclick={startPlan}>{t('build.planSprint')}</Button>{/if}
					{#if (inCrew || b.guide) && sprintOn}<Button tone={sprintOver ? 'now' : 'outline'} onclick={startClose}>{t('build.endSprint')}</Button>{/if}
					{#if inCrew || b.guide}<Button tone="main" onclick={() => (adding = true)}>{t('build.newCard')}</Button>{/if}
				</div>
			</div>
		</header>
		{#if sprintOver}<p class="said" role="status">{t('build.sprintOver')}</p>{/if}

		<div class="tabs" role="tablist" aria-label={t('build.stages')}>
			{#each STAGES as s (s)}
				<button role="tab" aria-selected={shown === s} aria-controls="stage-{s}" onclick={() => showStage(s)}>
					<span class="count num">{byStage[s].length}</span><span class="lab">{t(`build.stage.${s}`)}</span>
				</button>
			{/each}
		</div>

		<div class="columns" bind:this={columns}>
			{#each STAGES as s (s)}
				<section
					id="stage-{s}"
					class={['column', { over: over === s }]}
					data-stage={s}
					aria-labelledby="h-{s}"
					ondragover={(e) => {
						if (!dragging) return;
						e.preventDefault();
						over = s;
					}}
					ondragleave={() => (over = over === s ? null : over)}
					ondrop={(e) => {
						e.preventDefault();
						const c = dragging;
						dragging = null;
						over = null;
						if (c) moveTo(c, s);
					}}
				>
					<h2 id="h-{s}">{t(`build.stage.${s}`)} <span class="n num">{byStage[s].length}</span></h2>
					<p class="sub">{t(`build.stageSub.${s}`)}</p>
					{#each byStage[s] as c (c.key)}
						<button
							class={['card', c.stage, { mine: c.ownerId === b.uid }]}
							draggable="true"
							ondragstart={() => (dragging = c)}
							ondragend={() => {
								dragging = null;
								over = null;
							}}
							onclick={() => open(c)}
							onkeydown={(e) => onKey(e, c)}
							aria-describedby="move-hint"
						>
							<span class="key"><span dir="ltr" class="num">{c.key}</span>{#if late(c)} · <span class="late">{t('build.late')}</span>{/if}</span>
							<span class="title" dir="auto">{c.title}</span>
							<span class="foot">
								{#if c.ownerId && c.stage !== 'next'}<Avatar name={nameOf(c.ownerId) || '?'} size={30} tone="plain" />{#if b?.people.find((p) => p.uid === c.ownerId)?.away}<span class="away">{t('chip.away')}</span>{/if}{/if}
								{#if c.reviewerId && (c.stage === 'show' || c.stage === 'explain')}<Avatar name={nameOf(c.reviewerId) || '?'} size={30} tone="plain" />{/if}
								<span>{foot(c)}</span>
							</span>
						</button>
					{:else}
						<p class="none">{t('build.emptyStage')}</p>
					{/each}
				</section>
			{/each}
		</div>
		<p id="move-hint" class="sr">{t('build.moveHint')}</p>

		{#if b.events.length}
			<section class="events" aria-labelledby="events-title">
				<h2 id="events-title" class="sr">{t('build.recent')}</h2>
				<ul>
					{#each b.events.filter((e) => said(e)).slice(0, 4) as e (e.id)}
						<li><span dir="auto">{said(e)}</span><time datetime={e.at}>{ago(e.at)}</time></li>
					{/each}
				</ul>
			</section>
		{/if}
		{#if crew.repo}<p class="repo"><a href="https://github.com/{crew.repo}" target="_blank" rel="noopener" dir="ltr">github.com/{crew.repo}</a> · {t('build.branchHint', { prefix: b.cohort.prefix })}</p>{/if}

		<!-- One card -->
		<Sheet bind:open={() => !!openCard, (v) => !v && (openKey = null)} title={openCard ? `${openCard.key} · ${t(`build.stage.${openCard.stage}`)}` : ''} closeLabel={t('app.close')}>
			{#if openCard}
				{@render cardSheet(openCard)}
			{/if}
		</Sheet>

		{#snippet cardSheet(c: Card)}
				<div class="sheet">
					{#if !editing}
						<h3 dir="auto">{c.title}</h3>
						{#if c.why}<p dir="auto">{c.why}</p>{/if}
						<dl>
							<dt>{t('build.owner')}</dt><dd>{c.ownerId ? nameOf(c.ownerId) : t('build.anyone')}</dd>
							<dt>{t('build.reader')}</dt><dd>{c.reviewerId ? nameOf(c.reviewerId) : b.partner && c.ownerId === b.uid ? t('build.readerPartner', { name: nameOf(b.partner) }) : t('build.readerNone')}</dd>
							{#if c.lessonId}<dt>{t('build.lesson')}</dt><dd><a href="/learn/{c.lessonId}">{lessonTitle(c.lessonId)}</a></dd>{/if}
							{#if c.dueAt}<dt>{t('build.due')}</dt><dd class={{ late: late(c) }}>{dayOf(localDay(c.dueAt))}</dd>{/if}
							{#if c.branch}<dt>{t('build.branch')}</dt><dd dir="ltr">{c.branch}</dd>{/if}
							{#if c.pr}<dt>{t('build.pullRequest')}</dt><dd><a href={c.pr.url} target="_blank" rel="noopener">#{c.pr.number}</a> · {t(`build.pr.${c.pr.state}`)}{#if c.pr.lines} · {t('build.lines', { n: c.pr.lines })}{/if}{#if c.pr.approvedBy} · {t('build.approvedBy', { name: nameOf(c.pr.approvedBy) })}{/if}</dd>{/if}
							{#if c.issue}<dt>{t('build.issue')}</dt><dd><a href={c.issue.url} target="_blank" rel="noopener">#{c.issue.number}</a></dd>{/if}
						</dl>

						{#if c.pieceHtml && (c.piece?.handedIn || !isOwner(c) || c.stage !== 'building')}
							<section class="piece" aria-label={t('build.piece')}>
								<h4>{t('build.piece')}{#if !c.piece?.handedIn} · <span class="draft">{t('build.pieceDraft')}</span>{/if}</h4>
								{#if c.piece && citations(c.piece.md).length}<p class="cites" dir="auto">{t('source.cites', { list: citations(c.piece.md).join(' · ') })}</p>{/if}
								<div class="text" dir="auto">{@html c.pieceHtml}</div>
							</section>
						{/if}

						<Explain {c} cohortId={b.cohort.id} uid={b.uid} examiner={b.examiner} canRead={canRead(c)} {busy} {run} {nameOf} />

						<div class="acts col">
							{#if c.stage === 'next' && inCrew && (!c.ownerId || isOwner(c))}
								<Button tone="main" wide disabled={busy} onclick={() => moveTo(c, 'building')}>{t('build.take')}</Button>
							{/if}
							{#if isOwner(c) && (c.stage === 'building' || c.stage === 'show')}
								<details class="write" open={!!c.piece || c.stage === 'building'}>
									<summary>{t('build.pieceWrite')}</summary>
									<p class="hint">{t('build.pieceHint')}</p>
									<textarea bind:this={area} bind:value={pieceDraft} rows="10" maxlength={20000} dir="auto" aria-label={t('build.piece')}></textarea>
									<div class="cite">
										{#if cite.open}
											<label class="field">{t('source.refLabel')}<input bind:value={cite.ref} dir="auto" maxlength="160" placeholder={t('source.refHint')} onkeydown={(e) => e.key === 'Enter' && cite.ref.trim() && (e.preventDefault(), findSource())} /></label>
											{#if cite.found}
												<figure class="source"><figcaption><cite dir="auto">{cite.found.ref}</cite></figcaption><blockquote class="found" dir="auto">{cite.found.words}</blockquote></figure>
											{/if}
											{#if cite.failure}<p class="said refused" role="alert">{t(`source.failure.${cite.failure}` as Key)}</p>{/if}
											<div class="acts">
												{#if cite.found}
													<Button tone="main" onclick={() => putSource(cite.found!.ref, cite.found!.words)}>{t('source.add')}</Button>
												{:else}
													<Button tone="main" disabled={cite.busy || !cite.ref.trim()} onclick={findSource}>{cite.busy ? t('source.finding') : t('source.find')}</Button>
												{/if}
												{#if cite.failure}<Button onclick={() => putSource(cite.ref, t('source.paste'))}>{t('source.addEmpty')}</Button>{/if}
												<Button tone="quiet" onclick={() => (cite = { open: false, ref: '', busy: false, found: null, failure: '' })}>{t('build.cancel')}</Button>
											</div>
										{:else}
											<Button onclick={() => (cite.open = true)}>{t('source.cite')}</Button>
										{/if}
									</div>
									<p class="hint">{t('build.pieceWords', { n: words(pieceDraft) })}</p>
									<div class="acts">
										<Button tone="main" disabled={busy || !pieceDraft.trim()} onclick={() => savePiece(true)}>{c.piece?.handedIn ? t('build.save') : t('build.pieceHandIn')}</Button>
										{#if !c.piece?.handedIn}<Button disabled={busy} onclick={() => savePiece(false)}>{t('build.pieceSave')}</Button>{/if}
									</div>
								</details>
							{/if}
							{#if (c.stage === 'next' || c.stage === 'building') && (isOwner(c) || b.guide) && c.ownerId && !c.piece?.handedIn}
								{#if isOwner(c)}<p class="or">{t('build.or')}</p>{/if}
								<form class="pull" onsubmit={(e) => (e.preventDefault(), linkPull())}>
									<Input id="pull-url" label={t('build.pullUrl')} hint={t('build.pullUrlHint', { key: c.key })} bind:value={pullUrl} placeholder="https://github.com/…/pull/5" dir="ltr" required />
									<Button type="submit" disabled={busy}>{t('build.toShow')}</Button>
								</form>
							{/if}
							{#if c.stage === 'show' && canRead(c)}
								<Button tone="main" wide disabled={busy} onclick={() => moveTo(c, 'explain')}>{t(c.piece && !c.pr ? 'build.approvePiece' : 'build.approve')}</Button>
							{/if}
							{#if (c.stage === 'show' && (isOwner(c) || b.guide)) || (c.stage === 'explain' && isOwner(c))}
								<Button wide disabled={busy} onclick={() => moveTo(c, 'building')}>{t('build.backToBuilding')}</Button>
							{/if}
							{#if c.stage !== 'next' && c.stage !== 'shipped' && (isOwner(c) || b.guide)}
								<Button wide tone="quiet" disabled={busy} onclick={() => moveTo(c, 'next')}>{t('build.giveBack')}</Button>
							{/if}
							{#if c.stage !== 'shipped' && (inCrew || b.guide)}
								<Button wide tone="quiet" onclick={() => (editing = true)}>{t('build.edit')}</Button>
							{/if}
						</div>
					{:else}
						<form class="form" onsubmit={(e) => (e.preventDefault(), saveEdit())}>
							<Input id="e-title" label={t('build.what')} bind:value={edit.title} required maxlength={120} dir="auto" />
							<label class="field">{t('build.why')}<textarea bind:value={edit.why} maxlength={600} rows="3" dir="auto"></textarea></label>
							<label class="field">{t('build.lesson')}
								<select bind:value={edit.lessonId}><option value="">{t('build.noLesson')}</option>{#each b.lessons as l (l.id)}<option value={l.id}>{l.title}</option>{/each}</select>
							</label>
							<Input id="e-due" type="date" label={t('build.due')} bind:value={edit.dueOn} />
							<label class="field">{t('build.reader')}
								<select bind:value={edit.reviewerId}>
									<option value="">{t('build.readerAny')}</option>
									{#each readers as p (p.uid)}<option value={p.uid}>{p.name}{p.uid === b.partner ? ` · ${t('build.partner')}` : ''}</option>{/each}
								</select>
							</label>
							<div class="acts"><Button type="submit" tone="main" disabled={busy}>{t('build.save')}</Button><Button onclick={() => (editing = false)}>{t('build.cancel')}</Button></div>
						</form>
					{/if}
				</div>
		{/snippet}

		<!-- A new card -->
		<Sheet bind:open={adding} title={t('build.newCard')} closeLabel={t('app.close')}>
			<form class="form" onsubmit={(e) => (e.preventDefault(), addCard())}>
				<label class="field">{t('build.lesson')}
					<select value={fresh.lessonId} onchange={(e) => pickLesson(e.currentTarget.value)}><option value="">{t('build.noLesson')}</option>{#each b.lessons as l (l.id)}<option value={l.id}>{l.title}</option>{/each}</select>
				</label>
				<Input id="n-title" label={t('build.what')} hint={t('build.whatHint')} bind:value={fresh.title} required maxlength={120} dir="auto" />
				<label class="field">{t('build.why')}<textarea bind:value={fresh.why} maxlength={600} rows="3" dir="auto" placeholder={t('build.whyHint')}></textarea></label>
				<Input id="n-due" type="date" label={t('build.due')} bind:value={fresh.dueOn} />
				<Button type="submit" tone="main" wide disabled={busy}>{t('build.add')}</Button>
			</form>
			{#if b.guide && b.lessons.length}
				<form class="form from-lesson" onsubmit={(e) => (e.preventDefault(), addFromLesson())}>
					<h3>{t('build.fromLesson')}</h3>
					<p class="hint">{t('build.fromLessonHint')}</p>
					<label class="field">{t('build.lesson')}
						<select bind:value={fromLesson.lessonId} required><option value="" disabled>{t('build.pickLesson')}</option>{#each b.lessons as l (l.id)}<option value={l.id}>{l.title}</option>{/each}</select>
					</label>
					<label class="check"><input type="checkbox" bind:checked={fromLesson.all} /> {t('build.allCrews')}</label>
					<Button type="submit" wide disabled={busy || !fromLesson.lessonId}>{t('build.makeFromLesson')}</Button>
				</form>
			{/if}
		</Sheet>

		<!-- Planning the sprint: one screen -->
		<Sheet bind:open={planning} title={t('build.planSprint')} closeLabel={t('app.close')}>
			<form class="form" onsubmit={(e) => (e.preventDefault(), planSprint())}>
				<Input id="s-goal" label={t('build.sprintGoal')} hint={t('build.sprintGoalHint')} bind:value={plan.goal} required maxlength={160} dir="auto" />
				<Input id="s-ends" type="date" label={t('build.sprintEnds')} bind:value={plan.endsOn} required />
				<label class="field">{t('build.sprintTarget')}<input type="number" min="1" max="50" bind:value={plan.target} required /></label>
				<p class="hint">{t('build.sprintNext', { n: byStage.next.length })}</p>
				<Button type="submit" tone="main" wide disabled={busy}>{t('build.startSprint')}</Button>
			</form>
		</Sheet>

		<!-- Ending the sprint -->
		<Sheet bind:open={closing} title={t('build.endSprint')} closeLabel={t('app.close')}>
			<form class="form" onsubmit={(e) => (e.preventDefault(), closeSprint())}>
				{#if unfinished.length}
					<fieldset>
						<legend>{t('build.unfinished')}</legend>
						{#each unfinished as c (c.key)}
							<div class="keep">
								<span dir="auto"><strong>{c.key}</strong> {c.title}</span>
								<label><input type="radio" name="k-{c.key}" checked={keep[c.key]} onchange={() => (keep[c.key] = true)} /> {t('build.keep')}</label>
								<label><input type="radio" name="k-{c.key}" checked={!keep[c.key]} onchange={() => (keep[c.key] = false)} /> {t('build.return')}</label>
							</div>
						{/each}
					</fieldset>
				{:else}
					<p class="hint">{t('build.nothingUnfinished')}</p>
				{/if}
				{#if inCrew}
					<label class="field">{t('build.helped')}<textarea bind:value={line.helped} maxlength={300} rows="2" dir="auto"></textarea></label>
					<label class="field">{t('build.change')}<textarea bind:value={line.change} maxlength={300} rows="2" dir="auto"></textarea></label>
				{/if}
				{#if Object.keys(b.sprintLines).length}
					<div class="lines">
						<h3>{t('build.linesSoFar')}</h3>
						<ul>
							{#each Object.entries(b.sprintLines) as [uid, l] (uid)}
								<li><strong>{nameOf(uid)}</strong>{#if l.helped}<span dir="auto">{t('build.helpedShort')}: {l.helped}</span>{/if}{#if l.change}<span dir="auto">{t('build.changeShort')}: {l.change}</span>{/if}</li>
							{/each}
						</ul>
					</div>
				{/if}
				<div class="acts">
					{#if inCrew}<Button disabled={busy} onclick={async () => (await writeLine()) && toast(t('build.lineSaved'))}>{t('build.saveLine')}</Button>{/if}
					<Button type="submit" tone="main" disabled={busy}>{t('build.closeSprint')}</Button>
				</div>
			</form>
		</Sheet>
	{/if}
{/if}

<style>
	.switch {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 14px var(--gutter) 0;
	}
	.switch a {
		min-height: 38px;
		display: inline-flex;
		align-items: center;
		padding-inline: 14px;
		background: var(--paper);
		box-shadow: var(--sh-1);
		border-radius: var(--r-pill);
		color: inherit;
		font-size: 15px;
		text-decoration: none;
	}
	.switch a[aria-current='page'] {
		background: var(--ink);
		color: var(--paper);
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 16px 32px;
		align-items: flex-end;
		justify-content: space-between;
		padding: 26px var(--gutter) 10px;
	}
	.eyebrow {
		margin: 0 0 4px;
		font-size: 14px;
		font-weight: 500;
		color: var(--muted);
	}
	h1 {
		font-family: var(--font-ui);
		font-size: clamp(28px, 4.4vw, 42px);
		line-height: 1.08;
		margin: 0;
		max-inline-size: 22ch;
	}
	.side {
		display: flex;
		flex-wrap: wrap;
		gap: 16px 24px;
		align-items: center;
	}
	.goal {
		flex: 1 1 220px;
		min-inline-size: 220px;
		padding: 12px 14px;
		background: var(--member-weak);
		border-radius: 14px;
	}
	.goal-words {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 8px;
		font-size: 15px;
	}
	.bar {
		block-size: 8px;
		border-radius: 999px;
		background: var(--paper);
		overflow: hidden;
	}
	.bar span {
		display: block;
		block-size: 100%;
		background: var(--member);
		border-radius: 999px;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.acts.col {
		flex-direction: column;
		align-items: stretch;
		margin-top: 16px;
	}
	.said {
		margin: 8px var(--gutter) 0;
		padding: 12px 16px;
		background: var(--guide-weak);
		border-radius: 14px;
	}
	/* Stages: one at a time on a phone, all five on a computer. */
	/* The five stages as one strip: how many in each, the one you see in black. */
	.tabs {
		display: flex;
		gap: 4px;
		margin: 12px var(--gutter) 4px;
		padding: 4px;
		background: var(--sunk);
		border-radius: 16px;
	}
	.tabs button {
		flex: 1 1 0;
		min-width: 0;
		min-height: 52px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0;
		padding: 4px 2px;
		border: 0;
		border-radius: 12px;
		background: transparent;
		color: var(--ink-soft);
		font: inherit;
		cursor: pointer;
		transition:
			background var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}
	.tabs button[aria-selected='true'] {
		background: var(--paper);
		color: var(--ink);
		box-shadow: var(--sh-1);
	}
	.count {
		font-size: 18px;
		font-weight: 700;
		line-height: 1.2;
	}
	.lab {
		font-size: 12.5px;
		line-height: 1.2;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-inline-size: 100%;
	}
	.columns {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc(100% - 2 * var(--gutter));
		gap: 16px;
		padding: 8px var(--gutter) 16px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: var(--gutter);
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.column {
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-block-size: 200px;
		border-radius: var(--r-card);
		transition: background var(--fast) var(--ease);
	}
	.column.over {
		background: var(--guide-weak);
	}
	.column h2 {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 6px 2px 0;
		font-family: var(--font-ui);
		font-size: 16px;
		font-weight: 700;
	}
	.column h2 .n {
		display: inline-grid;
		place-items: center;
		min-inline-size: 24px;
		block-size: 22px;
		padding-inline: 6px;
		box-sizing: border-box;
		border-radius: var(--r-pill);
		background: var(--paper);
		box-shadow: var(--sh-1);
		font-size: 12.5px;
		font-weight: 600;
	}
	.sub {
		margin: -6px 2px 4px;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.4;
	}
	.none {
		margin: 0;
		padding: 18px 12px;
		color: var(--muted);
		font-size: 14px;
		text-align: center;
		border: 1.5px dashed var(--rule-strong);
		border-radius: 14px;
	}
	@media (min-width: 1000px) {
		.tabs {
			display: none;
		}
		.columns {
			grid-auto-flow: row;
			grid-template-columns: repeat(5, minmax(0, 1fr));
			gap: 12px;
			overflow: visible;
			padding-block-start: 16px;
		}
		/* Lanes on a computer */
		.column {
			padding: 10px 10px 12px;
			background: var(--sunk);
		}
		.column h2 .n {
			box-shadow: none;
		}
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		text-align: start;
		padding: 14px 16px;
		border: 0;
		border-radius: 14px;
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
		min-block-size: var(--tap);
		box-shadow: var(--sh-1);
		transition:
			box-shadow var(--fast) var(--ease),
			transform var(--fast) var(--ease);
	}
	@media (hover: hover) {
		.card:hover {
			box-shadow: var(--sh-2);
			transform: translateY(-1px);
		}
	}
	.card:active {
		transform: scale(0.99);
	}
	.card:focus-visible {
		outline: 2px solid var(--member);
		outline-offset: 2px;
	}
	.card.explain {
		background: var(--guide);
		color: var(--on-guide);
	}
	.card.shipped {
		background: var(--ink);
		color: var(--paper);
	}
	.card.mine:not(.explain):not(.shipped) {
		box-shadow: inset 3px 0 0 var(--member), var(--sh-1);
	}
	:global([dir='rtl']) .card.mine:not(.explain):not(.shipped) {
		box-shadow: inset -3px 0 0 var(--member), var(--sh-1);
	}
	.key {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.02em;
		opacity: 0.7;
	}
	.late {
		font-weight: 700;
		color: var(--live);
		opacity: 1;
	}
	.card.explain .late,
	.card.shipped .late {
		color: inherit;
	}
	.title {
		font-weight: 600;
		font-size: 17px;
		line-height: 1.35;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		opacity: 0.85;
	}
	.events {
		margin: 8px var(--gutter) 0;
		padding: 14px 18px;
		background: var(--paper);
		box-shadow: var(--sh-1);
		border-radius: var(--r-card);
		font-size: 15px;
	}
	.events ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 8px;
	}
	.events li {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.events time {
		color: var(--muted);
		flex: none;
	}
	.repo {
		margin: 12px var(--gutter) 24px;
		color: var(--muted);
		font-size: 15px;
	}
	.sheet h3 {
		margin: 0 0 8px;
		font-size: 22px;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 6px 14px;
		margin: 14px 0 0;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
	dd.late {
		font-weight: 700;
	}
	.form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.from-lesson {
		margin-top: 28px;
		padding-top: 18px;
		border-top: 1px solid var(--rule);
	}
	.from-lesson h3 {
		margin: 0;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	.field textarea,
	.field select,
	.field input {
		font-weight: 400;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: center;
		min-block-size: var(--tap);
	}
	.pull {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 0;
	}
	.hint {
		color: var(--muted);
		margin: 0;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 10px;
	}
	legend {
		font-weight: 700;
		margin-bottom: 8px;
	}
	.keep {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		align-items: center;
	}
	.keep > span {
		flex: 1 1 100%;
	}
	.keep label {
		display: flex;
		gap: 6px;
		align-items: center;
		min-block-size: var(--tap);
	}
	.lines ul {
		margin: 0;
		padding-inline-start: 18px;
		display: grid;
		gap: 6px;
	}
	.lines li span {
		display: block;
	}
	.sr {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.away {
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--ground);
		color: var(--muted);
		font-size: 13px;
	}
	.piece {
		background: var(--guide-weak);
		padding: 14px 16px;
		margin-block: 12px;
		border-radius: 16px;
	}
	.piece h4 {
		margin: 0 0 6px;
		font-size: 15px;
	}
	.piece .draft {
		color: var(--muted);
		font-weight: 400;
	}
	.piece .text {
		font-family: var(--font-ui);
		font-size: 18px;
		line-height: 1.6;
		max-block-size: 50vh;
		overflow: auto;
	}
	.piece .text :global(p) {
		margin: 0 0 10px;
	}
	.piece .text :global(:not(figure) > blockquote) {
		margin: 8px 0;
		padding-inline-start: 12px;
		border-inline-start: 3px solid var(--rule);
		color: var(--muted);
	}
	.write {
		background: var(--ground);
		border-radius: 16px;
		padding: 4px 14px 14px;
	}
	.write summary {
		min-block-size: var(--tap);
		display: flex;
		align-items: center;
		font-weight: 700;
		cursor: pointer;
	}
	.piece .cites {
		margin: 0 0 8px;
		font-size: var(--t-sm);
		font-weight: 600;
		color: var(--source-edge);
	}
	.piece :global(figure.source) {
		background: var(--paper);
	}
	.cite {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-block: 8px;
	}
	.cite .found {
		white-space: pre-line;
		max-height: 14em;
		overflow: auto;
	}
	.write textarea {
		inline-size: 100%;
		font: 18px/1.6 var(--font-ui);
		padding: 12px 14px;
		resize: vertical;
		/* Each line its own direction: a ::: מקור line and a Hebrew paragraph both read right. */
		unicode-bidi: plaintext;
	}
	.write .hint {
		color: var(--muted);
		font-size: 14px;
		margin: 4px 0 8px;
	}
	.or {
		text-align: center;
		color: var(--muted);
		margin: 4px 0;
	}
</style>
