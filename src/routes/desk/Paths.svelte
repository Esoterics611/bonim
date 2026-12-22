<!-- Every path in the cohort, and who waits: design/path/desk.png. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { locale, t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import type { Overview } from '#lib/server/desk.ts';

	let { o, name, cid, me, owner, reports, applications, zone }: { o: Overview; name: string; cid: string; me: string; owner: boolean; reports: number; applications: number; zone?: string } = $props();
	const UNIT = 26;
	const WORK = 44;
	const W = 12 * UNIT + 60;
	/** Each row starts on the right and grows to the left; what does not fit is behind. */
	const rows = $derived(
		o.paths.map((p, i) => {
			let x = W - 8;
			// The latest that fit, with room for the mark at the end.
			let room = W - 48;
			const shown = p.past.toReversed().filter((s) => (room -= s.work ? WORK : UNIT) >= 0).reverse();
			const parts = shown.map((s) => {
				const from = x;
				x -= s.work ? WORK : UNIT;
				return { ...s, from, to: x };
			});
			return { ...p, i, parts, x };
		})
	);
	const time = (iso: string) => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(iso));
	let busy = $state(false);
	async function sit(w: { uid: string; name: string; room: string; stop: string | null }) {
		busy = true;
		const r = await send({ type: 'comeTo', cohortId: cid, userId: w.uid }, t('app.offline'));
		if (!r.ok) toast('message' in r ? r.message : t('app.offline'), 'refused');
		else {
			const said = await seat.sit(cid, w.room, w.name, me);
			if (said !== null) toast(said || t('here.noVoice'), 'refused');
			await goto(w.stop ? `/path/${w.stop}?cohort=${cid}` : `/here?c=${cid}`);
		}
		busy = false;
	}
</script>

<div class="top">
	<section class="paths" aria-labelledby="paths-h">
		<header><h1 id="paths-h">{t('desk.allPaths')}</h1><span dir="auto">{name}{o.week > 0 ? `, ${t('desk.week', { n: o.week })}` : ''}</span></header>
		<ul>
			{#each rows as r (r.uid)}
				<li>
					<a href="/desk/path/{r.uid}?c={cid}">
						<Face name={r.name} i={r.i} size={38} /><b>{r.name}</b>
						<svg viewBox="0 0 {W} 44" direction="ltr" role="img" aria-label={[t('desk.pathOf', { n: r.past.length }), ...(r.end ? [t(`desk.end.${r.end}` as Key)] : [])].join(', ')}>
							{#if !r.parts.length}<path d="M{W - 8} 22H{W - 20}" class="line" style:stroke="var(--f-{r.now}-pale)" />{/if}
							{#each r.parts as s, i (i)}<path d="M{s.from} 22H{s.to}" class="line" style:stroke="var(--f-{s.field})" />{/each}
							{#each r.parts as s, i (i)}{#if s.work}<rect x={s.to + 2} y="9" width={WORK - 4} height="26" rx="13" style:fill="var(--f-{s.field})" /><rect x={s.to + 13} y="15.5" width={WORK - 26} height="13" rx="3" class="in" />{/if}{/each}
							<g transform="translate({r.x - 16} 22)">
								{#if r.end === 'hand'}<circle r="15" class="amber" /><path d="M0 -8V2M0 7.4V7.6" class="bang" />
								{:else if r.end === 'explains'}<circle r="15" class="ink" /><path d="M4 -6.5v13L-7 0Z" class="in" />
								{:else if r.end === 'quiet'}<circle r="13" class="open" />
								{:else if r.end === 'away'}{#each [0, 1, 2, 3] as d (d)}<circle cx={8 - d * 11} r="3" class="dot" />{/each}{/if}
							</g>
						</svg>
					</a>
				</li>
			{:else}<li>{t('desk.noPaths')}</li>{/each}
		</ul>
		<p class="key" aria-hidden="true"><i class="k amber"></i>{t('desk.end.hand')}<i class="k ink"></i>{t('desk.end.explains')}<i class="k open"></i>{t('desk.end.quiet')}<i class="k dots"></i>{t('desk.end.away')}</p>
	</section>

	<section class="waits" aria-labelledby="waits-h">
		<h2 id="waits-h">{t('desk.waitsYou')}</h2>
		<ul>
			{#each o.waits as w (w.kind + ('key' in w ? w.key : w.uid))}
				<li>
					<div><b>{t(`desk.w.${w.kind}` as Key, { name: w.name })}</b><span dir="auto">{w.kind === 'hand' ? w.text || time(w.at) : w.kind === 'quiet' ? t('desk.stoppedAt', { title: w.title }) : w.title}</span></div>
					{#if w.kind === 'hand'}<button class="amber" disabled={busy} onclick={() => sit(w as never)}>{t('here.sit')}</button>
					{:else if w.kind === 'quiet'}<a class="amber" href="/hall/guides-{w.uid}?c={cid}">{t('desk.quietWrite')}</a>
					{:else}<a href="/build?c={cid}&crew={w.crewId}&card={w.key}">{t(`desk.go.${w.kind}` as Key)}</a>{/if}
				</li>
			{:else}<li><div><b>{t('desk.nobodyWaits')}</b></div></li>{/each}
			{#if reports}<li><div><b>{t('desk.w.reports', { n: reports })}</b></div><a href="/desk?c={cid}&show=summary#s-reports">{t('desk.go.open')}</a></li>{/if}
			{#if applications}<li><div><b>{t('desk.w.applications', { n: applications })}</b></div><a href="/desk?c={cid}&show=invite#s-applications">{t('desk.go.open')}</a></li>{/if}
			{#each o.tonight as e (e.id)}
				<li><div><b dir="auto">{t('desk.tonight', { time: time(e.startsAt), title: e.title })}</b><span>{t('desk.tonightSeats', { n: e.people, free: e.free })} {t(e.dealt ? 'desk.dealt' : 'desk.notDealt')}</span></div><a href={e.href}>{t('here.enter')}</a></li>
			{/each}
		</ul>
		{#if o.fix}
			<div class="fix">
				<span>{t('desk.fix')}</span>
				<h3 dir="auto">{t('desk.fixAt', { n: o.fix.who, title: o.fix.title })}</h3>
				{#each o.fix.lines as l, i (i)}<p dir="auto">"{l}"</p>{:else}<p>{t('desk.fixNoWords')}</p>{/each}
				<a href={owner && o.fix.edit ? o.fix.edit : o.fix.see}>{t('desk.fixOpen')}</a>
			</div>
		{/if}
	</section>
</div>

<style>
	.top {
		color: var(--p-ink);
		font: 400 16px/1.35 var(--font-ui);
	}
	.paths {
		padding: 24px 18px;
		background: var(--p-ground);
	}
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 16px;
	}
	h1,
	h2 {
		margin: 0;
		font: 900 30px/1.1 var(--font-ui);
		letter-spacing: 0;
	}
	h2 {
		font-size: 26px;
	}
	ul {
		list-style: none;
		margin: 14px 0 0;
		padding: 0;
	}
	.paths a {
		display: grid;
		grid-template-columns: 38px 62px minmax(0, 1fr);
		align-items: center;
		gap: 10px;
		min-block-size: 50px;
		border-radius: 25px;
		color: inherit;
		text-decoration: none;
	}
	.paths a b {
		overflow: hidden;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	svg {
		display: block;
		inline-size: 100%;
		max-inline-size: 560px;
	}
	.line {
		fill: none;
		stroke-width: 12;
		stroke-linecap: round;
	}
	.in {
		fill: #ffffff;
	}
	circle.amber {
		fill: #ffb300;
	}
	circle.ink {
		fill: #15131f;
	}
	circle.open {
		fill: #ffffff;
		stroke: #15131f;
		stroke-width: 4;
	}
	.dot {
		fill: #a9a6b8;
	}
	.bang {
		fill: none;
		stroke: #15131f;
		stroke-width: 4;
		stroke-linecap: round;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 8px;
		margin: 14px 0 0;
		font-size: 14.5px;
	}
	.k {
		inline-size: 20px;
		block-size: 20px;
		box-sizing: border-box;
		margin-inline-start: 10px;
		border-radius: 50%;
	}
	.k.amber {
		background: #ffb300;
	}
	.k.ink {
		background: #15131f;
	}
	.k.open {
		border: 4px solid #15131f;
	}
	.k.dots {
		block-size: 4px;
		border-radius: 0;
		background: repeating-linear-gradient(90deg, #a9a6b8 0 4px, transparent 4px 8px);
	}
	.waits {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 24px 18px;
		background: #ffebb0;
		color: #15131f;
	}
	.waits ul {
		display: grid;
		gap: 10px;
		margin: 0;
	}
	.waits li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 13px 16px;
		border-radius: 22px;
		background: #ffffff;
	}
	.waits li div {
		display: grid;
		min-inline-size: 0;
	}
	.waits li b {
		font-size: 17px;
	}
	.waits li > :is(a, button) {
		flex: none;
		display: grid;
		place-items: center;
		min-block-size: 46px;
		padding-inline: 18px;
		border: 0;
		border-radius: 23px;
		background: #15131f;
		color: #ffffff;
		font: 700 16px var(--font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.waits li > .amber {
		background: #ffb300;
		color: #15131f;
	}
	.fix {
		display: grid;
		gap: 8px;
		margin-block-start: auto;
		padding: 20px;
		border-radius: 28px;
		background: #15131f;
		color: #ffffff;
	}
	.fix h3 {
		margin: 0;
		font: 700 21px/1.25 var(--font-ui);
	}
	.fix p {
		margin: 0;
	}
	.fix a {
		display: grid;
		place-items: center;
		min-block-size: 50px;
		margin-block-start: 6px;
		border-radius: 25px;
		background: #ffffff;
		color: #15131f;
		font-weight: 700;
		text-decoration: none;
	}
	:is(a, button):focus-visible {
		outline: 3px solid #2b50ff;
		outline-offset: 2px;
	}
	@media (min-width: 1000px) {
		.top {
			display: grid;
			grid-template-columns: minmax(0, 2.17fr) minmax(0, 1fr);
		}
		.paths,
		.waits {
			padding: 30px;
		}
		.paths a {
			grid-template-columns: 38px 90px minmax(0, 1fr);
		}
	}
</style>
