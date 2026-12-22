<script lang="ts">
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import { clock } from '#lib/app/lesson/replay.svelte.ts';
	import Paths from './Paths.svelte';
	import Attach from './Attach.svelte';
	import LineUp from './LineUp.svelte';

	let { data, form }: PageProps = $props();
	let copied = $state(false);
	const cid = $derived(data.cohort?.id ?? '');
	// Every form keeps the cohort in the address, so the desk stays on it after the form is sent.
	const act = (name: string) => (cid ? `?c=${cid}&show=${show}&/${name}` : `?/${name}`);
	/** Which of the five buttons is open. */
	const show = $derived(data.show);
	const GROUPS = ['invite', 'courses', 'evenings', 'summary', 'print'] as const;
	const crewName = (id?: string) => data.cohort?.crews.find((c) => c.id === id)?.name ?? '';
	// Times show in the reader's own clock once the page runs; Jerusalem's until then.
	let here = $state(false);
	$effect(() => void (here = true));
	const whenHere = (iso: string) =>
		new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: here ? undefined : 'Asia/Jerusalem' }).format(new Date(iso));
	const send = fromAction(enhance, () => () => async ({ update }) => {
		copied = false;
		await update();
	});

	const nameOf = (uid: string) => data.members.find((m) => m.userId === uid)?.name ?? uid;
	const draft = $derived(data.rounds.find((r) => r.state === 'draft'));
	const pairable = $derived(data.members.filter((m) => m.role === 'member').length);
	const day = (date: string) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

	async function copy(link: string) {
		await navigator.clipboard.writeText(link);
		copied = true;
	}
</script>

<PlaceTitle title={t('desk.title')} />
{#if data.overview && data.cohort}<Paths o={data.overview} name={data.cohort.name} {cid} me={data.uid} owner={data.owner} reports={data.reports.filter((r) => r.state === 'open').length} applications={data.applications.length} zone={here ? undefined : data.cohort.timeZone} />{:else}<PlaceHeader eyebrow={t('desk.eyebrow')} title={t('desk.title')} tone="guide" />{/if}

<div class="panel desk">
	{#if form?.error}<p class="said refused" role="alert">{form.error}</p>{/if}
	{#if form && 'notInvited' in form && form.notInvited?.length}<p class="said" role="status">{t('desk.repoNotInvited', { names: form.notInvited.join(', ') })}</p>{/if}
	{#if form?.link}
		<div class="link" role="status">
			<p>{t('desk.linkReady')}</p>
			<input readonly value={form.link} aria-label={t('desk.link')} onfocus={(e) => e.currentTarget.select()} />
			<div class="row">
				<Button tone="main" onclick={() => copy(form!.link!)}>{t('desk.copy')}</Button>
				{#if copied}<span role="status">{t('desk.copied')}</span>{/if}
			</div>
			<p class="hint">{t('desk.linkOnce')}</p>
		</div>
	{/if}

	{#if data.cohorts.length > 1}
		<nav class="row" aria-label={t('desk.cohorts')}>
			{#each data.cohorts as c (c.id)}
				<Button tone={c.id === cid ? 'main' : 'outline'} href={`/desk?c=${c.id}`}>{c.name}</Button>
			{/each}
		</nav>
	{/if}

	{#if data.cohort}
		<nav class="five" id="more" aria-label={t('desk.sections')}>
			{#each GROUPS.filter((g) => g !== 'courses' || data.owner) as g (g)}<a href="/desk?c={cid}&show={g}#more" data-sveltekit-noscroll={show !== '' || undefined} aria-current={show === g ? 'true' : undefined}>{t(`desk.g.${g}`)}</a>{/each}
		</nav>
	{/if}
	{#if !data.cohort || show === 'courses'}
		{#if data.owner}<div class="block"><div class="acts"><Button tone="main" href="/desk/courses">{t('desk.courses')}</Button><Button href="/desk/system">{t('desk.system')}</Button></div></div>{/if}
	{#if data.owner}
		<details class="block" open={!data.cohort}>
			<summary><h2>{t('desk.newCohort')}</h2></summary>
			{#if data.courses.length}
				<form class="stack" method="POST" action="?/cohort" {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<Input id="cohort-name" name="name" label={t('desk.cohortName')} required maxlength={80} />
					<label class="field"
						><span>{t('desk.course')}</span>
						<select name="course">
							{#each data.courses as c (c.id)}<option value={c.id}>{c.title[locale()]}</option>{/each}
						</select>
					</label>
					<Input id="starts" name="startsOn" type="date" label={t('desk.startsOn')} required />
					<Input id="zone" name="timeZone" label={t('desk.timeZone')} value="Asia/Jerusalem" required />
					<Input id="prefix" name="cardPrefix" label={t('desk.cardPrefix')} hint={t('desk.cardPrefixHint')} value="BON" required />
					<Button type="submit" tone="main">{t('desk.makeCohort')}</Button>
				</form>
			{:else}
				<p class="hint">{t('desk.noCourses')}</p>
			{/if}
		</details>
	{/if}
	{/if}

	{#if data.cohort}
	{#if show === 'invite'}
		<section class="block" id="s-applications" aria-labelledby="applications-title">
			<h2 id="applications-title">{t('desk.applications')}</h2>
			{#if !data.applications.length}<p class="hint">{t('desk.noApplications')}</p>{/if}
			<ul class="list applications">
				{#each data.applications as a (a.id)}
					<li>
						<div><strong>{a.name}</strong> · {a.contact}</div>
						{#if a.course}<div>{t('desk.wantsCourse')} <bdi>{a.course}</bdi></div>{/if}
						{#if a.link}<div><a href={a.link} rel="noopener noreferrer nofollow" target="_blank">{a.link}</a></div>{/if}
						{#if a.words}<p class="words">{a.words}</p>{/if}
						<form class="row" method="POST" action={act('decide')} {@attach send}>
							<input type="hidden" name="requestId" value={data.requestId} />
							<input type="hidden" name="cohortId" value={cid} />
							<input type="hidden" name="applicationId" value={a.id} />
							<Button type="submit" name="accept" value="yes" tone="main">{t('desk.accept')}</Button>
							<Button type="submit" name="accept" value="no" tone="quiet">{t('desk.decline')}</Button>
						</form>
					</li>
				{/each}
			</ul>
		</section>
		<section class="block" id="s-invite" aria-labelledby="invite-title">
			<h2 id="invite-title">{t('desk.invite')}</h2>
			<details class="make" open={!data.invites.length}>
				<summary>{t('desk.makeLink')}</summary>
			<form class="stack" method="POST" action={act('invite')} {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="cohortId" value={cid} />
				<label class="field"
					><span>{t('desk.role')}</span>
					<select name="role">
						<option value="member">{t('role.member')}</option>
						{#if data.owner}<option value="guide">{t('role.guide')}</option>{/if}
					</select>
				</label>
				<Input id="invite-email" name="email" type="email" label={t('desk.inviteEmail')} hint={t('desk.inviteEmailHint')} />
				<label class="check"><input type="checkbox" name="many" value="yes" /> {t('desk.many')}</label>
				<Input id="days" name="days" type="number" label={t('desk.days')} value="7" min="1" max="60" required />
				<Button type="submit" tone="main">{t('desk.makeLink')}</Button>
			</form>
			</details>

			{#if data.invites.length}
				<h3>{t('desk.invites')}</h3>
				<ul class="list invites">
					{#each data.invites as i (i.id)}
						<li data-state={i.state} data-invite={i.id}>
							<div>
								<strong>{t(`role.${i.role}`)}</strong> · {i.email ?? (i.many ? t('desk.forMany') : t('desk.forOne'))}
								· <span class="state">{t(i.state as 'invite.open')}</span>
							</div>
							{#if i.uses.length}<div class="hint">{t('desk.usedBy', { names: i.uses.map((u) => u.name).join(', ') })}</div>{/if}
							{#if i.state === 'invite.open'}
								<form method="POST" action={act('revoke')} {@attach send}>
									<input type="hidden" name="requestId" value={data.requestId} />
									<input type="hidden" name="cohortId" value={cid} />
									<input type="hidden" name="inviteId" value={i.id} />
									<Button type="submit" tone="quiet">{t('desk.revoke')}</Button>
								</form>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</section>
		<section class="block" id="s-people" aria-labelledby="people-title">
			<h2 id="people-title">{t('desk.people', { n: data.members.length })}</h2>
			{#if data.others.length}
				<form class="row add" method="POST" action={act('add')} {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="cohortId" value={cid} />
					<label class="field"
						><span>{t('desk.addOther')}</span>
						<select name="userId" required>
							{#each data.others as o (o.id)}<option value={o.id}>{o.name}</option>{/each}
						</select>
					</label>
					<Button type="submit">{t('desk.addNow')}</Button>
				</form>
			{/if}
			<ul class="list people">
				{#each data.members as m (m.userId)}
					<li data-user={m.userId}>
						<div class="who">
							<strong>{m.name}</strong>
							<span class="chips">
								<span class="chip">{t(`role.${m.role}`)}</span>
								{#if m.crewId}<span class="chip">{crewName(m.crewId)}</span>{/if}
								{#if m.role === 'member'}<span class="chip">{t(`level.${m.level}`)} · {t('points.total', { n: m.points })}</span>{/if}
								{#if m.away}<span class="chip away">{t('chip.away')}</span>{/if}
								{#if m.paid}<span class="chip ok">{t('desk.paid')}</span>{/if}
							</span>
						</div>
						{#if m.raise}
							<form class="row" method="POST" action={act('level')} {@attach send}>
								<input type="hidden" name="requestId" value={data.requestId} />
								<input type="hidden" name="cohortId" value={cid} />
								<input type="hidden" name="userId" value={m.userId} />
								<input type="hidden" name="level" value={m.raise} />
								<Button type="submit" tone="now">{t('desk.raise', { level: t(`level.${m.raise}`) })}</Button>
							</form>
						{/if}
						{#if m.role === 'member'}<Button href="/desk/path/{m.userId}?c={cid}" aria-label={t('path.of', { name: m.name })}>{t('path.openTheirs')}</Button>{/if}
						<details class="edit">
						<summary>{t('desk.change')}</summary>
						<div class="row">
							{#if data.cohort.crews.length}
								<form class="row" method="POST" action={act('assign')} {@attach send}>
									<input type="hidden" name="requestId" value={data.requestId} />
									<input type="hidden" name="cohortId" value={cid} />
									<input type="hidden" name="userId" value={m.userId} />
									<select name="crewId" aria-label={t('desk.crewOf', { name: m.name })}>
										<option value="">{t('desk.noCrew')}</option>
										{#each data.cohort.crews.filter((c) => !c.workshopId) as c (c.id)}<option value={c.id} selected={c.id === m.crewId}>{c.name}</option>{/each}
									</select>
									<Button type="submit" tone="quiet">{t('desk.move')}</Button>
								</form>
							{/if}
							<form method="POST" action={act('paid')} {@attach send}>
								<input type="hidden" name="requestId" value={data.requestId} />
								<input type="hidden" name="cohortId" value={cid} />
								<input type="hidden" name="userId" value={m.userId} />
								<input type="hidden" name="paid" value={m.paid ? 'no' : 'yes'} />
								<Button type="submit" tone={m.paid ? 'outline' : 'quiet'} aria-pressed={m.paid}>
									{m.paid ? t('desk.paid') : t('desk.markPaid')}
								</Button>
							</form>
							{#if (m.role === 'member' || data.owner) && m.userId !== data.me?.uid}
								<details class="remove">
									<summary>{t('desk.remove')}</summary>
									<form method="POST" action={act('remove')} {@attach send}>
										<input type="hidden" name="requestId" value={data.requestId} />
										<input type="hidden" name="cohortId" value={cid} />
										<input type="hidden" name="userId" value={m.userId} />
										<p class="hint">{t('desk.removeHint', { name: m.name })}</p>
										<Button type="submit" tone="now">{t('desk.removeNow', { name: m.name })}</Button>
									</form>
								</details>
							{/if}
						</div>
						</details>
					</li>
				{/each}
			</ul>
		</section>
		<section class="block" id="s-partners" aria-labelledby="partners-title">
			<h2 id="partners-title">{t('desk.partners')}</h2>
			{#each data.rounds as r (r.id)}
				<h3>{t('desk.round', { n: r.n, from: day(r.from), to: day(r.to) })}</h3>
				<p class="hint">{t(r.state === 'draft' ? 'desk.pairsDraft' : 'desk.pairsAnnounced')}</p>
				<ol class="list pairs" data-round={r.n}>
					{#each r.groups as g, i (i)}<li>{g.memberIds.map(nameOf).join(' · ')}</li>{/each}
				</ol>
				{#if r.state === 'draft'}
					<form class="row" method="POST" action={act('swapPartners')} {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={cid} />
						<input type="hidden" name="n" value={r.n} />
						{#each ['a', 'b'] as k (k)}
							<label class="field">
								{t(k === 'a' ? 'desk.swapThis' : 'desk.swapWith')}
								<select name={k} required>
									{#each r.groups.flatMap((g) => g.memberIds) as id (id)}<option value={id}>{nameOf(id)}</option>{/each}
								</select>
							</label>
						{/each}
						<Button type="submit">{t('desk.swap')}</Button>
					</form>
					<form class="row" method="POST" action={act('announcePairs')} {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} />
						<input type="hidden" name="cohortId" value={cid} />
						<input type="hidden" name="n" value={r.n} />
						<Button type="submit" tone="main">{t('desk.announcePairs')}</Button>
					</form>
				{/if}
			{/each}
			{#if pairable < 2}
				<p class="hint">{t('desk.fewForPairs')}</p>
			{:else if data.nextRound}
				<form class="row" method="POST" action={act('pairs')} {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="cohortId" value={cid} />
					<input type="hidden" name="n" value={draft?.n ?? data.nextRound.n} />
					<Button type="submit" tone={draft ? 'quiet' : 'main'}>{draft ? t('desk.pairsAgain') : t('desk.makePairs', { from: day(data.nextRound.from), to: day(data.nextRound.to) })}</Button>
				</form>
			{/if}
		</section>
		<section class="block" id="s-crews" aria-labelledby="crews-title">
			<h2 id="crews-title">{t('desk.crews')}</h2>
			{#if data.cohort.crews.length}
				<ul class="list">
					{#each data.cohort.crews.filter((c) => !c.workshopId) as c (c.id)}
						<li class="crew">
							<div><strong>{c.name}</strong> · {t('desk.crewSize', { n: c.memberIds.length })} · <a href="/build?c={cid}&crew={c.id}">{t('desk.toBoard')}</a></div>
							{#if c.repo}
								<div class="hint">{t('desk.repo')}: <a href="https://github.com/{c.repo}" rel="noopener" target="_blank" dir="ltr">{c.repo}</a></div>
							{:else}
								<form class="row" method="POST" action={act('repo')} {@attach send}>
									<input type="hidden" name="requestId" value={data.requestId} />
									<input type="hidden" name="cohortId" value={cid} />
									<input type="hidden" name="crewId" value={c.id} />
									<Input id="repo-{c.id}" name="repo" label={t('desk.repoName')} placeholder="org/name" maxlength={140} />
									<Button type="submit">{t('desk.repoLink')}</Button>
									{#if data.githubApp}<Button type="submit" tone="main" name="make" value="yes">{t('desk.repoMake')}</Button>{/if}
								</form>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if data.samples}
				<form class="row" method="POST" action={act('replayGithub')} {@attach send}>
					<p class="hint">{t('desk.samplesHint')}</p>
					<Button type="submit">{t('desk.samples')}</Button>
				</form>
			{/if}
			<details class="make" open={!data.cohort.crews.length}>
				<summary>{t('desk.makeCrew')}</summary>
			<form class="row" method="POST" action={act('crew')} {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				<input type="hidden" name="cohortId" value={cid} />
				<Input id="crew-name" name="name" label={t('desk.crewName')} required maxlength={40} />
				<Button type="submit">{t('desk.makeCrew')}</Button>
			</form>
			</details>
		</section>
	{:else if show === 'evenings'}
		<section class="block" id="s-workshops" aria-labelledby="workshops-title">
			<h2 id="workshops-title">{t('desk.workshops')}</h2>
			{#if data.workshops.run.length}
				<ul class="list">
					{#each data.workshops.run as w (w.id)}
						<li class="row"><span><strong>{w.title}</strong><br />{t('desk.workshopSeats', { n: w.people, of: w.seats })}</span><Button href="/workshop/{w.key}?c={cid}">{t('desk.workshopGo')}</Button></li>
					{/each}
				</ul>
			{/if}
			<details class="make" open={!data.workshops.run.length}>
				<summary>{t('desk.workshopOpen')}</summary>
				<form class="stack" method="POST" action={act('workshop')} {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="cohortId" value={cid} />
					<label class="field"><span>{t('desk.workshopWhich')}</span>
						<select name="key" required>{#each data.workshops.can as w (w.key)}<option value={w.key}>{w.title} · {w.course}</option>{/each}</select>
					</label>
					<Input id="ws-seats" name="seats" type="number" label={t('desk.workshopSeatsN')} value="6" min="2" max="12" required />
					<Input id="ws-first" name="first" type="datetime-local" label={t('desk.workshopFirst')} required />
					<Input id="ws-second" name="second" type="datetime-local" label={t('desk.workshopSecond')} required />
					<Input id="ws-minutes" name="minutes" type="number" label={t('live.planMinutes')} value="60" min="15" max="240" required />
					<Button type="submit" tone="main">{t('desk.workshopOpen')}</Button>
				</form>
			</details>
		</section>
		<section class="block" id="s-nights" aria-labelledby="nights-title">
			<h2 id="nights-title">{t('desk.nights')}</h2>
			<ul class="list">
				{#each data.nights.list as n (n.id)}
					<li>
						<div><strong dir="auto">{n.title}</strong> · {whenHere(n.startsAt)} · {t(`desk.night.${n.state}`)}</div>
						<div class="hint">{t('desk.nightYes', { yes: n.yes, of: n.of })}{n.wait.length ? ` ${t('desk.nightWait', { names: n.wait.join(', ') })}` : ''}{n.lines ? ` ${t('desk.nightLines', { n: n.lines })}` : ''}</div>
						{#if n.state !== 'done'}
							<form class="row" method="POST" action={act('setNight')} {@attach send}>
								<input type="hidden" name="requestId" value={data.requestId} /><input type="hidden" name="cohortId" value={cid} /><input type="hidden" name="nightId" value={n.id} />
								<Button href="/night/{n.link}">{t('desk.nightSee')}</Button>
								<Button type="submit" tone="main" name="to" value={n.state === 'planned' ? 'open' : 'done'}>{t(n.state === 'planned' ? 'night.open' : 'night.close')}</Button>
								<Button onclick={() => copy(`${location.origin}/night/${n.link}`)}>{t('desk.copy')}</Button>
							</form>
						{/if}
					</li>
				{/each}
			</ul>
			{#if data.nights.works.length}
				<details class="make" open={!data.nights.list.length}>
					<summary>{t('desk.nightNew')}</summary>
					<form class="stack" method="POST" action={act('night')} {@attach send}>
						<input type="hidden" name="requestId" value={data.requestId} /><input type="hidden" name="cohortId" value={cid} />
						<Input id="night-title" name="title" label={t('desk.nightTitle')} value={t('night.title')} required maxlength={80} />
						<Input id="night-from" name="startsLocal" type="datetime-local" label={t('desk.nightFrom')} required />
						<Input id="night-to" name="endsLocal" type="datetime-local" label={t('desk.nightTo')} required />
						<fieldset><legend>{t('desk.nightWorks')}</legend>{#each data.nights.works as w (w.key)}<label class="check"><input type="checkbox" name="keys" value={w.key} checked /><span dir="auto">{w.title}, {w.name}</span></label>{/each}</fieldset>
						<p class="hint">{t('desk.nightHint')}</p>
						<Button type="submit" tone="main">{t('desk.nightAsk')}</Button>
					</form>
				</details>
			{:else}<p class="hint">{t('desk.nightNone')}</p>{/if}
		</section>
		<section class="block" id="s-live" aria-labelledby="live-title">
			<h2 id="live-title">{t('live.planned')}</h2>
			{#if data.live.length}
				<ul class="list">
					{#each data.live as l (l.id)}
						<li class="row">
							<span>
								<strong>{data.lessons.find((x) => x.courseId === l.courseId && x.lessonId === l.lessonId)?.title ?? l.lessonId}</strong><br />
								<time datetime={l.startsAt}>{whenHere(l.startsAt)}</time> · {t('live.minutes', { n: l.minutes })}
								<small>({t('live.inJerusalem', { time: l.startsLocal.replace('T', ' ') })})</small>
							</span>
							{#if l.state === 'planned'}
								<form method="POST" action={act('cancelLive')} {@attach send}>
									<input type="hidden" name="requestId" value={data.requestId} />
									<input type="hidden" name="cohortId" value={cid} />
									<input type="hidden" name="liveId" value={l.id} />
									<Button type="submit" tone="quiet">{t('live.cancel')}</Button>
								</form>
							{:else}
								<span class="live-now">{t('live.live')}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p>{t('live.none')}</p>
			{/if}
			{#if data.lessons.length}
				<details class="make" open={!data.live.length}>
				<summary>{t('live.plan')}</summary>
				<form class="stack" method="POST" action={act('plan')} {@attach send}>
					<input type="hidden" name="requestId" value={data.requestId} />
					<input type="hidden" name="cohortId" value={cid} />
					<label class="field"
						><span>{t('live.planLesson')}</span>
						<select name="lesson" required>
							{#each data.lessons as l (l.courseId + l.lessonId)}<option value="{l.courseId}/{l.lessonId}">{l.title}</option>{/each}
						</select>
					</label>
					<Input id="live-when" name="startsLocal" type="datetime-local" label={t('live.planWhen')} required />
					<Input id="live-minutes" name="minutes" type="number" label={t('live.planMinutes')} value="90" min="15" max="240" required />
					<Button type="submit" tone="main">{t('live.planSave')}</Button>
				</form>
				</details>
			{/if}
		</section>
		<section class="block" id="s-recordings" aria-labelledby="recordings-title">
			<h2 id="recordings-title">{t('desk.recordings')}</h2>
			{#if data.ended.length}
				<ul class="list">
					{#each data.ended as { recording: r, ...l } (l.id)}
						<li data-recording={l.id}>
							<span>
								<strong>{data.lessons.find((x) => x.courseId === l.courseId && x.lessonId === l.lessonId)?.title ?? l.lessonId}</strong><br />
								<time datetime={l.startedAt}>{whenHere(l.startedAt)}</time>
							</span>
							<details class="edit" open={!l.missed}>
								<summary>{l.missed ? t('desk.missedEdit') : t('desk.missed')}</summary>
								<form class="stack" method="POST" action={act('writeMissed')} {@attach send}>
									<input type="hidden" name="requestId" value={data.requestId} />
									<input type="hidden" name="cohortId" value={cid} />
									<input type="hidden" name="liveId" value={l.id} />
									<label class="field"><span>{t('desk.missedHint')}</span><textarea name="text" rows="2" maxlength="280" dir="auto">{l.missed}</textarea></label>
									<Button type="submit">{t('desk.missedSave')}</Button>
								</form>
							</details>
							{#if l.missed}<p class="words hint" dir="auto">{l.missed}</p>{/if}
							<p class="rec-state" role="status">
								{#if !r}{t('desk.recNone')}
								{:else if r.state === 'recording'}{t('desk.recArriving')}
								{:else if r.state === 'processing'}{t('desk.recMaking')}{#if !data.canMakeRecordings}<span class="hint"> · {t('desk.recNoMaker')}</span>{/if}
								{:else if r.state === 'ready'}{t('desk.recReady', { length: clock(r.seconds) })}
								{:else}{t('desk.recFailed', { error: r.error })}{/if}
							</p>
							{#if r}
								<div class="acts">
									{#if r.state === 'failed' || r.state === 'recording'}
										<form method="POST" action={act('processRecording')} {@attach send}>
											<input type="hidden" name="requestId" value={data.requestId} />
											<input type="hidden" name="cohortId" value={cid} />
											<input type="hidden" name="liveId" value={l.id} />
											<Button type="submit" tone="main">{r.state === 'failed' ? t('desk.recRetry') : t('desk.recFromArrived')}</Button>
										</form>
									{/if}
									<form method="POST" action={act('deleteRecording')} {@attach send} onsubmit={(e) => !confirm(t('desk.recDeleteSure')) && e.preventDefault()}>
										<input type="hidden" name="requestId" value={data.requestId} />
										<input type="hidden" name="cohortId" value={cid} />
										<input type="hidden" name="liveId" value={l.id} />
										<Button type="submit" tone="quiet">{t('desk.recDelete')}</Button>
									</form>
								</div>
							{/if}
							{#if r?.state === 'ready'}
								<details>
									<summary>{t('desk.recCut')}</summary>
									<form class="stack cut" method="POST" action={act('cutRecording')} {@attach send}>
										<input type="hidden" name="requestId" value={data.requestId} />
										<input type="hidden" name="cohortId" value={cid} />
										<input type="hidden" name="liveId" value={l.id} />
										<p class="hint">{t('desk.recCutHint')}</p>
										<div class="times">
											<Input id="cut-from-{l.id}" name="from" label={t('desk.recCutFrom')} inputmode="numeric" dir="ltr" required />
											<Input id="cut-to-{l.id}" name="to" label={t('desk.recCutTo')} inputmode="numeric" dir="ltr" required />
										</div>
										<Button type="submit" tone="main">{t('desk.recCut')}</Button>
									</form>
								</details>
							{/if}
							{#if r?.state === 'ready' && r.source === 'attached'}
								<details>
									<summary>{t('desk.recLineUp')}</summary>
									<form class="stack" method="POST" action={act('alignRecording')} {@attach send}>
										<input type="hidden" name="requestId" value={data.requestId} />
										<input type="hidden" name="cohortId" value={cid} />
										<input type="hidden" name="liveId" value={l.id} />
										<LineUp cohortId={cid} liveId={l.id} start={r.start} />
										<Button type="submit" tone="main">{t('desk.recLineUpSave')}</Button>
									</form>
								</details>
							{/if}
							<details>
								<summary>{t('desk.recAttach')}</summary>
								<div class="stack"><Attach cohortId={cid} liveId={l.id} version={r?.version ?? 0} /></div>
							</details>
						</li>
					{/each}
				</ul>
			{:else}
				<p>{t('desk.recNoSessions')}</p>
			{/if}
		</section>
	{:else if show === 'summary'}
		<div class="block"><div class="acts"><Button tone="main" href="/desk/summary?c={cid}">{t('desk.summary')}</Button><a href="/desk/scores?c={cid}" download>{t('desk.exportScores')}</a></div></div>
		<section class="block" id="s-works" aria-labelledby="works-title">
			<h2 id="works-title">{t('desk.works')}</h2>
			<p class="hint">{t('desk.worksHint')}</p>
			<ul class="list">
				{#each data.works as w (w.link)}
					<li class="spread">
						<span><b>{w.author}</b> · <span dir="auto">{w.title || t('desk.workUntitled')}</span> · {t('learn.chapters', { n: w.chapters })}</span>
						{#if w.on}<a href="/w/{w.link}">{t('desk.workOpen')}</a>{:else}<span class="hint">{t('desk.workDraft')}</span>{/if}
					</li>
				{:else}
					<li class="hint">{t('desk.worksNone')}</li>
				{/each}
			</ul>
		</section>
		<section class="block" id="s-reports" aria-labelledby="reports-title">
			<h2 id="reports-title">{t('desk.reports')}</h2>
			{#if !data.reports.length}<p class="hint">{t('desk.noReports')}</p>{/if}
			<ul class="list">
				{#each data.reports as r (r.id)}
					<li data-report={r.id}>
						<div><strong>{t(`desk.reportKind.${r.kind}`)}</strong> · {whenHere(r.at)} · {t('desk.reportBy', { name: nameOf(r.by) })}{#if r.about} · {t('desk.reportAbout', { name: nameOf(r.about) })}{/if}</div>
						{#if r.kept}<blockquote class="words" dir="auto">{r.kept}</blockquote>{/if}
						{#if r.why}<p class="words" dir="auto">{r.why}</p>{/if}
						{#if r.state === 'answered'}
							<p class="hint">{t('desk.reportAnswered', { name: nameOf(r.answeredBy ?? '') })}: {r.answer}</p>
						{:else}
							<form class="row" method="POST" action={act('answerReport')} {@attach send}>
								<input type="hidden" name="requestId" value={data.requestId} />
								<input type="hidden" name="cohortId" value={cid} />
								<input type="hidden" name="reportId" value={r.id} />
								<Input id="answer-{r.id}" name="answer" label={t('desk.reportAnswer')} required maxlength={2000} />
								<Button type="submit">{t('desk.reportSend')}</Button>
							</form>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{:else if show === 'print'}
		<section class="block" id="s-print" aria-labelledby="print-title">
			<h2 id="print-title">{t('desk.print')}</h2>
			<p class="hint">{t('desk.printHint')}</p>
			{#each data.printable as c (c.id)}
				<h3>{c.title}</h3>
				<p class="row">
					<Button href="/print/{c.id}?c={cid}" tone="main">{t('desk.printBook')}</Button>
					<Button href="/print/{c.id}?c={cid}&copies=all">{t('desk.printCopies')}</Button>
				</p>
				<ul class="list">
					{#each c.lessons as l (l.id)}
						<li class="spread">
							<span>{l.n}. {l.title}</span>
							<span class="print-links">
								<a href="/print/{c.id}?c={cid}&lesson={l.id}">{t('desk.printHandout')}</a>
								<a href="/print/{c.id}?c={cid}&lesson={l.id}&copies=all">{t('desk.printHandoutCopies')}</a>
							</span>
						</li>
					{:else}
						<li class="hint">{t('print.noLessons')}</li>
					{/each}
				</ul>
			{/each}
		</section>
	{/if}
	{/if}
</div>

<style>
	.desk {
		max-width: 76rem;
	}
	.five {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		padding-block: 14px 4px;
		scroll-margin-top: 12px;
	}
	.five a {
		display: grid;
		place-items: center;
		min-block-size: 48px;
		padding-inline: 20px;
		border-radius: 24px;
		background: var(--paper);
		color: var(--p-ink);
		font: 700 16px var(--font-ui);
		text-decoration: none;
	}
	.five a[aria-current] {
		background: var(--p-ink);
		color: var(--p-ground);
	}
	.block {
		scroll-margin-top: 64px;
	}
	.who {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.chip {
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--ground);
		font-size: 14px;
	}
	.chip.away {
		background: var(--guide-weak);
	}
	.chip.ok {
		background: var(--member-weak);
	}
	.print-links {
		display: flex;
		gap: 8px;
		flex: none;
	}
	.print-links a {
		display: inline-flex;
		align-items: center;
		min-block-size: 40px;
		padding-inline: 14px;
		border: 1px solid var(--rule-strong);
		background: var(--paper);
		border-radius: var(--r-pill);
		color: inherit;
		text-decoration: none;
		font-size: 15px;
	}
	.list li.spread {
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
	}
	details.make > summary,
	details.edit > summary {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 16px;
		border: 1px solid var(--rule-strong);
		background: var(--paper);
		border-radius: var(--r-btn);
		font-weight: 600;
		list-style: none;
		cursor: pointer;
	}
	details.edit > summary {
		min-height: 36px;
		padding: 0 12px;
		border-width: 1px;
		font-weight: 400;
		color: var(--muted);
	}
	details.make[open] > summary,
	details.edit[open] > summary {
		margin-block-end: 10px;
	}
	/* Each part of the desk is a card. */
	.block {
		margin-top: 12px;
		padding: 16px 18px 18px;
		background: var(--paper);
		border-radius: var(--r-card);
		box-shadow: var(--sh-1);
	}
	.block :global(h2) {
		font-size: var(--t-xl);
		margin: 0 0 6px;
	}
	summary {
		cursor: pointer;
		min-height: var(--tap);
	}
	summary h2 {
		display: inline;
	}
	h3 {
		font-size: 18px;
		margin: 18px 0 6px;
	}
	.rec-state {
		margin: 0;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.hint {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	.times {
		display: flex;
		gap: 12px;
	}
	.live-now {
		color: var(--live);
		font-weight: 600;
	}
	.list {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.list li {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 10px 0;
		border-block-end: 1px solid var(--rule);
	}
	/* The next section draws its own rule. */
	.list li:last-child {
		border-block-end: 0;
	}
	.field,
	.check {
		display: flex;
		gap: 8px;
		font-weight: 600;
	}
	.field {
		flex-direction: column;
	}
	.check {
		align-items: center;
		min-height: var(--tap);
		font-weight: 400;
	}
	.link {
		background: var(--guide-weak);
		padding: 14px 16px;
		border-radius: var(--r-card);
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.link input {
		width: 100%;
	}
	.words {
		margin: 0;
		white-space: pre-wrap;
	}
	.remove summary {
		display: flex;
		align-items: center;
		padding-inline: 10px;
	}
</style>
