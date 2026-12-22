<!--
	The hall (design/Hall.png): between live sessions there is somewhere to go and someone there.
	The partner, the open tables with who sits at each, and the channels to talk in.
	Firestore and LiveKit load after the page draws; the page reads without them.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { channelLabel, list, nameOf, tableLabel } from '#lib/app/hall/names.ts';
	import { beat, Presence } from '#lib/app/hall/presence.svelte.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import { Channel, readUntil } from '#lib/app/hall/talk.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data }: PageProps = $props();
	const h = $derived(data.hall);
	const presence = new Presence();
	let talk = $state<Record<string, Channel>>({});
	let read = $state<Record<string, number>>({});
	let hours = $state('1');

	$effect(() => {
		if (!h) return;
		const c = h.cohort.id;
		beat.at(c, '/hall');
		seat.moved('/hall');
		const channels = Object.fromEntries(h.channels.map((ch) => [ch, new Channel()]));
		talk = channels;
		read = Object.fromEntries(h.channels.map((ch) => [ch, readUntil(c, ch)]));
		const stops = [presence.watch(c), ...Object.entries(channels).map(([ch, x]) => x.watch(c, ch, 30))];
		return () => stops.forEach((s) => s());
	});

	const time = (iso: string | number) => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
	const day = (date: string) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

	// ── The partner ─────────────────────────────────────────────────────
	const partners = $derived(h?.pair ? h.pair.memberIds.filter((id) => id !== h.me.uid) : []);
	const partnerNames = $derived(h ? list(partners.map((id) => nameOf(h, id))) : '');
	const partnerLine = $derived.by(() => {
		if (!h) return '';
		const id = partners.find((p) => presence.of(p)) ?? partners[0];
		const name = nameOf(h, id);
		// Paused: "away", and nothing else (never since when, how long or why).
		if (h.people.find((x) => x.uid === id)?.away) return t('hall.paused', { name });
		const p = presence.of(id);
		if (!p) return t('hall.away', { name });
		const lesson = h.lessons[p.where.split('#')[0].replace(/^\/learn\//, '')];
		if (lesson) return p.para ? t('hall.onPage', { name, lesson, n: p.para }) : t('hall.onLesson', { name, lesson });
		return p.where === '/hall' ? t('hall.inHall', { name }) : t('hall.around', { name });
	});

	async function sitWithPartner() {
		if (!h?.pair) return;
		const said = await seat.sit(h.cohort.id, `pair-${h.pair.id}`, partnerNames, h.me.uid);
		if (said !== null) return void toast(said || t('room.cantSit'), 'refused');
		// The same page open: go where a partner is reading.
		const at = partners.map((id) => presence.of(id)).find((p) => p?.where.startsWith('/learn/'));
		if (at) await goto(at.where);
	}

	// ── The pair's fixed weekly time (phase 16) ────────────────────────
	/** A weekday's name: 0 is Sunday (3 January 2027 was a Sunday). */
	const weekday = (d: number) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 3 + d)));
	let setting = $state(false);
	let when = $state({ day: 0, time: '20:30' });
	function editTime() {
		when = { day: h?.pair?.weekly?.day ?? 0, time: h?.pair?.weekly?.time ?? '20:30' };
		setting = true;
	}
	async function saveTime(clear = false) {
		if (!h?.pair) return;
		const r = await send({ type: 'setPairTime', cohortId: h.cohort.id, pairId: h.pair.id, day: clear ? null : Number(when.day), time: clear ? '' : when.time }, t('app.offline'));
		if (!r.ok) return void toast('message' in r && r.message ? r.message : t('app.offline'), 'refused');
		setting = false;
		toast(t(clear ? 'pair.timeCleared' : 'pair.timeSet'));
		await invalidateAll();
	}

	// ── Tables ─────────────────────────────────────────────────────────
	const at = (room: string) => presence.here.filter((p) => p.table === room);
	const tables = $derived.by(() => {
		if (!h) return [];
		const crews = h.guide ? h.cohort.crews : h.cohort.crews.filter((c) => c.id === h.me.crewId || h.me.seats.includes(c.id));
		const open = [...new Set(presence.here.map((p) => p.table).filter((x): x is string => !!x?.startsWith('open-')))];
		return [
			...crews.map((c) => ({ room: `crew-${c.id}`, mine: c.id === h.me.crewId, hint: '' })),
			{ room: 'quiet', mine: false, hint: t('hall.quietHint') },
			...h.offices.map((o) => ({ room: o.id, mine: false, hint: t('hall.officeUntil', { time: time(o.until) }) })),
			...open.map((room) => ({ room, mine: false, hint: '' }))
		].map((x) => ({ ...x, who: at(x.room) }));
	});
	const myOffice = $derived(h?.offices.find((o) => o.guideId === h.me.uid));

	async function sit(room: string) {
		if (!h) return;
		const said = await seat.sit(h.cohort.id, room, tableLabel(h, room), h.me.uid);
		if (said !== null) toast(said || t('room.cantSit'), 'refused');
	}
	const startSomething = () => sit(`open-${Math.random().toString(36).slice(2, 10)}`);

	async function office(open: boolean) {
		if (!h) return;
		const r = open
			? await send({ type: 'openOfficeHours', cohortId: h.cohort.id, until: new Date(Date.now() + Number(hours) * 3600_000).toISOString() }, t('app.offline'))
			: await send({ type: 'closeOfficeHours', cohortId: h.cohort.id }, t('app.offline'));
		if (!r.ok) return void toast('message' in r && r.message ? r.message : t('app.offline'), 'refused');
		location.reload();
	}

	// ── Talk ───────────────────────────────────────────────────────────
	function preview(ch: string) {
		const said = (talk[ch]?.messages ?? []).filter((m) => !h!.blocked.includes(m.authorId));
		const last = said.at(-1);
		const unread = said.filter((m) => m.at > (read[ch] ?? 0) && m.authorId !== h!.me.uid).length;
		const text = last ? (last.hidden ? t('talk.hidden') : last.body.replace(/\s+/g, ' ').slice(0, 80) || (last.files?.[0]?.name ?? '')) : '';
		return { last, unread, text };
	}
	const href = (ch: string) => `/hall/${ch}${h && data.hall!.cohorts.length > 1 ? `?c=${h.cohort.id}` : ''}`;
</script>

{#snippet toDesk()}<Button tone="main" href="/desk">{t('desk.title')}</Button>{/snippet}

<PlaceTitle title={t('hall.title')} />

<div class="page">
{#if !h}
	<PlaceHeader eyebrow={t('hall.eyebrow')} title={t('hall.title')} />
	<State kind="empty" text={t('hall.empty')} action={page.data.me?.owner ? toDesk : undefined} />
{:else}
	<PlaceHeader eyebrow={h.cohort.hallHours ? t('hall.hours', h.cohort.hallHours) : h.cohort.name} title={t('hall.title')} />
	{#if data.hall!.cohorts.length > 1}
		<nav class="cohorts" aria-label={t('hall.cohorts')}>
			{#each data.hall!.cohorts as c (c.id)}
				<a href="/hall?c={c.id}" aria-current={c.id === h.cohort.id ? 'page' : undefined} dir="auto">{c.name}</a>
			{/each}
		</nav>
	{/if}

	{#if h.pair}
		<section class="partner" aria-labelledby="partner-title" data-partner>
			<h2 id="partner-title">{t(partners.length > 1 ? 'hall.partners' : 'hall.partner', { names: partnerNames, date: day(h.pair.to) })}</h2>
			<p data-partner-where>{partnerLine}</p>
			<button class="sit" type="button" onclick={sitWithPartner} disabled={seat.room === `pair-${h.pair.id}`}>
				<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
					><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M3 19c.5-3.5 2.5-5 5-5s4.5 1.5 5 5M13.5 14.6c.8-.4 1.6-.6 2.5-.6 2.5 0 4.5 1.5 5 5" /></svg
				>
				{t('hall.sitWith', { names: partnerNames })}
			</button>
			<div class="weekly" data-pair-time>
				{#if setting}
					<div class="when">
						<select bind:value={when.day} aria-label={t('pair.day')}>
							{#each [0, 1, 2, 3, 4, 5, 6] as d (d)}<option value={d}>{weekday(d)}</option>{/each}
						</select>
						<input type="time" bind:value={when.time} aria-label={t('pair.hour')} />
					</div>
					<div class="acts">
						<button type="button" class="light" onclick={() => saveTime()}>{t('pair.setTime')}</button>
						{#if h.pair.weekly}<button type="button" class="ghost" onclick={() => saveTime(true)}>{t('pair.clearTime')}</button>{/if}
						<button type="button" class="ghost" onclick={() => (setting = false)}>{t('build.cancel')}</button>
					</div>
				{:else if h.pair.weekly}
					<p><strong>{t('pair.fixed')}</strong> {t('pair.at', { day: weekday(h.pair.weekly.day), time: h.pair.weekly.time })} <button type="button" class="link" onclick={editTime}>{t('pair.change')}</button></p>
				{:else}
					<p>{t('pair.noTime')} <button type="button" class="link" onclick={editTime}>{t('pair.pickTime')}</button></p>
				{/if}
			</div>
			<details class="rules">
				<summary>{t('pair.rules')}</summary>
				<ol>
					<li>{t('pair.rule1')}</li>
					<li>{t('pair.rule2')}</li>
					<li>{t('pair.rule3')}</li>
					<li>{t('pair.rule4')}</li>
				</ol>
			</details>
		</section>
	{:else if !h.guide}
		<p class="hint pad">{t('hall.noPartner')}</p>
	{/if}

	<div class="body">
		<section aria-labelledby="tables-title">
			<h2 id="tables-title">{t('hall.tables')}</h2>
			<ul class="tables">
				{#each tables as table (table.room)}
					<li>
						<button type="button" class={['table', { mine: table.mine, here: seat.room === table.room }]} data-table={table.room} onclick={() => sit(table.room)}>
							<b>{tableLabel(h, table.room)}</b>
							<span class="who">
								{#each table.who.slice(0, 5) as p (p.uid)}<Avatar name={nameOf(h, p.uid)} size={30} tone="plain" />{/each}
							</span>
							<span>{table.hint || (table.who.length ? t('hall.peopleHere', { n: table.who.length }) : t('hall.nobody'))}</span>
						</button>
					</li>
				{/each}
				<li>
					<button type="button" class="table new" data-table="new" onclick={startSomething}>
						<b>{t('hall.emptyTable')}</b>
						<span class="who"></span>
						<span>{t('hall.startSomething')}</span>
					</button>
				</li>
			</ul>
			{#if h.guide}
				<div class="office">
					{#if myOffice}
						<p>{t('hall.yourOffice', { time: time(myOffice.until) })}</p>
						<Button onclick={() => office(false)}>{t('hall.closeOffice')}</Button>
					{:else}
						<label class="field">
							{t('hall.officeFor')}
							<select bind:value={hours}>
								<option value="1">{t('hall.oneHour')}</option>
								<option value="2">{t('hall.twoHours')}</option>
							</select>
						</label>
						<Button onclick={() => office(true)}>{t('hall.openOffice')}</Button>
					{/if}
				</div>
			{/if}
		</section>

		<section aria-labelledby="talk-title">
			<h2 id="talk-title">{t('hall.talk')}</h2>
			<ul class="talk surface">
				{#each h.channels.map((ch) => ({ ch, p: preview(ch) })) as { ch, p } (ch)}
					<li>
						<a href={href(ch)} data-channel={ch}>
							<Avatar name={channelLabel(h, ch)} size={36} tone={ch.startsWith('crew-') ? 'guide' : 'plain'} />
							<span class="words">
								<span class="name">{channelLabel(h, ch)}</span>
								<span class="last">{#if p.last}<bdi>{nameOf(h, p.last.authorId)}</bdi>: <bdi>{p.text}</bdi>{:else}{t('hall.nothingSaid')}{/if}</span>
							</span>
							{#if p.unread}<span class="badge" aria-label={t('hall.unread', { n: p.unread })}>{p.unread}</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
	</div>
{/if}
</div>

<style>
	.page {
		max-inline-size: 64rem;
		margin-inline: auto;
	}
	h2 {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		color: var(--muted);
		margin: 22px 4px 10px;
	}
	.pad {
		padding-inline: var(--gutter);
	}
	.hint {
		color: var(--muted);
		margin: 0;
	}
	.partner {
		margin: 4px 10px 0;
		background: var(--member);
		color: var(--on-member);
		padding: 20px 20px 18px;
		border-radius: var(--r-hero);
	}
	.partner h2 {
		color: inherit;
	}
	.partner h2 {
		font-family: var(--font-page);
		font-weight: 700;
		font-size: 23px;
		line-height: 1.18;
		margin: 0;
	}
	.partner p {
		margin: 5px 0 0;
	}
	.weekly {
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid rgb(255 255 255 / 0.25);
	}
	.weekly p {
		margin: 0;
	}
	.weekly .when {
		display: flex;
		gap: 8px;
	}
	.weekly select,
	.weekly input {
		min-height: 44px;
		flex: 1;
		color: var(--ink);
	}
	.weekly .acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 8px;
	}
	.weekly .light,
	.weekly .ghost,
	.weekly .link {
		font: inherit;
		font-weight: 600;
		border: 0;
		cursor: pointer;
		color: inherit;
	}
	.weekly .light {
		min-height: 44px;
		padding: 0 16px;
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
	}
	.weekly .ghost {
		min-height: 44px;
		padding: 0 12px;
		background: none;
	}
	.weekly .link {
		background: none;
		padding: 0;
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.rules {
		margin-top: 6px;
	}
	.rules summary {
		min-height: 44px;
		display: flex;
		align-items: center;
		cursor: pointer;
		font-weight: 600;
	}
	.rules ol {
		margin: 0;
		padding-inline-start: 20px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.sit {
		margin-top: 13px;
		width: 100%;
		min-height: 48px;
		border: 0;
		border-radius: var(--r-btn);
		padding: 0 18px;
		background: var(--paper);
		color: var(--ink);
		box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.3);
		font: inherit;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		cursor: pointer;
	}
	.sit:disabled {
		opacity: 0.7;
		cursor: default;
	}
	.body {
		padding: 0 var(--gutter) 20px;
		display: grid;
		gap: 4px;
	}
	.tables {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.table {
		inline-size: 100%;
		text-align: start;
		border: 0;
		border-radius: var(--r-card);
		background: var(--paper);
		color: var(--ink);
		padding: 14px 14px 12px;
		min-height: 118px;
		display: flex;
		flex-direction: column;
		gap: 9px;
		font: inherit;
		font-size: 13.5px;
		cursor: pointer;
		box-shadow: var(--sh-1);
		transition:
			box-shadow var(--fast) var(--ease),
			transform var(--fast) var(--ease);
	}
	@media (hover: hover) {
		.table:hover {
			box-shadow: var(--sh-2);
			transform: translateY(-1px);
		}
	}
	.table.new {
		background: transparent;
		box-shadow: none;
		border: 1.5px dashed var(--rule-strong);
		color: var(--muted);
	}
	.table.new b {
		color: var(--ink);
	}
	.table b {
		font-size: 16px;
		font-weight: 600;
	}
	.table.mine {
		background: var(--guide);
		color: var(--on-guide);
	}
	.table.here {
		box-shadow: 0 0 0 2.5px var(--member), var(--sh-2);
	}
	.who {
		display: flex;
		gap: 4px;
		min-height: 30px;
	}
	.office {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 10px;
		margin-top: 12px;
	}
	.office p {
		margin: 0;
		flex-basis: 100%;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-weight: 600;
	}

	.talk {
		list-style: none;
		margin: 0;
		padding: 4px;
	}
	.talk li + li {
		box-shadow: 0 -1px 0 var(--rule);
	}
	.talk a {
		display: flex;
		gap: 12px;
		align-items: center;
		padding: 12px;
		border-radius: 14px;
		text-decoration: none;
		color: inherit;
		min-height: var(--tap);
		transition: background var(--fast) var(--ease);
	}
	.talk a:hover {
		background: var(--ground);
	}
	.words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.name {
		font-weight: 500;
	}
	.last {
		font-size: 13.5px;
		color: var(--muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.badge {
		background: var(--member);
		color: var(--on-member);
		border-radius: var(--r-pill);
		padding: 2px 9px;
		font-size: 13px;
		font-weight: 600;
	}
	@media (min-width: 760px) {
		.partner {
			margin: 8px var(--gutter) 0;
			padding: 24px 28px 22px;
		}
		.sit {
			width: auto;
		}
		.body {
			grid-template-columns: 1fr 1fr;
			gap: 32px;
		}
		.tables {
			grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
		}
	}
	.cohorts {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 0 var(--gutter) 8px;
	}
	.cohorts a {
		min-height: 38px;
		display: inline-flex;
		align-items: center;
		padding-inline: 14px;
		background: var(--paper);
		box-shadow: var(--sh-1);
		border-radius: 999px;
		color: inherit;
		text-decoration: none;
	}
	.cohorts a[aria-current='page'] {
		background: var(--ink);
		color: var(--paper);
	}
</style>
