<!--
	The room around the page (design/before/Main.png, LivePhone.png).
	Computer: a column on the far side with the guide's picture, who is here, who is speaking,
	the guide's queue, chat and the controls. Phone: the guide's picture on top, who is here
	under it, the page in the middle, the controls at the bottom; chat opens in a sheet.
	Before the room: a line with the time, and a check of microphone and camera.
	Everything except the pictures and the sound works without LiveKit.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import type { LiveSession, Question } from '#lib/domain/types.ts';
	import { shrinkPicture } from '../lesson/shrink.ts';
	import Check from './Check.svelte';
	import { show, type LiveRoom } from './room.svelte.ts';
	import { seat } from '../hall/seat.svelte.ts';

	let { room, questions, crew = null, pair = null }: { room: LiveRoom; questions: Question[]; crew?: { id: string; name: string } | null; pair?: { id: string; partners: string[] } | null } = $props();

	const live = $derived(room.live);
	const inside = $derived(room.phase !== 'out');
	const guideName = $derived(room.name(room.guideId));
	const opensAt = $derived(live ? Date.parse(live.startsAt) - 15 * 60_000 : 0);
	let clock = $state(Date.now());
	$effect(() => {
		const id = setInterval(() => (clock = Date.now()), 15_000);
		return () => clearInterval(id);
	});
	const mayEnter = $derived(!!live && (room.guide || live.state === 'live' || clock >= opensAt));
	const when = $derived(live ? new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(live.startsAt)) : '');
	const time = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

	const speaking = $derived(room.people.find((p) => p.speaking));
	const here = $derived(room.people.length || Object.keys(room.names).length);
	const floorName = $derived(live?.floor ? room.name(live.floor) : '');
	const handAt = $derived(live?.hands.findIndex((h) => h.userId === room.me) ?? -1);
	/** Questions written on the page since the session went live, not yet answered. */
	const fresh = $derived(live?.startedAt ? questions.filter((q) => q.at >= live.startedAt! && !q.resolved) : []);

	let checking = $state(false);
	let chatOpen = $state(false);
	let words = $state('');
	let picking: HTMLInputElement | undefined = $state();

	async function say(e: SubmitEvent) {
		e.preventDefault();
		const body = words;
		if (!body.trim()) return;
		words = '';
		const problem = await room.say(body);
		if (problem) ((words = body), toast(problem, 'refused'));
	}

	async function sayPicture() {
		const file = picking?.files?.[0];
		if (!file || !room.live) return;
		const jpeg = await shrinkPicture(file);
		const r = await working(fetch(`/api/picture?cohort=${encodeURIComponent(room.cohortId)}`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: jpeg })).catch(() => null);
		const got = r?.ok ? ((await r.json()) as { id: string }) : null;
		const problem = got ? await room.say('', got.id) : room.offline;
		if (problem) toast(problem, 'refused');
		if (picking) picking.value = '';
	}

	const linked = (body: string) =>
		body.split(/(https?:\/\/[^\s<>"']+)/g).map((part, i) => ({ part, link: i % 2 === 1 }));

	// "Go to your tables": out of the session's room, to my pair's table or my crew's. The call back,
	// or the end of the pair clock, brings everyone back.
	const toPairs = $derived(live?.tablesTo === 'pairs' && !!pair);
	const tableId = $derived(toPairs ? `pair-${pair!.id}` : crew ? `crew-${crew.id}` : '');
	async function toTable() {
		if (!tableId) return;
		await room.leave();
		const label = toPairs ? pair!.partners.join(' ו־') : t('hall.crewTable', { name: crew!.name });
		const said = await seat.sit(room.cohortId, tableId, label, room.me);
		if (said !== null) toast(said || t('room.cantSit'), 'refused');
	}
	// The pair clock ticks each second while it runs.
	let tick = $state(Date.now());
	$effect(() => {
		if (!live?.tablesUntil) return;
		const id = setInterval(() => (tick = Date.now()), 1000);
		return () => clearInterval(id);
	});
	const until = $derived(live?.tablesUntil ? Date.parse(live.tablesUntil) : 0);
	const atTables = $derived(live?.state === 'live' && !!live.tables && (!until || tick < until));
	const left = $derived(until ? Math.max(0, Math.ceil((until - tick) / 1000)) : 0);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
	let minutes = $state(6);
	let wasTables = false;
	let calling = false;
	$effect(() => {
		const on = atTables;
		if (wasTables && !on && !room.guide && (seat.room.startsWith('crew-') || seat.room.startsWith('pair-'))) {
			toast(t('live.calledBack'));
			void seat.getUp().then(() => room.rejoin());
		}
		// The clock ended: the guide's page calls everyone back, once.
		if (room.guide && live?.tables && until && !on && !calling) {
			calling = true;
			void act(room.command({ type: 'sendToTables', on: false })).finally(() => (calling = false));
		}
		wasTables = on;
	});

	const rec = $derived(room.recorder);
	/** Go live starts the recording too, where the browser can record. */
	async function goLive() {
		if (await act(room.command({ type: 'goLive' }))) await room.startRecording();
	}
	async function end() {
		await room.stopRecording();
		await act(room.command({ type: 'endLive' }));
	}
	async function voice(e: Event) {
		const on = (e.currentTarget as HTMLInputElement).checked;
		const r = await room.setVoice(on);
		if (!r.ok) {
			(e.currentTarget as HTMLInputElement).checked = !on;
			if ('message' in r && r.message) toast(r.message, 'refused');
		}
	}

	async function act(p: Promise<{ ok: boolean; message?: string } | unknown>) {
		const r = (await p) as { ok: boolean; message?: string };
		if (r && !r.ok && r.message) toast(r.message, 'refused');
		return !!r?.ok;
	}
</script>

{#snippet person(id: string, size = 32)}
	<Avatar name={room.name(id) || '?'} tone={id === room.guideId ? 'guide' : 'member'} {size} />
{/snippet}

{#snippet queue(live: LiveSession)}
		<section class="queue" aria-label={t('live.queue')}>
			<h2>{t('live.queue')}</h2>
			{#if live.floor}
				<div class="row">
					{@render person(live.floor)}<span>{room.name(live.floor)}</span>
					<button class="small-btn" onclick={() => act(room.command({ type: 'giveFloor', userId: null }))}>{t('live.takeFloor')}</button>
				</div>
			{/if}
			{#each live.hands as h (h.userId)}
				<div class="row">
					{@render person(h.userId)}<span>{room.name(h.userId)}</span>
					<button class="small-btn" onclick={() => act(room.command({ type: 'giveFloor', userId: h.userId }))}>{t('live.giveFloor')}</button>
					<button class="small-btn" onclick={() => act(room.command({ type: 'allowShare', userId: h.userId, allowed: !live.sharers.includes(h.userId) }))}>
						{live.sharers.includes(h.userId) ? t('live.stopAllow') : t('live.allowShare')}
					</button>
				</div>
			{/each}
			{#each fresh as q (q.id)}
				<a class="row wrote" href="#b-{q.blockId}">{@render person(q.authorId)}<span><b>{room.name(q.authorId)}</b> {q.body}</span><small>{t('live.wrote')}</small></a>
			{/each}
			{#if !live.floor && !live.hands.length && !fresh.length}<p class="quiet">{t('live.queueEmpty')}</p>{/if}
			<div class="guide-acts">
				{#if live.state === 'planned'}
					<Button tone="now" onclick={goLive}>{t('live.goLive')}</Button>
				{:else}
					{#if room.recordedByOther}
						<!-- Another guide records it: the badge says so. -->
					{:else if !rec?.supported}
						<Button disabled>{t('live.recordNeeds')}</Button>
					{:else if rec.on}
						<Button tone="outline" onclick={() => room.stopRecording()}>{t('live.stopRecording')}</Button>
					{:else}
						<Button tone="outline" onclick={() => room.startRecording()} disabled={room.phase !== 'in'}>{t('live.record')}</Button>
					{/if}
					{#if live.tables}
						<Button tone="outline" onclick={() => act(room.command({ type: 'sendToTables', on: false }))} data-tables="on">{until ? t('live.callBackClock', { left: mmss(left) }) : t('live.callBack')}</Button>
					{:else}
						<div class="pairs-go" role="group" aria-label={t('live.toPairs')}>
							<select bind:value={minutes} aria-label={t('live.pairMinutes')}>
								{#each [3, 6, 10, 15] as m (m)}<option value={m}>{t('live.minutes', { n: m })}</option>{/each}
							</select>
							<Button tone="outline" onclick={() => act(room.command({ type: 'sendToTables', on: true, minutes, to: 'pairs' }))} data-tables="off">{t('live.toPairs')}</Button>
						</div>
						<Button tone="quiet" onclick={() => act(room.command({ type: 'sendToTables', on: true, to: 'crews' }))}>{t('live.toTables')}</Button>
					{/if}
					<Button tone="main" onclick={end}>{t('live.end')}</Button>
				{/if}
			</div>
			{#if rec?.on}<p class="note">{t('live.headphones')}</p>{/if}
			{#if rec?.failed}<p class="note" role="alert">{t('live.recordFailed')}</p>{/if}
		</section>
{/snippet}

{#snippet chatList()}
	{#if !room.guide}
		<label class="voice"><input type="checkbox" checked={room.voice} onchange={voice} />{t('live.voice')}</label>
		{#if !room.voice}<p class="quiet voice-note">{t('live.voiceNote')}</p>{/if}
	{/if}
	<ol class="chat" aria-live="polite">
		{#each room.chat as m (m.id)}
			<li>
				<b>{room.name(m.authorId)}</b>
				{#each linked(m.body) as bit, i (i)}{#if bit.link}<a href={bit.part} rel="noopener noreferrer nofollow" target="_blank">{bit.part}</a>{:else}{bit.part}{/if}{/each}
				{#each m.files ?? [] as f (f.path)}
					<img class="pic" src="/pictures/{room.cohortId}/{f.name}" alt={t('live.addPicture')} loading="lazy" />
				{/each}
			</li>
		{:else}
			<li class="quiet">{t('live.noChat')}</li>
		{/each}
	</ol>
	<form class="say" onsubmit={say}>
		<label class="pick" title={t('live.addPicture')}>
			<span class="sr">{t('live.addPicture')}</span>
			<input bind:this={picking} type="file" accept="image/*" onchange={sayPicture} />
			<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></svg>
		</label>
		<input class="words" bind:value={words} placeholder={t('live.message')} aria-label={t('live.message')} maxlength="1000" />
		<button class="go" type="submit" aria-label={t('live.send')}>
			<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="flip"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
		</button>
	</form>
{/snippet}

{#if rec?.leftover}
	<div class="before" role="status">
		<p>{t('live.recover')}</p>
		<Button tone="now" onclick={() => rec.sendLeftover()}>{t('live.recoverSend')}</Button>
	</div>
{:else if rec?.left && !rec.on}
	<p class="note sending" role="status">{t('live.sending', { n: rec.left })} {t('live.unsent')}</p>
{/if}

{#if atTables && !room.guide}
	<div class="before tables" role="status" data-go-tables>
		{#if until}<p class="pair-clock" aria-label={t('live.clockLeft', { left: mmss(left) })}>{mmss(left)}</p>{/if}
		<p>{toPairs ? t('live.pairsNow') : t('live.tablesNow')}</p>
		{#if toPairs}
			<Button tone="now" onclick={toTable} disabled={seat.room === tableId}>{t('live.goToPair', { names: pair!.partners.join(' ו־') })}</Button>
		{:else if crew}
			<Button tone="now" onclick={toTable} disabled={seat.room === `crew-${crew.id}`}>{t('live.goToTable', { name: crew.name })}</Button>
		{:else}
			<Button tone="now" href="/here">{t('live.goToHall')}</Button>
		{/if}
	</div>
{/if}

{#if live && !inside}
	<div class="before" role="status" data-live-state={live.state}>
		<span class={['dot', { on: live.state === 'live' }]}></span>
		<p>{live.state === 'live' || mayEnter ? t('live.open') : t('live.soon', { when })}</p>
		{#if mayEnter}<Button tone="now" onclick={() => (checking = true)}>{t('live.enter')}</Button>{/if}
	</div>
{/if}

{#if checking}
	<Check voice={room.guide ? null : room.voice} onvoice={voice} onjoin={(d) => ((checking = false), void room.join(d))} onclose={() => (checking = false)} />
{/if}

{#if live && inside}
	<aside class="live-room" aria-label={t('live.session')} data-phase={room.phase}>
		<div class="status">
			{#if live.state === 'live'}
				<span class="badge" data-recording={live.recording?.on ? 'yes' : 'no'}><span class="dot on"></span>{live.recording?.on ? t('live.recording') : t('live.live')}</span>
			{:else}
				<span class="badge quiet">{t('live.waiting')}</span>
			{/if}
			<span class="clock">{time(new Date(clock).toISOString())}</span>
		</div>

		<div class="stage">
			{#if room.big && !room.soundOnly}
				<!-- svelte-ignore a11y_media_has_caption -->
				<video {@attach show(room.big)} autoplay playsinline muted aria-label={room.big.source === 'screen_share' ? t('live.screen') : t('live.guideCamera')}></video>
			{:else}
				<div class="no-picture">{@render person(room.guideId, 72)}</div>
			{/if}
			<button class="sound-only" onclick={() => room.setSoundOnly(!room.soundOnly)} aria-pressed={room.soundOnly}>
				{room.soundOnly ? t('live.pictures') : t('live.soundOnly')}
			</button>
		</div>

		{#if room.small.length && !room.soundOnly}
			<div class="small">
				{#each room.small as s (s.id)}
					<!-- svelte-ignore a11y_media_has_caption -->
					<video {@attach show(s.track)} autoplay playsinline muted aria-label={room.name(s.id)}></video>
				{/each}
			</div>
		{/if}

		{#if room.muted}<Button tone="now" wide onclick={() => room.hear()}>{t('live.tapToHear')}</Button>{/if}
		{#if room.phase === 'again'}<p class="note" role="status">{t('live.again')}</p>{/if}
		{#if room.problem && room.phase !== 'in'}<p class="note" role="status">{room.problem}</p>{/if}
		{#if room.poor && !room.soundOnly}
			<p class="note" role="status">{t('live.poor')} <button class="inline" onclick={() => room.setSoundOnly(true)}>{t('live.soundOnly')}</button></p>
		{/if}

		<div class="here">
			<p class="count">{t('live.here', { n: here })}</p>
			<ul class="faces">
				{#each room.people as p, i (p.id)}
					<li class={{ speaking: p.speaking, extra: i >= 6 }} title={p.name}>{@render person(p.id, 40)}</li>
				{/each}
			</ul>
			{#if room.people.length > 6}<span class="more">{t('live.andMore', { n: room.people.length - 6 })}</span>{/if}
			{#if speaking}<p class="who">{t('live.speaking', { name: speaking.name })}</p>{/if}
		</div>

		{#if live.floor || handAt >= 0}
			<p class="floor" role="status">
				{#if live.floor === room.me}{t('live.yourFloor')}{:else if live.floor}{t('live.hasFloor', { name: floorName })}{/if}
				{#if handAt === 0}{t('live.handNext')}{:else if handAt > 0}{t('live.handWaiting')}{/if}
			</p>
		{/if}
		{#if !room.guide && live.sharers.includes(room.me)}<p class="note">{t('live.mayShare')}</p>{/if}

		{#if room.guide}<div class="queue-wide">{@render queue(live)}</div>{/if}

		<div class="chat-wide">{@render chatList()}</div>

		<div class="controls">
			<button class="ctl" aria-pressed={room.mic} onclick={() => room.toggleMic()} disabled={room.phase !== 'in'}>
				<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5c0 4 3 6 6.5 6s6.5-2 6.5-6M12 17.5V21" />{#if !room.mic}<path d="M4 4l16 16" />{/if}</svg>
				<span>{t('live.mic')}</span>
			</button>
			<button class="ctl" aria-pressed={room.cam} onclick={() => room.toggleCam()} disabled={room.phase !== 'in'}>
				<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="7" width="13" height="10" rx="2" /><path d="M16 11l5-3v8l-5-3z" />{#if !room.cam}<path d="M3 4l17 17" />{/if}</svg>
				<span>{t('live.camera')}</span>
			</button>
			{#if room.mayShare}
				<button class="ctl share" aria-pressed={room.sharing} onclick={async () => (await room.toggleShare()) && toast(t('live.notWholeScreen'), 'refused')} disabled={room.phase !== 'in'}>
					<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
					<span>{room.sharing ? t('live.stopShare') : t('live.share')}</span>
				</button>
			{/if}
			<button class="ctl hand" aria-pressed={room.handUp} onclick={() => act(room.command({ type: 'raiseHand', raised: !room.handUp }))}>
				<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10V4a1.5 1.5 0 013 0v6M14 10V5.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7s-5-2-6.5-4.5L3 13a1.5 1.5 0 012.5-1.5L8 14" /></svg>
				<span>{room.handUp ? t('live.handDown') : t('live.handUp')}</span>
			</button>
			<button class="ctl chat-btn" onclick={() => (chatOpen = true)}>
				<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="flip"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
				<span>{t('live.chat')}</span>
			</button>
			<button class="ctl leave" onclick={() => room.leave()}>
				<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="flip"><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M9 8l-4 4 4 4M5 12h11" /></svg>
				<span>{t('live.leave')}</span>
			</button>
		</div>
	</aside>

	<Sheet bind:open={chatOpen} title={t('live.chat')} closeLabel={t('live.close')}>
		{#if room.guide}{@render queue(live)}{/if}
		{@render chatList()}
	</Sheet>
{/if}

<style>
	/* "Go to your tables" floats above the room, which covers the screen on a phone. */
	.before.tables {
		position: fixed;
		inset-inline: 8px;
		inset-block-start: 8px;
		z-index: 40;
		background: var(--guide);
		color: var(--on-guide);
		border: 1px solid var(--rule-strong);
		box-shadow: 0 6px 24px rgb(0 0 0 / 0.18);
	}
	.before.tables .pair-clock {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--t-2xl, 28px);
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}
	.pairs-go {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.pairs-go select {
		min-height: 44px;
		padding-inline: 10px;
	}
	.before {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		background: var(--member-weak);
		border-radius: var(--r-card);
		padding: 12px 16px;
		margin: 0 10px 16px;
	}
	@media (min-width: 760px) {
		.before {
			max-inline-size: 44rem;
			margin-inline: auto;
		}
	}
	@media (min-width: 1180px) {
		.before {
			max-inline-size: none;
			margin-inline: var(--gutter);
		}
	}
	.before p {
		flex: 1 1 220px;
		margin: 0;
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--muted);
		flex: none;
	}
	.dot.on {
		background: var(--live);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.quiet {
		color: var(--muted);
	}
	.voice {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		font-size: 14px;
	}
	.voice input {
		width: 20px;
		height: 20px;
		accent-color: var(--ink);
	}
	.sending {
		margin-block: 0 16px;
	}
	.voice-note {
		font-size: 13px;
		margin: 0 0 8px;
	}

	/* Phone first: the LivePhone layout. */
	.live-room {
		position: fixed;
		inset: 0;
		z-index: 30;
		display: flex;
		flex-direction: column;
		pointer-events: none;
	}
	.live-room > * {
		pointer-events: auto;
	}
	.status {
		position: absolute;
		inset-block-start: 16px;
		inset-inline-start: 16px;
		z-index: 2;
		display: flex;
		gap: 10px;
	}
	.badge {
		background: var(--paper);
		color: var(--ink);
		border-radius: 8px;
		padding: 5px 10px;
		font-weight: 600;
		font-size: 14px;
		display: inline-flex;
		gap: 7px;
		align-items: center;
	}
	.clock {
		display: none;
		font-weight: 600;
	}
	.stage {
		position: relative;
		background: #3e3c33;
		height: 212px;
		flex: none;
	}
	.stage video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.no-picture {
		height: 100%;
		display: grid;
		place-items: center;
	}
	.sound-only {
		position: absolute;
		inset-block-end: 14px;
		inset-inline-start: 16px;
		min-height: var(--tap);
		border: 0;
		border-radius: var(--r-btn);
		padding: 0 18px;
		font: inherit;
		font-weight: 600;
		background: var(--paper);
		color: var(--ink);
		cursor: pointer;
	}
	.small {
		display: flex;
		gap: 6px;
		background: var(--paper);
		padding: 6px 20px 0;
	}
	.small video {
		width: 72px;
		height: 54px;
		object-fit: cover;
		border-radius: 8px;
		background: #3e3c33;
	}
	.here {
		background: var(--paper);
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 7px;
		padding: 11px 20px;
		border-block-end: 1px solid var(--rule);
	}
	.count,
	.who,
	.queue-wide,
	.chat-wide,
	.status .clock {
		display: none;
	}
	.faces {
		display: flex;
		gap: 7px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.faces .extra {
		display: none;
	}
	.faces li {
		border-radius: 50%;
		outline: 3px solid transparent;
		outline-offset: 1px;
	}
	.faces li.speaking {
		outline-color: var(--member);
	}
	.more {
		font-size: 14px;
		margin-inline-start: 4px;
	}
	.note,
	.floor {
		margin: 0;
		padding: 11px 14px;
		background: var(--member-weak);
		border-radius: var(--r-card);
	}
	.live-room > .note,
	.live-room > .floor,
	.live-room > :global(button) {
		margin: 8px 20px 0;
	}
	.inline {
		font: inherit;
		font-weight: 600;
		background: none;
		border: 0;
		text-decoration: underline;
		color: inherit;
		cursor: pointer;
		min-height: var(--tap);
	}
	.controls {
		margin-block-start: auto;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 8px;
		padding: 14px 20px calc(14px + env(safe-area-inset-bottom));
		border-block-start: 1px solid var(--rule);
		background: var(--paper);
	}
	.ctl {
		min-height: 62px;
		min-width: var(--tap);
		border-radius: 13px;
		border: 1px solid var(--rule-strong);
		background: var(--paper);
		color: var(--ink);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 3px;
		font: inherit;
		font-size: 12.5px;
		padding: 0;
		cursor: pointer;
	}
	.ctl:disabled {
		opacity: 0.5;
	}
	.ctl.hand,
	.ctl[aria-pressed='true'].share {
		background: var(--guide);
		color: var(--on-guide);
		border-color: var(--guide);
	}
	.ctl.hand[aria-pressed='true'] {
		background: var(--member);
		color: var(--on-member);
		border-color: var(--member);
	}
	.ctl.leave {
		background: var(--ink);
		color: var(--paper);
	}
	.ctl.share span {
		text-align: center;
		line-height: 1.1;
	}
	:global([dir='rtl']) .flip {
		transform: scaleX(-1);
	}

	.chat {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
		overflow-wrap: anywhere;
	}
	.chat a {
		color: var(--member);
	}
	.pic {
		display: block;
		max-width: 100%;
		max-height: 220px;
		border-radius: 8px;
		margin-block-start: 6px;
	}
	.say {
		display: flex;
		align-items: center;
		gap: 6px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-card);
		padding-inline: 6px;
		margin-block-start: 12px;
		background: var(--paper);
	}
	.say .words {
		flex: 1;
		min-width: 0;
		min-height: 52px;
		border: 0;
		background: none;
		font: inherit;
		font-size: 17px;
		color: var(--ink);
	}
	.go,
	.pick {
		min-width: var(--tap);
		min-height: var(--tap);
		display: grid;
		place-items: center;
		background: none;
		border: 0;
		color: var(--ink);
		cursor: pointer;
	}
	.pick input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.pick:focus-within {
		outline: 2px solid var(--member);
	}

	.queue h2 {
		font-size: 15px;
		margin: 0 0 8px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
		padding-block: 6px;
		border-block-start: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
	}
	.row span {
		flex: 1 1 120px;
	}
	.row small {
		color: var(--muted);
	}
	.small-btn {
		min-height: var(--tap);
		border: var(--line) solid var(--member);
		color: var(--member);
		background: var(--paper);
		border-radius: var(--r-btn);
		font: inherit;
		font-weight: 600;
		padding: 0 12px;
		cursor: pointer;
	}
	.guide-acts {
		margin-block: 10px 16px;
	}

	/* The page under the phone layout: room for the picture on top and the controls below. */
	:global(body:has(.live-room)) {
		padding-block-start: 268px;
		padding-block-end: 100px;
	}

	/* Computer: a column on the far side (design/before/Main.png). */
	@media (min-width: 1180px) {
		:global(body:has(.live-room)) {
			padding-block: 0;
			padding-inline-end: 400px;
		}
		.live-room {
			inset-inline-start: auto;
			width: 400px;
			box-sizing: border-box;
			padding: 32px 28px 24px;
			background: var(--ground);
			gap: 14px;
			overflow-y: auto;
		}
		.status {
			position: static;
			justify-content: space-between;
		}
		.status .clock {
			display: inline;
		}
		.badge {
			background: none;
			padding: 0;
			font-size: 18px;
		}
		.stage {
			height: 210px;
			border-radius: var(--r-card);
			overflow: hidden;
		}
		.small,
		.here {
			background: none;
			padding: 0;
		}
		.here {
			border: 0;
			padding-block-end: 14px;
			border-block-end: 1px solid var(--rule);
		}
		.count,
		.who {
			display: block;
			margin: 0;
			width: 100%;
		}
		.count {
			font-weight: 600;
		}
		.faces {
			flex-wrap: wrap;
		}
		.faces .extra {
			display: list-item;
		}
		.more {
			display: none;
		}
		.live-room > .note,
		.live-room > .floor,
		.live-room > :global(button) {
			margin: 0;
		}
		.queue-wide {
			display: block;
		}
		.chat-wide {
			display: flex;
			flex-direction: column;
			flex: 1;
			justify-content: space-between;
		}
		.controls {
			margin: 0;
			padding: 0;
			border: 0;
			background: none;
		}
		.ctl {
			min-height: 74px;
		}
		.chat-btn {
			display: none;
		}
	}
</style>
