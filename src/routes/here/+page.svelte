<!--
	Who is here: design/path/people.png. The guide who is walking around, the stops with people at
	them now, the evenings on now, then the partner, the other tables and talk. Only who is in now:
	never when someone was last seen, and never how long they stayed.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { channelLabel, list, nameOf, tableLabel } from '#lib/app/hall/names.ts';
	import { beat, Presence } from '#lib/app/hall/presence.svelte.ts';
	import { soundCheck } from '#lib/app/live/sound.svelte.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import { Channel, readUntil } from '#lib/app/hall/talk.svelte.ts';
	import { hall } from '#lib/app/hall/firebase.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import { handUp, tryOfTable, tryTable } from '#lib/domain/hall.ts';
	import type { Field, Hand } from '#lib/domain/types.ts';
	import type { Command } from '#lib/domain/commands.ts';

	let { data }: PageProps = $props();
	const h = $derived(data.hall);
	const presence = new Presence();
	let talk = $state<Record<string, Channel>>({});
	let read = $state<Record<string, number>>({});
	let now = $state(Date.now());
	onMount(() => {
		const tick = setInterval(() => (now = Date.now()), 20_000);
		return () => clearInterval(tick);
	});

	const cid = $derived(h?.cohort.id ?? '');
	$effect(() => {
		const c = cid;
		if (!c) return;
		beat.at(c, '/here');
		seat.moved('/here');
		const chs = data.hall!.channels;
		const channels = Object.fromEntries(chs.map((ch) => [ch, new Channel()]));
		talk = channels;
		read = Object.fromEntries(chs.map((ch) => [ch, readUntil(c, ch)]));
		const stops = [presence.watch(c), ...Object.entries(channels).map(([ch, x]) => x.watch(c, ch, 30))];
		return () => stops.forEach((s) => s());
	});

	// ── Hands: mine as a member, everyone's as a guide, as they change ──
	// svelte-ignore state_referenced_locally
	let mine = $state<Hand | null>(data.hall?.hand ?? null);
	// svelte-ignore state_referenced_locally
	let hands = $state<Hand[]>(data.hall?.hands ?? []);
	$effect(() => {
		const c = cid;
		const guide = !!h?.guide;
		if (!c) return;
		let stop = () => {};
		let over = false;
		void hall().then(({ db, f, uid }) => {
			if (over) return;
			stop = guide
				? f.onSnapshot(f.collection(db, `cohorts/${c}/hands`), (s) => (hands = s.docs.map((d) => d.data() as Hand)), () => {})
				: f.onSnapshot(f.doc(db, `cohorts/${c}/hands/${uid}`), (d) => (mine = (d.data() as Hand | undefined) ?? null), () => {});
		}).catch(() => {});
		return () => ((over = true), stop());
	});
	const myHand = $derived(mine && handUp(mine, now) ? mine : null);
	const waiting = $derived(hands.filter((x) => handUp(x, now)).sort((a, b) => a.at.localeCompare(b.at)));
	let line = $state('');
	const run = async (cmd: Command) => {
		const r = await send(cmd, t('app.offline'));
		if (!r.ok) toast('message' in r && r.message ? r.message : t('app.offline'), 'refused');
		return r.ok;
	};
	async function sitWithHand(x: Hand) {
		if (!(await run({ type: 'comeTo', cohortId: cid, userId: x.userId }))) return;
		await sit(x.room, x.name);
	}
	async function sitWithGuide() {
		await sit(myHand!.room, myHand!.coming!.name);
		await run({ type: 'dropHand', cohortId: cid });
	}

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
		const stop = stopOf(p);
		if (stop) return t('hall.onLesson', { name, lesson: h.tries[stop].title });
		const lesson = h.lessons[p.where.split('#')[0].replace(/^\/learn\//, '')];
		if (lesson) return p.para ? t('hall.onPage', { name, lesson, n: p.para }) : t('hall.onLesson', { name, lesson });
		return p.where === '/here' ? t('hall.inHall', { name }) : t('hall.around', { name });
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

	// ── Who is where ───────────────────────────────────────────────────
	const others = $derived(presence.here.filter((p) => h?.people.some((x) => x.uid === p.uid) && p.uid !== h.me.uid));
	/** The stop someone is at: by the table they sit at, or the page and paragraph they have open. */
	function stopOf(p: { where: string; table?: string }): string | null {
		const tries = h?.tries ?? {};
		const at = p.table ? tryOfTable(p.table) : null;
		if (at && tries[at]) return at;
		const m = /^\/learn\/([a-z0-9-]+\/[a-z0-9-]+)(?:#b-([a-z0-9-]+))?$/.exec(p.where) ?? /^\/path\/([a-z0-9-]+\/[a-z0-9-]+)\/([a-z0-9-]+)$/.exec(p.where);
		if (!m) return null;
		const here = Object.keys(tries).filter((k) => k.startsWith(`${m[1]}/`));
		return here.find((k) => k === `${m[1]}/${m[2]}` || (m[2] && tries[k].blocks.includes(m[2]))) ?? here[0] ?? null;
	}
	const sayOf = (p: { uid: string; say?: string }) => (p.say && !h?.blocked.includes(p.uid) ? p.say : '');
	const stops = $derived.by(() => {
		const at: Record<string, typeof others> = {};
		for (const p of others) {
			const k = stopOf(p);
			if (k) (at[k] ??= []).push(p);
		}
		return Object.entries(at).map(([key, who]) => ({ key, who, ...h!.tries[key] })).sort((a, b) => b.who.length - a.who.length || a.title.localeCompare(b.title));
	});
	const speaker = (who: typeof others) => who.find((p) => sayOf(p));
	const offices = $derived((h?.offices ?? []).filter((o) => Date.parse(o.until) > now));
	const myOffice = $derived(offices.find((o) => o.guideId === h?.me.uid));

	/** Sit at a table. With no voice server, still go to the same page: that is most of it. */
	async function sit(room: string, label = h ? tableLabel(h, room) : '') {
		const said = await seat.sit(cid, room, label, h!.me.uid);
		const at = tryOfTable(room);
		if (said !== null) toast(at && !said ? t('here.noVoice') : said || t('room.cantSit'), 'refused');
		if (at) await goto(`/path/${at}${data.hall!.cohorts.length > 1 ? `?cohort=${cid}` : ''}`);
	}
	const tables = $derived.by(() => {
		if (!h) return [];
		const at = (room: string) => presence.here.filter((p) => p.table === room);
		const crews = h.guide ? h.cohort.crews : h.cohort.crews.filter((c) => c.id === h.me.crewId || h.me.seats.includes(c.id));
		const open = [...new Set(presence.here.map((p) => p.table).filter((x): x is string => !!x?.startsWith('open-')))];
		return [
			{ room: 'quiet', hint: t('hall.quietHint') },
			...crews.map((c) => ({ room: `crew-${c.id}`, hint: '' })),
			...offices.map((o) => ({ room: o.id, hint: t('hall.officeUntil', { time: time(o.until) }) })),
			...open.map((room) => ({ room, hint: '' }))
		].map((x) => ({ ...x, who: at(x.room) }));
	});
	const startSomething = () => sit(`open-${Math.random().toString(36).slice(2, 10)}`);

	// ── A guide walking around until an hour ───────────────────────────
	let until = $state('');
	$effect(() => {
		if (!until) until = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(Date.now() + 3_600_000));
	});
	async function walk(on: boolean) {
		const end = new Date();
		const [hh, mm] = until.split(':').map(Number);
		end.setHours(hh, mm, 0, 0);
		if (end.getTime() <= Date.now()) end.setDate(end.getDate() + 1);
		if (await run(on ? { type: 'openOfficeHours', cohortId: cid, until: end.toISOString() } : { type: 'closeOfficeHours', cohortId: cid })) await invalidateAll();
	}

	// ── My line ────────────────────────────────────────────────────────
	// svelte-ignore state_referenced_locally
	let want = $state(beat.line);

	// ── Talk ───────────────────────────────────────────────────────────
	function preview(ch: string) {
		const said = (talk[ch]?.messages ?? []).filter((m) => !h!.blocked.includes(m.authorId));
		const last = said.at(-1);
		const unread = said.filter((m) => m.at > (read[ch] ?? 0) && m.authorId !== h!.me.uid).length;
		return { unread, text: last && !last.hidden ? `${nameOf(h!, last.authorId)}: ${last.body.replace(/\s+/g, ' ').slice(0, 60) || (last.files?.[0]?.name ?? '')}` : '' };
	}
	const href = (ch: string) => `/hall/${ch}${h && data.hall!.cohorts.length > 1 ? `?c=${h.cohort.id}` : ''}`;
	const tone = (uid: string) => Math.max(0, h?.people.findIndex((p) => p.uid === uid) ?? 0);
	const colours = (f: Field) => `--f:var(--f-${f});--on:var(--f-${f}-on);--pale:var(--f-${f}-pale)`;
	const dayAt = (iso: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
</script>

{#snippet faces(uids: string[])}
	<span class="faces" aria-hidden="true">{#each uids.slice(0, 7) as uid (uid)}<Face name={nameOf(h!, uid) || '?'} i={tone(uid)} size={34} />{/each}</span>
{/snippet}

<PlaceTitle title={t('here.title')} />

<div class="here">
	<h1>{t('here.title')}</h1>
	{#if !h}
		<p>{t('hall.empty')}</p>
		{#if page.data.me?.owner}<a class="go ink" href="/desk">{t('desk.title')}</a>{/if}
	{:else}
		<p>{t('here.sub')}{h.cohort.hallHours ? ` ${t('hall.hours', h.cohort.hallHours)}` : ''}</p>
		{#if data.hall!.cohorts.length > 1}<nav class="row" aria-label={t('hall.cohorts')}>{#each data.hall!.cohorts as c (c.id)}<a href="/here?c={c.id}" aria-current={c.id === cid ? 'page' : undefined} dir="auto">{c.name}</a>{/each}</nav>{/if}

		{#if h.guide}
			<section class="guide" aria-labelledby="hands-h">
				<h2 id="hands-h">{t('here.hands')}</h2>
				{#each waiting as x (x.userId)}
					<div class="hand"><Face name={x.name} i={tone(x.userId)} size={42} /><div><b>{x.name}</b><span dir="auto">{[h.tries[tryOfTable(x.room) ?? '']?.title, x.text].filter(Boolean).join(': ')}</span></div><button class="go amber" onclick={() => sitWithHand(x)}>{t('here.sit')}</button></div>
				{:else}<p>{t('path.noHands')}</p>{/each}
				{#if myOffice}<div class="row"><span>{t('here.walking', { time: time(myOffice.until) })}</span><button class="go white" onclick={() => walk(false)}>{t('here.walkEnd')}</button></div>
				{:else}<form class="row" onsubmit={(e) => (e.preventDefault(), void walk(true))}><label>{t('here.walk')} <input type="time" bind:value={until} required /></label><button class="go white">{t('here.walkGo')}</button></form>{/if}
			</section>
		{:else}
			<!-- The guide first, with the hand. With no one walking around, a hand waits for whoever comes to the desk. -->
			<section class="guide" aria-live="polite">
				{#each offices.length ? offices.slice(0, 2) : [null] as o (o?.id)}
					<div class="hand">
						{#if o}<Face name={nameOf(h, o.guideId) || '?'} i={-1} size={46} /><div><b>{t('here.round', { name: nameOf(h, o.guideId) })}</b><span>{t('here.until', { time: time(o.until) })}</span></div>
						{:else}<div><b>{t(myHand ? 'here.handUp' : 'here.hand')}</b></div>{/if}
					</div>
				{/each}
				{#if myHand?.coming}<div class="row"><b>{t('here.coming', { name: myHand.coming.name })}</b><button class="go amber" onclick={sitWithGuide}>{t('here.sit')}</button></div>
				{:else if myHand}<div class="row"><span>{t('here.handUp')}</span><button class="go white" onclick={() => run({ type: 'dropHand', cohortId: cid })}>{t('here.handDown')}</button></div>
				{:else}
					<form class="row" onsubmit={async (e) => (e.preventDefault(), (await run({ type: 'callGuide', cohortId: cid, where: '/here', text: line })) && (line = ''))}><input bind:value={line} maxlength="120" aria-label={t('here.handLine')} placeholder={t('here.handLine')} dir="auto" /><button class="go amber">{t('here.hand')}</button></form>
				{/if}
			</section>
		{/if}

		{#each h.evenings as e (e.id)}
			<section class="stop" style={colours(e.field)}><div><b dir="auto">{e.title}</b><span>{t('here.live')}</span>{@render faces(e.people)}</div><a class="go" href={e.href}>{t(e.mine ? 'here.enter' : 'here.look')}</a></section>
		{/each}
		{#each stops as s (s.key)}
			{const says = $derived(speaker(s.who))}
			<section class="stop" style={colours(s.field)}>
				<div><b dir="auto">{s.title}</b><span dir="auto">{says ? `${nameOf(h, says.uid)}: "${sayOf(says)}"` : t('here.quietMics', { names: list(s.who.map((p) => nameOf(h, p.uid))) })}</span>{@render faces(s.who.map((p) => p.uid))}</div>
				<button class="go" onclick={() => sit(tryTable(s.key))} disabled={seat.room === tryTable(s.key)}>{t('here.sit')}</button>
			</section>
		{/each}
		{#each others.filter((p) => !stopOf(p) && sayOf(p)) as p (p.uid)}
			<section class="stop plain"><div><b>{nameOf(h, p.uid)}</b><span dir="auto">"{sayOf(p)}"</span></div>{@render faces([p.uid])}</section>
		{/each}

		{#if !others.length && !h.evenings.length}
			<!-- Never an empty room: when people are usually in, a line for the partner, the next evening. -->
			<section class="stop plain nobody">
				<div>
					<b>{t('here.nobody')}</b>
					{#if h.usual !== null}<span>{t('here.usually', { hour: `${String(h.usual).padStart(2, '0')}:00` })}</span>{/if}
					{#if h.nextEvening}<a href={h.nextEvening.href.replace('/live?', '?')} dir="auto">{t('here.next', { title: h.nextEvening.title, when: dayAt(h.nextEvening.startsAt) })}</a>{/if}
				</div>
				{#if h.pair}<a class="go ink" href={href(`pair-${h.pair.id}`)}>{t('here.leaveLine', { name: partnerNames })}</a>{/if}
			</section>
		{/if}

		<form class="want" onsubmit={(e) => (e.preventDefault(), beat.say(want))}>
			<label for="want">{t('here.say')}</label>
			<div class="row"><input id="want" bind:value={want} maxlength="120" dir="auto" /><button class="go ink" disabled={want.trim() === beat.line}>{t('here.saySave')}</button></div>
			<small>{t('here.sayHint')}</small>
		</form>

		<div class="talks">
			{#each h.channels.slice(0, h.guide ? 1 : undefined) as ch (ch)}
				{const p = $derived(preview(ch))}
				<a href={href(ch)} class={{ unread: p.unread }}><b dir="auto">{channelLabel(h, ch)}</b><span dir="auto">{p.unread ? t('here.new') : p.text || t('here.calm')}</span></a>
			{/each}
		</div>
		{#if !h.guide && h.me.crewId}{const mine = $derived(h.cohort.crews.find((c) => c.id === h.me.crewId))}{#if mine}<div class="talks"><a href="/build?c={cid}&crew={mine.id}"><b dir="auto">{t('here.board')}</b><span dir="auto">{mine.name}</span></a></div>{/if}{/if}
		{#if h.guide && h.channels.length > 1}
			<details><summary>{t('hall.talk')}</summary><div class="talks">{#each h.channels.slice(1) as ch (ch)}{const p = $derived(preview(ch))}<a href={href(ch)} class={{ unread: p.unread }}><b dir="auto">{channelLabel(h, ch)}</b><span dir="auto">{p.unread ? t('here.new') : p.text || t('here.calm')}</span></a>{/each}</div></details>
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
			<button type="button" class="link" onclick={() => (soundCheck.open = true)}>{t('sound.before')}</button>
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
		{:else if !h.guide}<p>{t('hall.noPartner')}</p>{/if}

		<details>
			<summary>{t('here.more')}</summary>
			<div class="talks">
				{#each tables as x (x.room)}<button onclick={() => sit(x.room)} aria-pressed={seat.room === x.room}><b dir="auto">{tableLabel(h, x.room)}</b><span>{x.who.length ? list(x.who.map((p) => nameOf(h, p.uid) || h.me.name)) : x.hint || t('hall.nobody')}</span></button>{/each}
				<button onclick={() => (soundCheck.open = true)}><b>{t('sound.title')}</b><span>{t('sound.sub')}</span></button>
				<button onclick={startSomething}><b>{t('hall.emptyTable')}</b><span>{t('hall.startSomething')}</span></button>
			</div>
		</details>
	{/if}
</div>

<style>
	:global(body):has(.here) {
		--ground: var(--p-ground);
		background: var(--p-ground);
	}
	.here {
		display: grid;
		gap: 11px;
		max-inline-size: 520px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(28px, env(safe-area-inset-top)) 20px 20px;
		color: var(--p-ink);
		font: 400 16px/1.4 var(--font-ui);
	}
	.here > p,
	h1 {
		margin: 0;
		padding-inline: 4px;
	}
	h1 {
		font: 900 33px/1.05 var(--font-ui);
		letter-spacing: 0;
	}
	h2 {
		margin: 0;
		font: 700 19px/1.2 var(--font-ui);
	}
	section,
	.want {
		border-radius: 24px;
	}
	.guide {
		--ring: #15131f;
		display: grid;
		gap: 12px;
		padding: 16px;
		background: #15131f;
		color: #ffffff;
	}
	.guide p {
		margin: 0;
	}
	.hand {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.hand > :global(.face[style*='#15131f']) {
		background: #ffffff !important;
		color: #15131f !important;
	}
	.hand div {
		display: grid;
		flex: 1;
		min-inline-size: 0;
	}
	.hand b,
	.stop b {
		font-size: 18px;
		line-height: 1.25;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.row > :is(span, label, b) {
		flex: 1;
	}
	.row input {
		flex: 1;
		min-inline-size: 120px;
		border: 2px solid var(--p-ink);
		border-radius: 24px;
		background: #ffffff;
		color: #15131f;
	}
	.row a {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		padding-inline: 16px;
		border-radius: 22px;
		background: var(--p-card);
		color: inherit;
		text-decoration: none;
	}
	.row a[aria-current] {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.stop {
		--ring: var(--pale);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 16px;
		background: var(--pale);
	}
	.stop > div {
		display: grid;
		gap: 3px;
		min-inline-size: 0;
	}
	.stop > div > .faces {
		margin-block-start: 8px;
	}
	.plain {
		--ring: var(--p-card);
		background: var(--p-card);
	}
	.nobody {
		flex-wrap: wrap;
	}
	.nobody a:not(.go) {
		min-block-size: 44px;
		align-content: center;
	}
	.faces {
		display: flex;
	}
	.faces > :global(* + *) {
		margin-inline-start: -7px;
	}
	.go {
		flex: none;
		display: grid;
		place-items: center;
		min-block-size: 48px;
		box-sizing: border-box;
		padding-inline: 22px;
		border: 0;
		border-radius: 24px;
		background: var(--f);
		color: var(--on);
		font: 700 17px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.go:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.amber {
		background: #ffb300;
		color: #15131f;
	}
	.white {
		background: #ffffff;
		color: #15131f;
	}
	.ink {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.want {
		display: grid;
		gap: 6px;
		padding: 6px 4px;
	}
	.want label {
		font-weight: 700;
	}
	.want small {
		font-size: 14.5px;
	}
	.talks {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.talks > * {
		display: grid;
		align-content: center;
		gap: 2px;
		min-inline-size: 0;
		min-block-size: 74px;
		box-sizing: border-box;
		padding: 12px 16px;
		border: 2px solid var(--p-ink);
		border-radius: 24px;
		background: none;
		color: inherit;
		font: 400 15.5px/1.3 var(--font-ui);
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}
	.talks b {
		font-size: 17px;
	}
	.talks span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.talks .unread,
	.talks [aria-pressed='true'] {
		background: #ffebb0;
		color: #15131f;
	}
	details > summary {
		min-block-size: 48px;
		align-content: center;
		font-weight: 700;
		cursor: pointer;
	}
	:is(a, button, input, summary):focus-visible {
		outline: 3px solid #2b50ff;
		outline-offset: 2px;
	}
	.partner {
		margin: 0;
		background: var(--f-stat);
		color: var(--f-stat-on);
		padding: 20px 20px 18px;
		border-radius: var(--r-hero);
	}
	.partner h2 {
		color: inherit;
	}
	.partner h2 {
		font-family: var(--font-ui);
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
</style>
