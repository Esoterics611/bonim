<!-- An open night: a guest walks along the works, hears each maker, leaves a line. design/path/open.png -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { act } from '#lib/app/workshop/act.ts';
	import { beat } from '#lib/app/hall/presence.svelte.ts';
	import Thumb from '#lib/app/path/Thumb.svelte';
	import Walk from '#lib/app/path/Walk.svelte';
	import type { NightNow } from '#lib/server/night.ts';
	import Sheet from '#lib/ui/Sheet.svelte';

	let { data, form }: PageProps = $props();
	// svelte-ignore state_referenced_locally
	let now = $state<NightNow>(data.now);
	const inside = $derived(data.guide || data.maker);
	let asking = $state(false);
	// svelte-ignore state_referenced_locally
	let key = $state(data.first);
	let ask = $state(true);
	let name = $state('');
	let text = $state('');
	let busy = $state(false);
	let left = $state(false);
	let answers = $state<Record<string, string>>({});
	const works = $derived(data.works.filter((w) => now.keys.includes(w.key)));
	const first = $derived(works.find((w) => w.key === data.first) ?? works[0]);
	const work = $derived(works.find((w) => w.key === key));
	const time = (iso: string, day = false) => new Intl.DateTimeFormat(locale(), { ...(day ? { weekday: 'long', day: 'numeric', month: 'long' } : {}), hour: '2-digit', minute: '2-digit', timeZone: data.timeZone }).format(new Date(iso));

	onMount(() => {
		const settle = inside ? setTimeout(() => beat.at(data.cohortId, `/night/${data.link}`), 400) : 0;
		const events = new EventSource(`/night/${data.link}/events`);
		events.addEventListener('night', (e) => {
			const was = now.state + now.keys;
			now = JSON.parse((e as MessageEvent).data);
			if (was !== now.state + now.keys) void invalidateAll();
		});
		return () => {
			clearTimeout(settle);
			events.close();
		};
	});
	function write(k: string, question: boolean) {
		key = k;
		ask = question;
		left = false;
		asking = true;
	}
	const at = $derived({ cohortId: data.cohortId, nightId: data.nightId });
</script>

<PlaceTitle title={data.title} />

<div class="night">
	<header>
		{#if data.by}<p class="by">{t('night.by', { name: data.by })}</p>{/if}
		<h1 dir="auto">{data.title}</h1>
		<p>{now.state === 'open' ? t('night.walk', { time: time(data.endsAt) }) : now.state === 'planned' ? t('night.starts', { when: time(data.startsAt, true) }) : t('night.over')}</p>
		{#if data.guide}
			<div class="row">
				{#if now.state === 'planned'}<button class="pill" onclick={() => act({ type: 'setNight', ...at, to: 'open' })}>{t('night.open')}</button>
				{:else if now.state === 'open'}<button class="pill" onclick={() => act({ type: 'setNight', ...at, to: 'done' })}>{t('night.close')}</button>{/if}
			</div>
		{/if}
	</header>

	{#if works.length}
		<Walk items={works}>
			{#snippet stop(w)}
				<div class="stop">
					<Thumb thumb={w.thumb} field={w.field} />
					<h2 dir="auto">{w.title}</h2>
					<p>{now.here.includes(w.key) ? t('night.here', { name: w.maker }) : t('night.madeBy', { name: w.maker })}</p>
					{#if w.voice}<audio controls preload="none" src={w.voice} aria-label={t('night.voice', { name: w.maker })}></audio>{/if}
					{#if w.html}<details><summary>{t('night.read')}</summary><div class="text" dir="auto">{@html w.html}</div></details>
					{:else if w.why}<p dir="auto">{w.why}</p>{/if}
					{#if w.url}<a href={w.url} target="_blank" rel="noopener noreferrer">{t('ws.seeLink')}</a>{/if}
					<div class="lines" aria-live="polite">
						{#each now.lines.filter((l) => l.key === w.key) as l (l.id)}
							<div class="line">
								<p dir="auto">"{l.text}"</p><small>{l.name}</small>
								{#if l.answer}<p class="answer" dir="auto"><b>{w.maker}:</b> {l.answer}</p>
								{:else if w.mine}<form class="row" onsubmit={async (e) => (e.preventDefault(), (await act({ type: 'answerLine', ...at, lineId: l.id, text: answers[l.id] ?? '' })) && (answers[l.id] = ''))}><input bind:value={answers[l.id]} maxlength="300" aria-label={t('night.answer')} placeholder={t('night.answer')} dir="auto" /><button class="small" disabled={!answers[l.id]?.trim()}>{t('live.send')}</button></form>{/if}
								{#if data.guide || w.mine}<button class="link" onclick={() => act({ type: 'hideLine', ...at, lineId: l.id })}>{t('night.hide')}</button>{/if}
							</div>
						{/each}
					</div>
					{#if !inside && now.state === 'open'}<button class="small" onclick={() => write(w.key, false)}>{t('night.leave')}</button>{/if}
				</div>
			{/snippet}
		</Walk>
	{:else}
		<p class="wait">{now.state === 'done' ? t('night.thanks') : inside ? t('night.noYes') : t('night.soon')}</p>
	{/if}

	{#if now.state === 'open' && works.length}
		<div class="bar">
			{#if !inside}<button class="ink" onclick={() => write(first.key, true)}>{t('night.askName', { name: first?.maker ?? '' })}</button>{/if}
			<span class="here">{now.count === 1 ? t('night.count1') : t('night.count', { n: Math.max(1, now.count) })}</span>
		</div>
	{/if}
</div>

<Sheet bind:open={asking} title={t(ask ? 'night.askName' : 'night.leave', { name: work?.maker ?? '' })} closeLabel={t('app.close')}>
	{#if left}<p role="status">{t(ask ? 'night.asked' : 'night.left', { name: work?.maker ?? '' })}</p>
	{:else}
		<form
			class="write"
			method="POST"
			action="?/line"
			{@attach fromAction(enhance, () => () => {
				busy = true;
				return async ({ result, update }) => {
					await update({ reset: false });
					busy = false;
					if (result.type === 'success') ((left = true), (text = ''));
				};
			})}
		>
			<input type="hidden" name="requestId" value={data.requestId} />
			<input type="hidden" name="ask" value={ask ? 'yes' : 'no'} />
			<label>{t('night.about')}<select name="key" bind:value={key}>{#each works as w (w.key)}<option value={w.key}>{w.title}, {w.maker}</option>{/each}</select></label>
			<label>{t('night.name')}<input name="name" bind:value={name} maxlength="40" required autocomplete="given-name" dir="auto" /></label>
			<label>{t(ask ? 'night.question' : 'night.line')}<textarea name="text" bind:value={text} rows="3" maxlength="300" required dir="auto"></textarea></label>
			<p>{t('night.everyone')}</p>
			{#if form && 'error' in form}<p role="alert"><b>{form.error}</b></p>{/if}
			<button class="ink" disabled={busy}>{t('live.send')}</button>
		</form>
	{/if}
</Sheet>

<style>
	:global(body):has(.night) {
		--ground: var(--f-code-pale);
		--p-ground: #ffffff;
		background: var(--f-code-pale);
	}
	.night {
		min-block-size: 100dvh;
		box-sizing: border-box;
		padding-block-end: 110px;
		background: var(--f-code-pale);
		color: var(--p-ink);
		font: 400 16px/1.4 var(--font-ui);
	}
	header {
		margin-block-end: 26px;
		padding: max(26px, env(safe-area-inset-top)) max(24px, calc(50% - 195px)) 28px;
		border-radius: 0 0 30px 30px;
		background: #ffb300;
		color: #15131f;
	}
	header p {
		margin: 3px 0 0;
		font-size: 16.5px;
	}
	header .by {
		font-size: 15.5px;
		font-weight: 500;
	}
	h1 {
		font: 900 38px/1.05 var(--font-ui);
		letter-spacing: 0;
	}
	.stop {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 5px;
	}
	.stop p {
		margin: 0;
	}
	h2 {
		font: 700 18px/1.18 var(--font-ui);
		letter-spacing: 0;
	}
	audio {
		inline-size: 100%;
		block-size: 40px;
	}
	summary {
		min-block-size: 40px;
		align-content: center;
		font-weight: 500;
		text-decoration: underline;
		cursor: pointer;
	}
	.text {
		padding: 12px 14px;
		overflow-x: auto;
		border-radius: 18px;
		background: #ffffff;
		color: #15131f;
	}
	.text :global(:is(td, th)) {
		padding: 4px 8px;
		border: 1px solid #d9d6e4;
	}
	.lines {
		display: grid;
		gap: 6px;
	}
	.line {
		padding: 8px 14px;
		border-radius: 18px;
		background: var(--pale);
	}
	.line small {
		font-size: 14.5px;
	}
	.answer {
		margin-block-start: 6px !important;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block-start: 8px;
	}
	.row input {
		flex: 1 1 120px;
		inline-size: 120px;
		min-inline-size: 0;
	}
	.link {
		min-block-size: 40px;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 14.5px;
		text-decoration: underline;
		cursor: pointer;
	}
	.small,
	.pill {
		justify-self: start;
		min-block-size: 44px;
		padding-inline: 18px;
		border: 0;
		border-radius: 22px;
		background: #ffffff;
		color: #15131f;
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
	.wait {
		max-inline-size: 390px;
		margin: 0 auto;
		padding: 0 24px;
		font-size: 20px;
	}
	.bar {
		position: fixed;
		inset: auto 0 0;
		z-index: 5;
		display: flex;
		gap: 10px;
		max-inline-size: 390px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: 40px 24px max(22px, env(safe-area-inset-bottom));
		background: linear-gradient(transparent, var(--f-code-pale) 45%);
		pointer-events: none;
	}
	.bar > * {
		pointer-events: auto;
	}
	.ink,
	.here {
		display: grid;
		place-items: center;
		min-block-size: 54px;
		padding-inline: 20px;
		border: 0;
		border-radius: 27px;
		font: 700 18px var(--font-ui);
	}
	.ink {
		flex: 1;
		background: #15131f;
		color: #ffffff;
		cursor: pointer;
	}
	.here {
		background: #ffffff;
		color: #15131f;
	}
	.write,
	.write label {
		display: grid;
		gap: 8px;
	}
	.write {
		gap: 14px;
	}
	.write p {
		margin: 0;
	}
	:is(a, button, summary):focus-visible {
		outline: 3px solid #2b50ff;
		outline-offset: 2px;
	}
</style>
