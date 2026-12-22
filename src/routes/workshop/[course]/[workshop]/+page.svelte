<!-- The workshop's door: design/path/workshop.png -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { act } from '#lib/app/workshop/act.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import Thumb from '#lib/app/path/Thumb.svelte';
	import Heard from '#lib/app/workshop/Heard.svelte';
	import Guide from '#lib/app/workshop/Guide.svelte';
	import type { Key } from '#lib/i18n/index.ts';
	import Sheet from '#lib/ui/Sheet.svelte';

	let { data }: PageProps = $props();
	const d = $derived(data.door);
	const base = $derived(`/workshop/${d.key}`);
	let ran = $state(false);
	$effect(() => void (ran = true));
	const zone = $derived(ran ? undefined : d.timeZone);
	const fmt = (o: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat(locale(), { ...o, timeZone: zone }).format(new Date(iso));
	// "ראשון ורביעי, 20:00" when the hour is one; each with its hour when not.
	const coming = $derived(d.evenings.filter((e) => e.state !== 'ended'));
	const when = $derived.by(() => {
		const day = (iso: string) => fmt({ weekday: 'long', day: 'numeric', month: 'numeric' }, iso).replace(/^יום /, '');
		const hour = (iso: string) => fmt({ hour: '2-digit', minute: '2-digit' }, iso);
		const hours = new Set(coming.map((e) => hour(e.startsAt)));
		const list = new Intl.ListFormat(locale());
		return hours.size === 1 ? `${list.format(coming.map((e) => day(e.startsAt)))}, ${[...hours][0]}` : list.format(coming.map((e) => `${day(e.startsAt)} ${hour(e.startsAt)}`));
	});
	const seat = (uid: string | null) => d.people.findIndex((p) => p.uid === uid);
	const mineParts = $derived(d.parts.filter((p) => p.holder === d.uid));
	const others = $derived(d.parts.filter((p) => p.holder && p.holder !== d.uid));
	const whoHolds = $derived(
		[
			// Each person once, with all they hold.
			...[...new Set(others.map((p) => p.holder))].map((u) => t('ws.partAt', { name: others.find((p) => p.holder === u)!.name, part: others.filter((p) => p.holder === u).map((p) => p.title).join(' ו') })),
			...(mineParts.length ? [t('ws.partMine', { part: mineParts.map((p) => p.title).join(' ו') })] : others.length ? [] : [t('ws.partNames', { parts: d.parts.map((p) => p.title).join(', ') })]),
			t('ws.partTogether')
		].join(' ')
	);
	const at = $derived({ cohortId: d.cohortId, workshopId: d.id ?? '' });
	let leaving = $state(false);
	let line = $state('');
	let busy = $state(false);
	const press = async (f: () => Promise<boolean>) => {
		busy = true;
		await f();
		busy = false;
	};
	const stage = (s: string) => t(`ws.stage.${s}` as Key);
</script>

<PlaceTitle title={d.title} />

<div class="ws" style:--f="var(--f-{d.field})" style:--on="var(--f-{d.field}-on)" style:--soft="var(--f-{d.field}-soft)">
	<div class="in">
		<a class="back" href="/path">{t('try.back')}</a>
		<div>
			<p class="kind">{t(`path.kind.${d.kind}` as Key)}, {t('ws.evenings', { n: Math.max(d.evenings.length, d.id ? 0 : d.planned) })}</p>
			<h1 dir="auto">{d.title}</h1>
		</div>

		<section class="white">
			<p class="q">{t('ws.makes')}</p>
			<p class="makes" dir="auto">{d.makes}</p>
			{#if d.earlier.length}
				<ul class="before open">{#each d.earlier as w (w.href)}<li><a href={w.href}><Thumb thumb={w.thumb} field={d.field} /><b dir="auto">{w.title}</b><span>{w.author}</span></a></li>{/each}</ul>
				<p class="q">{t('ws.before')}</p>
			{:else if d.before.length}
				<ul class="before">{#each d.before as w, i (i)}<li dir="auto">{w}</li>{/each}</ul>
				<p class="q">{t('ws.before')}</p>
			{/if}
		</section>

		{#if d.id}
			<ul class="seats" style:--ring="var(--on)" aria-label={t('ws.seats')}>
				{#each d.people as p, i (p.uid)}<li><Face name={p.name} {i} />{p.name}</li>{/each}
				{#each Array.from({ length: Math.max(0, d.seats - d.people.length) }) as _, i (i)}<li><span class="free"></span>{t('ws.free')}</li>{/each}
			</ul>
		{/if}

		{#if d.parts.length}
			<p class="deep">
				<b>{t('ws.partEach')}</b>
				{whoHolds}
			</p>
		{/if}

		{#if coming.length}<p class="when"><b>{when}.</b> {t('ws.between')}</p>{/if}
		{#each d.evenings.filter((e) => e.heard && e.paged) as e (e.id)}<p><a href="{base}/heard/{e.id}{data.q}">{t('ws.hearPage', { day: fmt({ day: 'numeric', month: 'long' }, e.startsAt) })}</a></p>{/each}
			{#each d.evenings.filter((e) => e.heard && !e.paged) as e (e.id)}<Heard cohortId={d.cohortId} liveId={e.id} label={t('ws.hear', { day: fmt({ day: 'numeric', month: 'long' }, e.startsAt) })} />{/each}

		{#if d.state === 'mine' || d.guide || d.state === 'done'}
			{#if d.works.length}
				<section class="white works">
					<p class="q">{t('ws.works')}</p>
					<ul>
						{#each d.works as w (w.key)}
							<li>
								<Face name={w.who} i={seat(w.owner)} size={30} />
								{#if w.open}<a href="{base}/work/{w.key}{data.q}">{w.owner === d.uid ? t('ws.myWork') : w.who}</a>{:else}<span>{w.who}</span>{/if}
								<small>{stage(w.stage)}{w.notes ? ` · ${w.notes === 1 ? t('ws.note1') : t('ws.notes', { n: w.notes })}` : ''}</small>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		{/if}

		{#if d.guide && d.id && d.state !== 'done'}<Guide door={d} {base} q={data.q} />{/if}

		<div class="foot">
			{#if d.state === 'closed'}
				<p><b>{t(d.missing.length === 1 ? 'ws.missing1' : 'ws.missing', { n: d.missing.length })}</b></p>
				{#each d.missing.slice(0, 3) as m (m.href)}<a class={m === d.missing[0] ? 'go' : 'second'} href={m.href}>{m.title}</a>{/each}
			{:else if d.state === 'open' && !d.guide}
				<button class="go" disabled={busy} onclick={() => press(() => act({ type: 'takeSeat', ...at, key: d.key }))}>{t(d.people.length ? 'ws.sit' : 'ws.sitFirst')}</button>
				<p>{t('ws.mayLeave')}</p>
			{:else if d.state === 'full'}<p>{t('ws.full')}</p>
			{:else if d.state === 'waits' && !d.guide}<p>{t('ws.waits')}</p>
			{:else if d.state === 'waits'}<a class="go" href="/desk#s-workshops">{t('ws.openAtDesk')}</a>
			{:else if d.state === 'unwritten'}<p>{t('ws.unwritten')}</p>
			{:else if d.state === 'done'}<p>{t('ws.done')}</p>
			{:else if d.state === 'mine'}
				{#if d.evening}<a class="go" href="{base}/live{data.q}">{t(d.evening === 'live' ? 'path.go.live' : 'ws.toEvening')}</a>{/if}
				{#if mineParts.length}<a class={d.evening ? 'second' : 'go'} href="{base}/part{data.q}">{t('ws.openPart')}</a>{/if}
				{#if d.work}<a class="second" href="{base}/work/{d.work.key}{data.q}">{t('ws.toWork')}</a>
				{:else}<button class={mineParts.length || d.evening ? 'second' : 'go'} disabled={busy} onclick={() => press(() => act({ type: 'startWork', ...at, key: d.key }))}>{t('ws.startWork')}</button>{/if}
				<button class="link" onclick={() => (leaving = true)}>{t('ws.leave')}</button>
			{:else if d.guide && d.evening}<a class="go" href="{base}/live{data.q}">{t(d.evening === 'live' ? 'path.go.live' : 'ws.toEvening')}</a>{/if}
		</div>
	</div>
</div>

<Sheet bind:open={leaving} title={t('ws.leaveTitle')} closeLabel={t('app.close')}>
	<div class="leaving">
		<p>{t('ws.leaveSays')}</p>
		<label>{t('ws.leaveLine')}<textarea bind:value={line} rows="2" maxlength="280" dir="auto"></textarea></label>
		<button disabled={busy} onclick={() => press(async () => { const ok = await act({ type: 'leaveSeat', ...at, ...(line.trim() ? { line } : {}) }); if (ok) leaving = false; return ok; })}>{t('ws.leaveGo')}</button>
	</div>
</Sheet>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 44px;
		line-height: 0.98;
	}
	.q {
		font-size: 15px;
		font-weight: 500;
	}
	.makes {
		margin-block: 3px 4px;
		font-size: 20px;
		font-weight: 700;
		line-height: 1.22;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.before {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
		margin-block: 10px 6px;
	}
	.before.open li {
		padding: 0;
		border: 0;
	}
	.open a {
		display: grid;
		gap: 3px;
		color: inherit;
		text-decoration: none;
	}
	.before li {
		min-block-size: 44px;
		padding: 8px;
		border: 2px solid #15131f;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.seats {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 10px 4px;
	}
	.seats li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 5px;
		font-size: 14.5px;
		font-weight: 500;
	}
	.free {
		inline-size: 50px;
		block-size: 50px;
		box-sizing: border-box;
		border: 3px dashed currentcolor;
		border-radius: 50%;
	}
	.when {
		font-size: 16.5px;
		line-height: 1.45;
	}
	.works li {
		display: flex;
		align-items: center;
		gap: 10px;
		min-block-size: 44px;
	}
	.works a {
		align-content: center;
		min-block-size: 44px;
		font-weight: 700;
	}
	.works small {
		margin-inline-start: auto;
		font-size: 14.5px;
	}
	.foot p {
		text-align: center;
	}
	.leaving,
	.leaving label {
		display: grid;
		gap: 10px;
	}
	.leaving button {
		min-block-size: 54px;
		border: 0;
		border-radius: 27px;
		background: var(--p-ink);
		color: var(--p-on-ink);
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
</style>
