<!-- The thing I make: the board's card in new clothes. Its five states are words. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { act } from '#lib/app/workshop/act.ts';
	import NotesOn from '#lib/app/workshop/NotesOn.svelte';
	import type { Key } from '#lib/i18n/index.ts';

	let { data }: PageProps = $props();
	const c = $derived(data.card);
	const at = $derived({ cohortId: data.cohortId, key: c.key });
	// svelte-ignore state_referenced_locally
	let md = $state(data.card.md);
	// svelte-ignore state_referenced_locally
	let title = $state(data.card.title);
	let link = $state('');
	let busy = $state(false);
	const writing = $derived(data.mine && (c.stage === 'next' || c.stage === 'building' || c.stage === 'show'));
	const STAGES = ['building', 'show', 'explain', 'shipped'] as const;
	const step = $derived(STAGES.indexOf((c.stage === 'next' ? 'building' : c.stage) as (typeof STAGES)[number]));
	const board = $derived(`/build?c=${data.cohortId}&crew=${data.crewId}&card=${c.key}`);
	const press = async (f: () => Promise<unknown>) => {
		busy = true;
		await f();
		busy = false;
	};
	const save = async (handIn = false) => {
		if (title.trim() && title.trim() !== c.title && !(await act({ type: 'editCard', ...at, title: title.trim(), why: data.workshop, ...data.keep }))) return false;
		const ok = await act({ type: 'writePiece', ...at, md, handIn });
		if (ok) toast(t(handIn ? 'ws.handed' : 'ws.markKept'));
		return ok;
	};
</script>

<PlaceTitle title={c.title} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href="/workshop/{data.key}{data.q}">{t('ws.backTo')}</a>
		<div>
			<p class="kind">{data.mine ? t('ws.myWork') : t('ws.workOf', { name: c.who })}</p>
			<h1 dir="auto">{c.title}</h1>
		</div>
		<ol class="steps">{#each STAGES as s, i (s)}<li class={{ done: i < step, now: i === step }} aria-current={i === step ? 'step' : undefined}>{t(`ws.stage.${s}` as Key)}</li>{/each}</ol>
		{#if c.back}<p class="deep"><b>{t('path.do.sentBack')}</b><br />{c.back}</p>{/if}

		{#if writing}
			<form class="white write" onsubmit={(e) => (e.preventDefault(), void press(() => save()))}>
				<p>{data.makes}</p>
				<label>{t('ws.workTitle')}<input bind:value={title} maxlength="120" dir="auto" /></label>
				<label>{t('ws.workText')}<textarea bind:value={md} rows="10" maxlength="60000" dir="auto"></textarea></label>
				{#if data.onWay.length}<details><summary>{t('small.onWay')}</summary>{#each data.onWay as x (x.key)}<p dir="auto">{x.md}</p><button type="button" class="dark" onclick={() => (md = md ? `${md.trimEnd()}\n\n${x.md}` : x.md)}>{t('small.use')}</button>{/each}</details>{/if}
				<div class="row">
					<button class="dark" disabled={busy || (md === c.md && title === c.title)}>{t('try.saySave')}</button>
					{#if !c.handedIn}
						<button type="button" class="dark" disabled={busy || !md.trim()} onclick={() => press(async () => (md === c.md || (await save())) && act({ type: 'showDraft', ...at, on: !c.shown }))}>{t(c.shown ? 'ws.hideDraft' : 'ws.showDraft')}</button>
					{/if}
				</div>
				<details><summary>{t('ws.linkInstead')}</summary>
					<label>{t('ws.linkUrl')}<input bind:value={link} type="url" dir="ltr" placeholder="https://github.com/" /></label>
					<button type="button" class="dark" disabled={busy || !link.trim()} onclick={() => press(async () => (await act({ type: 'linkPullRequest', ...at, url: link })) && (link = ''))}>{t('ws.linkGo')}</button>
				</details>
			</form>
		{:else if c.html}<article class="white text" dir="auto">{@html c.html}</article>{/if}
		{#if c.pr}<p><a href={c.pr} target="_blank" rel="noopener noreferrer">{t('ws.seeLink')}</a></p>{/if}

		<section class="pinned" aria-labelledby="notes-h">
			<h2 id="notes-h">{t('ws.onWork')}</h2>
			<NotesOn notes={data.notes} to={c.who} add={data.mine ? undefined : (kind, text) => act({ type: 'addNote', ...at, kind, text })} />
		</section>

		<div class="foot">
			{#if writing && !c.handedIn}<button class="go" disabled={busy || !md.trim()} onclick={() => press(() => save(true))}>{t('ws.handIn')}</button><p>{t('ws.handInSays')}</p>
			{:else if c.stage === 'explain' && data.mine}<a class="go" href={board}>{t('ws.stage.explain')}</a>
			{:else if c.stage === 'show' && !data.mine}<a class="go" href={board}>{t('ws.readAndApprove')}</a>
			{:else if data.guide}<a class="second" href={board}>{t('ws.fullCard')}</a>{/if}
		</div>
	</div>
</div>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 33px;
		line-height: 1.05;
	}
	h2 {
		font-size: 21px;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 14.5px;
		font-weight: 500;
	}
	.steps li {
		padding: 6px 12px;
		border: 2px solid currentcolor;
		border-radius: 18px;
	}
	.steps .done {
		background: var(--soft);
	}
	.steps .now {
		border-color: #ffffff;
		background: #ffffff;
		color: #15131f;
		font-weight: 700;
	}
	.write,
	.write label,
	.pinned {
		display: grid;
		gap: 12px;
	}
	.write label {
		gap: 4px;
		font-size: 15px;
		font-weight: 500;
	}
	.write :is(input, textarea) {
		inline-size: 100%;
		border: 2px solid #15131f;
		border-radius: 16px;
		background: #ffffff;
		color: #15131f;
	}
	.write textarea {
		padding: 12px 14px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.dark {
		min-block-size: 46px;
		padding-inline: 20px;
		border: 0;
		border-radius: 23px;
		background: #15131f;
		color: #ffffff;
		font: 700 16px var(--font-ui);
		cursor: pointer;
	}
	.dark:disabled {
		opacity: 0.4;
		cursor: default;
	}
	summary {
		min-block-size: 44px;
		align-content: center;
		cursor: pointer;
	}
	.foot p {
		text-align: center;
	}
</style>
