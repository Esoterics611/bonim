<!--
	A workshop evening: design/path/live.png. The order on one side, one draft large in the middle,
	the notes on the other. On a phone the draft fills the screen, and the rest are three tabs.
	The connection, hands, pair clock and recording are the live session's own (LiveRoom). All of
	it works without the voice server, except the sound.
-->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import { eveningTable } from '#lib/domain/hall.ts';
	import { LIVE_LIMITS } from '#lib/domain/live.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { send as sendCommand } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import { beat } from '#lib/app/hall/presence.svelte.ts';
	import Check from '#lib/app/live/Check.svelte';
	import { LiveRoom, show } from '#lib/app/live/room.svelte.ts';
	import type { Evening } from '#lib/app/workshop/evening.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import NotesOn from '#lib/app/workshop/NotesOn.svelte';
	import type { Command } from '#lib/domain/commands.ts';
	import type { PlanStep } from '#lib/domain/types.ts';

	let { data }: PageProps = $props();
	// One page is one workshop's evenings, so these are made once.
	// svelte-ignore state_referenced_locally
	const room = new LiveRoom(data.cohortId, data.uid, data.guide, t('app.offline'), data.voice);
	let ev = $state<Evening | null>(null);
	let lost = $state(false);
	const live = $derived(room.live);
	const on = $derived(live?.state === 'live');
	const table = $derived(ev?.table ?? null);
	let tab = $state<'plan' | 'notes' | 'people'>('notes');

	let now = $state(Date.now());
	onMount(() => {
		const place = `/workshop/${data.key}/live`;
		const settle = setTimeout(() => beat.at(data.cohortId, place), 400);
		const tick = setInterval(() => (now = Date.now()), 1000);
		const events = new EventSource(`${place}/events?c=${encodeURIComponent(data.cohortId)}`);
		events.addEventListener('evening', (e) => {
			const d = JSON.parse((e as MessageEvent).data);
			room.update(d);
			ev = d.evening;
			lost = false;
		});
		events.onerror = () => {
			lost = true;
			// A listener's door closed: the sound goes with it.
			if (data.listener) void room.leave();
		};
		return () => {
			clearTimeout(settle);
			clearInterval(tick);
			events.close();
			void room.leave();
		};
	});

	async function act(p: Promise<unknown>): Promise<boolean> {
		const r = (await p) as { ok: boolean; message?: string } | undefined;
		if (r && !r.ok && r.message) toast(r.message, 'refused');
		return !!r?.ok;
	}
	/** A workshop's command, with the cohort filled in. */
	const say = (c: Record<string, unknown>) => act(sendCommand({ cohortId: data.cohortId, ...c } as unknown as Command, t('app.offline')));
	const on1 = (c: Record<string, unknown>) => say({ liveId: live!.id, ...c });

	const mmss = (until: string) => {
		const s = Math.max(0, Math.ceil((Date.parse(until) - now) / 1000));
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
	};
	const when = $derived(live ? new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(live.startsAt)) : '');

	// In the room: whoever came in with sound, and whoever has the page open.
	const inside = $derived([...new Set([...room.people.map((p) => p.id), ...(ev?.here ?? [])])]);
	const someone = (uid: string) => ev?.people.find((p) => p.uid === uid) ?? { uid, name: room.name(uid), i: -1 };
	const speaking = $derived(room.people.find((p) => p.speaking)?.name ?? (live?.floor ? room.name(live.floor) : ''));
	const hands = $derived(live?.hands ?? []);

	// To the pairs, and back: the same clock as in any live session.
	const until = $derived(live?.tablesUntil ? Date.parse(live.tablesUntil) : 0);
	const away = $derived(on && !!live?.tables && (!until || now < until));
	let was = false;
	/** I went to my pair's table, so I come back from it by myself. */
	let atPair = false;
	const mine = $derived(live ? eveningTable(live, data.uid) : null);
	const partners = $derived(mine?.partners.map((u) => someone(u).name).join(' ו־') ?? '');
	let calling = false;
	$effect(() => {
		const out = away;
		if (was && !out && !data.guide && atPair) {
			atPair = false;
			toast(t('live.calledBack'));
			void seat.getUp().then(() => room.rejoin());
		}
		if (data.guide && live?.tables && until && !out && !calling) {
			calling = true;
			void act(room.command({ type: 'sendToTables', on: false })).finally(() => (calling = false));
		}
		was = out;
	});
	/** Other pairs each time. */
	const shuffled = (who: string[]) => who.map((u) => [Math.random(), u] as const).sort((a, b) => a[0] - b[0]).map(([, u]) => u);
	async function toPair() {
		await room.leave();
		// Tonight's pair; whoever came late, or is the only one here, sits at the team's table.
		const [id, label] = mine ? [mine.room, partners] : [`crew-${data.crewId}`, data.title];
		const said = await seat.sit(data.cohortId, id, label, data.uid);
		if (said === null) atPair = true;
		else {
			toast(said || t('room.cantSit'), 'refused');
			void room.rejoin();
		}
	}

	/** Members come in a quarter of an hour before, or once the guide has started. Said, not refused at the button. */
	const doorOpens = $derived(live ? Date.parse(live.startsAt) - LIVE_LIMITS.openBeforeMs : 0);
	const tooEarly = $derived(!data.guide && live?.state === 'planned' && now < doorOpens);
	const doorTime = $derived(new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(doorOpens)));
	let checking = $state(false);
	let putting = $state('');
	let minutes = $state(8);
	let editing = $state<PlanStep[] | null>(null);
	let words = $state('');
	async function chat(e: SubmitEvent) {
		e.preventDefault();
		const body = words;
		if (!body.trim()) return;
		words = '';
		const problem = await room.say(body);
		if (problem) ((words = body), toast(problem, 'refused'));
	}
	const mayPoint = $derived(!!table && (data.guide || table.owner.uid === data.uid));
	/** Everyone sees the same place: the line that was pointed at comes into view. */
	const following = (el: HTMLElement) => {
		const point = (e: Event) => {
			if (!mayPoint || !table || (e.target as HTMLElement).closest('a')) return;
			const x = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]');
			if (!x) return;
			const n = Number(x.dataset.pick);
			void on1({ type: 'pointTable', cardKey: table.key, pick: table.pick === n ? null : n });
		};
		el.addEventListener('click', point);
		$effect(() => {
			void table?.html;
			el.querySelector('.picked')?.scrollIntoView({ block: 'nearest' });
		});
		return () => el.removeEventListener('click', point);
	};
	// ── The lesson page, open for everyone at the guide's paragraph ──
	const open = $derived(data.lessons.find((l) => l.id === live?.page?.lessonId));
	const openAt = (lessonId: string, blockId?: string) => on1({ type: 'openPage', key: data.key, at: { lessonId, blockId: blockId ?? data.lessons.find((l) => l.id === lessonId)?.blocks[0]?.id ?? '' } });
	const reading = (el: HTMLElement) => {
		const press = (e: Event) => {
			const x = (e.target as HTMLElement).closest<HTMLElement>('[data-block]');
			if (data.guide && x && open && !(e.target as HTMLElement).closest('a, input, button')) void openAt(open.id, x.dataset.block);
		};
		el.addEventListener('click', press);
		$effect(() => {
			const id = live?.page?.blockId;
			if (id) el.querySelector(`[data-block="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
		});
		return () => el.removeEventListener('click', press);
	};
	async function goLive() {
		if (await act(room.command({ type: 'goLive' }))) await room.startRecording();
	}
	async function endLive() {
		await room.stopRecording();
		await act(room.command({ type: 'endLive' }));
	}
</script>

<PlaceTitle title={data.title} />

{#snippet order()}
	{#if live?.plan && !editing}
		<ol class="plan" aria-label={t('ev.plan')}>
			{#each live.plan as p, i (i)}
				{const here = $derived(i === (live.planAt ?? 0))}
				<li class={{ here, past: i < (live.planAt ?? 0) }} aria-current={here ? 'step' : undefined}>
					<svelte:element this={data.guide ? 'button' : 'div'} class="step" onclick={data.guide ? () => on1({ type: 'movePlan', to: i }) : undefined} role={data.guide ? undefined : 'presentation'}>
						<i aria-hidden="true"></i><span dir="auto">{p.title}</span><b aria-label={t('ev.minutes', { n: p.minutes })}>{p.minutes}</b>
					</svelte:element>
				</li>
			{/each}
		</ol>
	{/if}
	{#if data.guide && live?.plan}
		{#if editing}
			<form class="deep edit" onsubmit={async (e) => (e.preventDefault(), (await on1({ type: 'setPlan', plan: editing })) && (editing = null))}>
				{#each editing as p, i (i)}
					<div><input bind:value={p.title} aria-label={t('ev.stepName')} maxlength="80" dir="auto" /><input type="number" min="1" max="120" bind:value={p.minutes} aria-label={t('live.planMinutes')} /><button type="button" class="link" disabled={editing.length === 1} onclick={() => (editing = editing!.filter((_, j) => j !== i))}>{t('ev.dropStep')}</button></div>
				{/each}
				<div><button type="button" class="link" onclick={() => (editing = [...editing!, { title: '', minutes: 5, kind: 'table' }])}>{t('ev.addStep')}</button><button class="small">{t('try.saySave')}</button></div>
			</form>
		{:else}<button class="link" onclick={() => (editing = live.plan!.map((p) => ({ ...p })))}>{t('ev.edit')}</button>{/if}
	{/if}
	{#if ev?.parts.length}
		<div class="deep parts">
			<b>{t('ev.partsTable')}</b>
			<ul>
				{#each ev.parts as p (p.id)}
					<li>
						{#if p.holder}<Face name={p.holder.name} i={p.holder.i} size={28} />{:else}<span class="none"></span>{/if}
						<span>{t(p.told ? 'ev.partTold' : 'ev.partNot', { part: p.title })}</span>
						{#if data.guide && p.holder && !p.told}<button class="small" onclick={() => say({ type: 'tellPart', workshopId: data.workshopId, partId: p.id })}>{t('ws.told')}</button>{/if}
					</li>
				{/each}
			</ul>
			{#if !data.listener}<a href="/workshop/{data.key}/part{data.q}">{t(data.guide ? 'ws.readParts' : 'ws.openPart')}</a>{/if}
		</div>
	{/if}
{/snippet}

{#snippet guideActs()}
	<div class="deep acts">
		{#if live?.state === 'planned'}<button class="go" onclick={goLive}>{t('live.goLive')}</button>
		{:else if live}
			<div class="row">
				{#if live.tables}<button class="small" onclick={() => act(room.command({ type: 'sendToTables', on: false }))}>{t('live.callBack')}{live.tablesUntil ? ` ${mmss(live.tablesUntil)}` : ''}</button>
				{:else}
					{const pairMinutes = $derived(live.plan?.[live.planAt ?? 0]?.kind === 'pairs' ? live.plan[live.planAt ?? 0].minutes : 8)}
					<button class="small" onclick={() => act(room.command({ type: 'sendToTables', on: true, minutes: pairMinutes, to: 'pairs', among: shuffled(inside) }))}>{t('ev.toPairs', { n: pairMinutes })}</button>
				{/if}
				<button class="small" onclick={() => on1({ type: 'pickSpeaker', workshopId: data.workshopId, among: inside })}>{t('ev.who')}</button>
			</div>
			<div class="row">
				{#if table}<button class="small" onclick={() => on1({ type: 'putOnTable', cardKey: null, minutes: 1 })}>{t('ev.off')}</button>
				{:else if ev?.works.length}
					<select bind:value={putting} aria-label={t('ev.which')}><option value="">{t('ev.which')}</option>{#each ev.works as w (w.key)}<option value={w.key}>{w.name}: {w.title}</option>{/each}</select>
					<input type="number" min="1" max="60" bind:value={minutes} aria-label={t('live.planMinutes')} />
					<button class="small" disabled={!putting} onclick={async () => (await on1({ type: 'putOnTable', cardKey: putting, minutes })) && (putting = '')}>{t('ev.put')}</button>
				{:else}<p>{t('ev.noDrafts')}</p>{/if}
			</div>
			{#if on && !table && !live.page}<div class="row">{#each data.lessons as l (l.id)}<button class="small" onclick={() => openAt(l.id)}>{t('ev.pageOpen', { title: l.title })}</button>{/each}</div>{/if}
			<div class="row">
				{#if room.recorder?.supported && !room.recordedByOther && room.phase === 'in'}<button class="small" onclick={() => (room.recorder?.on ? room.stopRecording() : room.startRecording())}>{t(room.recorder.on ? 'live.stopRecording' : 'live.record')}</button>{/if}
				<button class="small" aria-pressed={!!live.open} onclick={() => on1({ type: 'openEvening', on: !live.open })}>{t(live.open ? 'ev.closeDoor' : 'ev.openDoor')}</button>
				<button class="small" onclick={endLive}>{t('live.end')}</button>
			</div>
		{/if}
		{#each hands as h (h.userId)}<div class="row"><span>{room.name(h.userId)}</span><button class="small" onclick={() => act(room.command({ type: 'giveFloor', userId: h.userId }))}>{t('live.giveFloor')}</button></div>{/each}
		{#if live?.floor}<div class="row"><span>{t('live.hasFloor', { name: room.name(live.floor) })}</span><button class="small" onclick={() => act(room.command({ type: 'giveFloor', userId: null }))}>{t('live.takeFloor')}</button></div>{/if}
	</div>
{/snippet}

{#snippet controls()}
	<div class="controls">
		{#if data.listener}<p>{t('ev.listener')}</p>{:else if live}<button class="hand" aria-pressed={room.handUp} onclick={() => act(room.command({ type: 'raiseHand', raised: !room.handUp }))}>{t(room.handUp ? 'live.handDown' : 'live.handUp')}</button>{/if}
		<div class="row">
			{#if room.phase === 'out' || room.phase === 'failed'}
				{#if live && tooEarly}<p class="door">{t('ev.doorAt', { time: doorTime })}</p>
				{:else if live}<button class="soft" onclick={() => (data.listener ? void room.join({ useMic: false, useCam: false }) : (checking = true))}>{t('ev.join')}</button>{/if}
			{:else}
				{#if !data.listener}<button class="soft" aria-pressed={room.mic} onclick={() => room.toggleMic()} disabled={room.phase !== 'in'}>{t('live.mic')}</button>
				<button class="soft" aria-pressed={room.cam} onclick={() => room.toggleCam()} disabled={room.phase !== 'in'}>{t('live.camera')}</button>{/if}
				{#if room.mayShare}<button class="soft" aria-pressed={room.sharing} onclick={async () => (await room.toggleShare()) && toast(t('live.notWholeScreen'), 'refused')} disabled={room.phase !== 'in'}>{t(room.sharing ? 'live.stopShare' : 'live.share')}</button>{/if}
				<button class="soft" aria-pressed={room.soundOnly} onclick={() => room.setSoundOnly(!room.soundOnly)}>{t(room.soundOnly ? 'ev.withPictures' : 'ev.onlySound')}</button>
			{/if}
			<a class="soft" href="/workshop/{data.key}{data.q}">{t('ev.out')}</a>
		</div>
		{#if room.muted}<button class="soft" onclick={() => room.hear()}>{t('live.tapToHear')}</button>{/if}
		{#if room.problem && room.phase !== 'in'}<p role="status">{room.problem}</p>{/if}
		{#if live?.open && !data.listener}<p>{t('ev.isOpen')}</p>{/if}
		{#if live?.recording?.on}<p>{t('ev.recorded')}</p>{/if}
		{#if !data.guide && !data.listener}<label class="voice"><input type="checkbox" checked={room.voice} onchange={(e) => void room.setVoice(e.currentTarget.checked)} />{t('live.voice')}</label>{/if}
	</div>
{/snippet}

{#snippet talk()}
	{#if !data.listener}<details class="deep talk">
		<summary>{t('ev.chat')}{room.chat.length ? ` (${room.chat.length})` : ''}</summary>
		<ol aria-live="polite">{#each room.chat as m (m.id)}<li dir="auto"><b>{room.name(m.authorId)}</b> {m.body}</li>{/each}</ol>
		<form onsubmit={chat}><input bind:value={words} aria-label={t('ev.chat')} maxlength="1000" dir="auto" /><button class="small" disabled={!words.trim()}>{t('live.send')}</button></form>
	</details>{/if}
{/snippet}

{#snippet pinned()}
	<h2>{t('ws.onWork')}</h2>
	{#if table}<NotesOn notes={table.notes} to={table.owner.name} add={table.owner.uid === data.uid || data.listener ? undefined : (kind, text) => say({ type: 'addNote', key: table!.key, kind, text })} />
	{:else}<p>{t('ev.nothingYet')}</p>{/if}
{/snippet}

{#snippet faces()}
	<div class="room">
		<span class="heads">{#each inside.slice(0, 7) as uid (uid)}{const p = $derived(someone(uid))}<Face name={p.name || '?'} i={p.i} guide={p.i < 0} size={42} />{/each}</span>
		<span>{inside.length === 1 ? t('ev.here1') : t('ev.here', { n: inside.length })}{speaking ? `, ${t('ev.speaking', { name: speaking })}` : ''}</span>
	</div>
{/snippet}

<div class="ws evening" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="side first">
		<header>
			<p class="kind">{t('path.kind.workshop')}, {t('ev.nth', { n: ev?.n ?? 1, of: ev?.of ?? 1 })}</p>
			<h1 dir="auto">{data.title}</h1>
		</header>
		<div class="wide">{@render order()}</div>
		<div class="wide push">{#if data.guide}{@render guideActs()}{/if}{@render controls()}</div>
	</div>

	<section class="table" aria-live="polite">
		{#if lost}<p class="flag" role="status">{t('ev.lost')}</p>{/if}
		{#if away && !data.guide && !data.listener}
			<div class="flag pairs"><b>{live?.tablesUntil ? mmss(live.tablesUntil) : ''}</b><span>{t('live.pairsNow')}</span>{#if seat.room !== (mine?.room ?? `crew-${data.crewId}`)}<button class="small dark" onclick={toPair}>{mine ? t('live.goToPair', { names: partners }) : t('live.goToTable', { name: data.title })}</button>{/if}</div>
		{/if}
		{#if live?.speaker}
			<div class="flag speaker"><Face name={someone(live.speaker).name || '?'} i={someone(live.speaker).i} size={44} /><b>{live.speaker === data.uid ? t('ev.youExplain') : t('ev.explains', { name: room.name(live.speaker) })}</b>
				{#if live.speaker === data.uid && !live.passed?.includes(data.uid)}<button class="small dark" onclick={() => on1({ type: 'passSpeaker' })}>{t('ev.pass')}</button>{/if}</div>
		{/if}
		{#if room.big && !room.soundOnly && (!table || room.big.source === 'screen_share')}
			<!-- svelte-ignore a11y_media_has_caption -->
			<video {@attach show(room.big)} autoplay playsinline muted aria-label={room.big.source === 'screen_share' ? t('live.screen') : t('live.guideCamera')}></video>
		{/if}
		{#if table}
			<div class="who"><Face name={table.owner.name || '?'} i={table.owner.i} size={44} /><div><b>{t('ev.tableOf', { name: table.owner.name })}</b><span>{t(mayPoint ? 'ev.pointHint' : 'ev.samePlace')}</span></div><b class="clock" role="timer">{mmss(table.until)}</b></div>
			<h2 dir="auto">{table.title}</h2>
			<div class={['text', { point: mayPoint }]} dir="auto" {@attach following}>{@html table.html}</div>
			{#if table.pr}<p><a href={table.pr} target="_blank" rel="noopener noreferrer">{t('ws.seeLink')}</a></p>{/if}
		{:else if open && live?.page}
			<div class="who"><div><b dir="auto">{open.title}</b><span>{t(data.guide ? 'ev.pageHint' : 'ev.samePlace')}</span></div>{#if data.guide}<button class="small dark" onclick={() => on1({ type: 'openPage', key: data.key, at: null })}>{t('ev.pageClose')}</button>{/if}</div>
			<div class={['text page', { point: data.guide }]} dir="auto" {@attach reading}>
				{#each open.blocks as b (b.id)}<div class={['b', `kind-${b.kind}`, { on: live.page.blockId === b.id }]} data-block={b.id} aria-current={live.page.blockId === b.id ? 'true' : undefined}>{@html b.html}</div>{/each}
			</div>
		{:else if !room.big || room.soundOnly}
			<div class="empty">
				{#if !live}<h2>{ev ? t('ev.ended') : ''}</h2>
				{:else if live.state === 'planned'}<h2>{t('ev.startsAt', { when })}</h2><p>{t('ws.partTogether')}</p>
				{:else}<Face name={ev?.guide.name || '?'} i={-1} size={72} /><h2 dir="auto">{live.plan?.[live.planAt ?? 0]?.title ?? ''}</h2><p>{t('ev.nothingYet')}</p>{/if}
			</div>
		{/if}
		{@render faces()}
	</section>

	<div class="side last wide">{@render pinned()}{@render talk()}</div>

	<!-- A phone: the hand always there, and three tabs under the table. -->
	<div class="phone">
		{@render controls()}
		<div class="tabs" role="tablist">
			{#each [['plan', t('ev.plan')], ['notes', t('ev.notes')], ['people', t('ev.people')]] as const as [id, label] (id)}<button role="tab" aria-selected={tab === id} onclick={() => (tab = id)}>{label}</button>{/each}
		</div>
		<div role="tabpanel" class="tab">
			{#if tab === 'plan'}{#if data.guide}{@render guideActs()}{/if}{@render order()}
			{:else if tab === 'notes'}{@render pinned()}
			{:else}
				<ul class="people">{#each ev?.people ?? [] as p (p.uid)}<li><Face name={p.name} i={p.i} size={36} />{p.name}<small>{inside.includes(p.uid) ? t('path.also') : ''}</small></li>{/each}</ul>
				{@render talk()}
			{/if}
		</div>
	</div>
</div>

{#if checking}<Check voice={data.guide ? null : room.voice} onvoice={(e: Event) => void room.setVoice((e.currentTarget as HTMLInputElement).checked)} onjoin={(d) => ((checking = false), void room.join(d))} onclose={() => (checking = false)} />{/if}

<style>
	.evening {
		display: flex;
		flex-direction: column;
		gap: 16px;
		box-sizing: border-box;
		padding: max(18px, env(safe-area-inset-top)) 14px max(20px, env(safe-area-inset-bottom));
	}
	h1 {
		margin-block-start: 2px;
		font-size: 28px;
		line-height: 1;
	}
	.table h2 {
		margin-block-start: 2px;
		font-size: 25px;
		font-weight: 700;
		line-height: 1.2;
	}
	.side > header {
		padding-inline: 10px;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.table {
		display: flex;
		flex-direction: column;
		gap: 14px;
		box-sizing: border-box;
		min-block-size: 52dvh;
		padding: 20px;
		border-radius: 30px;
		background: #ffffff;
		color: #15131f;
		--ring: #ffffff;
	}
	.table .text {
		overflow-x: auto;
	}
	.point :global([data-pick]) {
		cursor: pointer;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 12px;
		line-height: 1.25;
	}
	.who div {
		display: grid;
	}
	.who div b {
		font-size: 19px;
	}
	.clock {
		margin-inline-start: auto;
		font-size: 32px;
		font-weight: 900;
		font-variant-numeric: tabular-nums;
	}
	video {
		inline-size: 100%;
		max-block-size: 60dvh;
		border-radius: 20px;
		background: #15131f;
	}
	.page {
		max-block-size: 62dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.b {
		padding: 6px 12px;
		border-radius: 16px;
	}
	.b.on {
		background: #ffebb0;
	}
	.point .b {
		cursor: pointer;
	}
	.b.kind-portion {
		font-weight: 900;
		font-size: 21px;
	}
	.empty {
		display: grid;
		justify-items: center;
		align-content: center;
		flex: 1;
		gap: 12px;
		text-align: center;
	}
	.flag {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-radius: 20px;
		background: #ffb300;
		font-weight: 700;
	}
	.pairs b {
		font-size: 28px;
		font-weight: 900;
		font-variant-numeric: tabular-nums;
	}
	.speaker {
		--ring: #ffb300;
		font-size: 19px;
	}
	.ws .dark {
		background: #15131f;
		color: #ffffff;
	}
	.room {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-block-start: auto;
	}
	.heads {
		display: flex;
	}
	.heads > :global(* + *) {
		margin-inline-start: -7px;
	}
	.plan {
		display: grid;
		gap: 3px;
	}
	.step {
		display: flex;
		align-items: center;
		gap: 12px;
		inline-size: 100%;
		min-block-size: 46px;
		box-sizing: border-box;
		padding: 8px 14px;
		border: 0;
		border-radius: 18px;
		background: none;
		color: inherit;
		font: 500 16px/1.25 var(--font-ui);
		text-align: start;
	}
	button.step {
		cursor: pointer;
	}
	.step i {
		flex: none;
		inline-size: 20px;
		block-size: 20px;
		box-sizing: border-box;
		border: 3px solid currentcolor;
		border-radius: 50%;
	}
	.step span {
		flex: 1;
	}
	.past .step i {
		background: currentcolor;
	}
	.here .step {
		background: #ffffff;
		color: #15131f;
		font-weight: 700;
	}
	.here .step i {
		border-color: var(--f);
		background: var(--f);
	}
	.deep {
		border-radius: 22px;
		padding: 14px 16px;
		font-size: 15.5px;
	}
	.parts {
		--ring: var(--soft);
	}
	.parts ul {
		display: grid;
		gap: 9px;
		margin-block: 10px;
	}
	.parts li {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.parts li > span:nth-child(2) {
		flex: 1;
	}
	.none {
		inline-size: 28px;
		block-size: 28px;
		box-sizing: border-box;
		border: 2px dashed currentcolor;
		border-radius: 50%;
	}
	.acts,
	.controls,
	.edit {
		display: grid;
		gap: 10px;
	}
	.row,
	.edit div {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.row > span {
		flex: 1;
	}
	.edit input,
	.acts :is(select, input) {
		flex: 1;
		min-inline-size: 100px;
		border: 0;
		border-radius: 14px;
		background: #ffffff;
		color: #15131f;
	}
	:is(.edit, .acts) input[type='number'] {
		flex: none;
		min-inline-size: 0;
		inline-size: 76px;
	}
	.hand {
		min-block-size: 54px;
		border: 0;
		border-radius: 27px;
		background: #ffb300;
		color: #15131f;
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
	.hand[aria-pressed='true'] {
		background: #ffffff;
	}
	.soft {
		flex: 1;
		display: grid;
		place-items: center;
		min-block-size: 48px;
		box-sizing: border-box;
		padding: 4px 12px;
		border: 0;
		border-radius: 24px;
		background: var(--soft);
		color: var(--on);
		font: 700 16px/1.15 var(--font-ui);
		text-align: center;
		text-decoration: none;
		cursor: pointer;
	}
	.soft[aria-pressed='true'] {
		background: #ffffff;
		color: #15131f;
	}
	.controls p,
	.voice {
		font-size: 14.5px;
	}
	.voice {
		display: flex;
		align-items: center;
		gap: 8px;
		min-block-size: 44px;
	}
	.side h2,
	.phone h2 {
		margin-block-end: 2px;
		font-size: 18px;
		font-weight: 700;
	}
	.last,
	.tab {
		display: grid;
		align-content: start;
		gap: 12px;
	}
	summary {
		min-block-size: 32px;
		cursor: pointer;
	}
	.talk ol {
		display: grid;
		gap: 6px;
		max-block-size: 220px;
		margin-block: 8px;
		overflow-y: auto;
	}
	.talk form {
		display: flex;
		gap: 8px;
	}
	.talk input {
		flex: 1;
		min-inline-size: 0;
		border: 0;
		border-radius: 14px;
		background: #ffffff;
		color: #15131f;
	}
	.wide {
		display: none;
	}
	.phone {
		display: grid;
		gap: 14px;
	}
	.tabs {
		display: flex;
		gap: 4px;
		padding: 5px;
		border-radius: 29px;
		background: #15131f;
	}
	.tabs button {
		flex: 1;
		min-block-size: 48px;
		border: 0;
		border-radius: 24px;
		background: none;
		color: #ffffff;
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
	.tabs button[aria-selected='true'] {
		background: #ffffff;
		color: #15131f;
	}
	.people li {
		display: flex;
		align-items: center;
		gap: 10px;
		min-block-size: 48px;
		font-weight: 500;
	}
	.people small {
		margin-inline-start: auto;
		font-size: 14.5px;
	}
	@media (min-width: 1000px) {
		.evening {
			display: grid;
			grid-template-columns: 286px minmax(0, 1fr) 278px;
			gap: 22px;
			padding: 24px;
		}
		h1 {
			font-size: 35px;
		}
		.side > header {
			padding: 0;
		}
		.side {
			display: flex;
			flex-direction: column;
			gap: 14px;
		}
		.side.last {
			display: grid;
		}
		.wide {
			display: grid;
			gap: 14px;
		}
		.push {
			margin-block-start: auto;
		}
		.phone {
			display: none;
		}
		.table {
			padding: 24px 28px;
		}
	}
</style>
