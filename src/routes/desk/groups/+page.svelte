<!-- Opening a group, with its poster as it is filled in: design/onboarding/desk-open-group.png -->
<script lang="ts">
	import type { PageProps } from './$types';
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { t } from '#lib/app/i18n.ts';
	import { GROUP } from '#lib/domain/groups.ts';
	import type { Door } from '#lib/domain/types.ts';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import Poster from '#lib/app/courses/Poster.svelte';
	import { weekday } from '#lib/app/courses/when.ts';

	let { data, form }: PageProps = $props();
	// The form starts from what is stored, once.
	// svelte-ignore state_referenced_locally
	const g = data.group;
	// svelte-ignore state_referenced_locally
	let courseId = $state(g?.courseId ?? data.wanted[0]?.id ?? data.courses[0]?.id ?? '');
	let first = $state(g?.firstEvening ?? '');
	let time = $state(g?.time ?? '20:00');
	let minutes = $state(g?.minutes ?? 90);
	let line = $state(g?.line ?? '');
	let seats = $state(g?.seats ?? 12);
	let door = $state<Door>(g?.door ?? 'open');
	let busy = $state(false);
	/** Those who wait for this course hear of it, unless the group is behind a link. */
	const tells = $derived(door === 'link' ? 0 : (data.wanted.find((w) => w.id === courseId)?.n ?? 0));
	const course = $derived(data.courses.find((c) => c.id === courseId));
	const day = $derived(/^\d{4}-\d{2}-\d{2}$/.test(first) ? new Date(`${first}T00:00:00Z`).getUTCDay() : null);
	const next = $derived(course && day !== null ? { id: '', courseId, title: course.title, question: '', field: course.field, tone: course.tone, day, time, minutes, startsOn: first, week: 0, seats, left: Math.max(0, seats - (g?.taken ?? 0)), state: 'open' as const, door, letters: [] } : undefined);
	const send = fromAction(enhance, () => () => {
		busy = true;
		return async ({ update }) => {
			await update({ reset: false });
			busy = false;
		};
	});
</script>

<PlaceTitle title={t(g ? 'groups.change' : 'groups.title')} />

<div class="open">
	<header><h1>{t(g ? 'groups.change' : 'groups.title')}</h1><a href={g ? `/desk?c=${g.id}&show=invite` : '/desk'}>{t('groups.back')}</a></header>
	{#if !data.courses.length && !g}
		<p>{t('groups.none')} <a href="/desk/courses">{t('desk.courses')}</a></p>
	{:else}
		<div class={['sides', { three: data.wanted.length > 0 }]}>
			{#if data.wanted.length}
				<section class="wanted" aria-labelledby="wanted-h">
					<h2 id="wanted-h">{t('groups.wanted')}</h2><p>{t('groups.wantedSub')}</p>
					{#each data.wanted as w (w.id)}<button type="button" aria-pressed={w.id === courseId} onclick={() => (courseId = w.id)}><span><bdi>{w.title}</bdi>{#if w.hours.length || w.days.length}<small>{t('groups.most', { when: [w.days.map(weekday).join(', '), w.hours.map((h) => t(`wait.${h}`)).join(', ')].filter(Boolean).join('. ') })}</small>{/if}{#if w.asked}<small>{t('groups.askedToo', { n: w.asked })}</small>{/if}</span><b>{w.n}</b></button>{/each}
				</section>
			{/if}
			<form method="POST" {@attach send}>
				<input type="hidden" name="requestId" value={data.requestId} />
				{#if g}<p><b><bdi>{course?.title ?? data.title}</bdi></b></p>
				{:else}<label>{t('groups.course')}<select name="courseId" bind:value={courseId}>{#each data.courses as c (c.id)}<option value={c.id}>{c.title}</option>{/each}</select></label>{/if}
				<div class="row">
					<label>{t('groups.first')}<input type="date" name="firstEvening" required readonly={g?.began} bind:value={first} /></label>
					<label>{t('groups.time')}<input type="time" name="time" required bind:value={time} /></label>
					<label>{t('groups.minutes')}<input type="number" name="minutes" min="15" max="240" step="15" required bind:value={minutes} /></label>
					<label>{t('groups.seats')}<input type="number" name="seats" min={GROUP.minSeats} max={GROUP.maxSeats} required bind:value={seats} /></label>
				</div>
				{#if day !== null && course}<p class="hint" role="status">{t('groups.evenings', { n: course.weeks, day: weekday(day), time })}</p>{/if}
				{#if !g}<label>{t('groups.guide')}<select name="guideId" value={data.uid}>{#each data.users as u (u.id)}<option value={u.id}>{u.name}</option>{/each}</select></label>{/if}
				<label>{t('groups.line')}<input name="line" maxlength={GROUP.line} dir="auto" bind:value={line} /><small>{t('groups.lineHint')}</small></label>
				<fieldset>
					<legend>{t('groups.door')}</legend>
					{#each ['open', 'ask', 'link'] as const as d (d)}<label class="door"><input type="radio" name="door" value={d} bind:group={door} /><span><b>{t(`groups.door.${d}`)}</b>{t(`groups.door.${d}Sub`)}</span></label>{/each}
				</fieldset>
				{#if form && 'error' in form}<p class="bad" role="alert">{form.error}</p>{/if}
				<button class="go" disabled={busy}>{g ? t('groups.save') : tells ? t(tells === 1 ? 'groups.openTell1' : 'groups.openTell', { n: tells }) : t('groups.open')}</button>
			</form>
			{#if course}<section class="look" aria-labelledby="look-h"><h2 id="look-h">{t('groups.look')}</h2><Poster c={course} {next} /></section>{/if}
		</div>
	{/if}
</div>

<style>
	.open {
		max-inline-size: 1240px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: 24px 20px;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-block-end: 22px;
	}
	h1 {
		font: 900 34px/1.1 var(--font-ui);
	}
	header a {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		padding-inline: 20px;
		border-radius: 22px;
		background: var(--p-ground);
		color: inherit;
		font-weight: 500;
		text-decoration: none;
	}
	h2 {
		margin: 0 0 10px;
		font: 700 19px/1.3 var(--font-ui);
	}
	p {
		margin: 0;
	}
	.sides {
		display: grid;
		align-items: start;
		gap: 26px;
	}
	form {
		display: grid;
		gap: 18px;
		padding: 24px 22px;
		border-radius: 28px;
		background: var(--p-ground);
	}
	label,
	legend {
		font-weight: 700;
	}
	form > label,
	.row label {
		display: grid;
		gap: 7px;
	}
	.row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		gap: 14px;
	}
	:is(input:not([type='radio']), select) {
		inline-size: 100%;
		min-inline-size: 0;
		min-block-size: 50px;
		box-sizing: border-box;
		padding: 10px 15px;
		border: 2.5px solid var(--p-ink);
		border-radius: 18px;
		background: var(--p-ground);
		color: inherit;
		font: 400 17px var(--font-ui);
	}
	small,
	.hint {
		color: var(--muted);
		font-size: 15px;
		font-weight: 400;
	}
	fieldset {
		display: grid;
		gap: 9px;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-block-end: 9px;
		padding: 0;
	}
	.door {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 13px 18px;
		border-radius: 20px;
		background: var(--p-card);
		font-weight: 400;
		line-height: 1.35;
		cursor: pointer;
	}
	.door:has(:checked) {
		background: #ffebb0;
		color: #15131f;
	}
	.door b {
		display: block;
	}
	.door input {
		flex: none;
		inline-size: 24px;
		block-size: 24px;
		accent-color: #15131f;
	}
	.go {
		min-block-size: 56px;
		border: 0;
		border-radius: 28px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 18px var(--font-ui);
		cursor: pointer;
	}
	.bad {
		color: var(--live);
	}
	.wanted p {
		margin-block-end: 12px;
	}
	.wanted button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		inline-size: 100%;
		min-block-size: 56px;
		margin-block-end: 9px;
		padding-inline: 20px;
		border: 3px solid transparent;
		border-radius: 22px;
		background: var(--p-ground);
		color: inherit;
		font: 500 17px/1.25 var(--font-ui);
		text-align: start;
		cursor: pointer;
	}
	.wanted button[aria-pressed='true'] {
		border-color: var(--p-ink);
	}
	.wanted small {
		display: block;
		margin-block-start: 2px;
	}
	.wanted button {
		padding-block: 12px;
	}
	.wanted b {
		font-size: 25px;
		font-weight: 900;
	}
	.look {
		max-inline-size: 360px;
	}
	:is(input, select, button, a, .door):focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: 2px;
	}
	@media (min-width: 900px) {
		.sides {
			grid-template-columns: minmax(0, 1fr) 320px;
		}
		.look {
			position: sticky;
			inset-block-start: 20px;
		}
		form {
			padding: 30px;
		}
	}
	@media (min-width: 1150px) {
		.three {
			grid-template-columns: 280px minmax(0, 1fr) 320px;
		}
	}
</style>
