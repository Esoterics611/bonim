<!-- Choose a first try: one from each field, each a press. The last step of joining. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { fieldName } from '#lib/app/path/words.ts';

	let { data, form }: PageProps = $props();
</script>

<PlaceTitle title={t('first.title')} />

<div class="first">
	<p class="step">{t('join.step', { n: 5, of: 5 })}</p>
	<h1>{t('first.title')}</h1>
	<p>{t('first.sub')}</p>
	{#if form?.error}<p role="alert"><b>{form.error}</b></p>{/if}
	<form method="POST">
		<input type="hidden" name="requestId" value={data.requestId} />
		<input type="hidden" name="cohortId" value={data.cohortId} />
		{#each data.tries as x, i (x.workshop)}
			<button name="workshop" value={x.workshop} class={{ even: i % 2 }} style:--f="var(--f-{x.field})" style:--on="var(--f-{x.field}-on)">
				<i aria-hidden="true"></i>
				<span class="words"><span>{fieldName(x.field)}, {t('today.minutes', { n: x.minutes })}</span><b dir="auto">{x.title}</b><span dir="auto">{t('first.leads', { title: x.leads })}</span></span>
			</button>
		{/each}
	</form>
	<a href="/path">{t('first.skip')}</a>
</div>

<style>
	.first {
		display: grid;
		gap: 12px;
		max-inline-size: 460px;
		min-block-size: 100dvh;
		align-content: start;
		box-sizing: border-box;
		margin-inline: auto;
		padding: max(28px, env(safe-area-inset-top)) 22px 40px;
		color: var(--p-ink);
		font: 400 17px/1.4 var(--font-ui);
	}
	:global(body):has(.first) {
		background: var(--p-ground);
	}
	p {
		margin: 0;
	}
	.step {
		font-size: 15px;
	}
	h1 {
		font: 900 34px/1.05 var(--font-ui);
	}
	form {
		display: grid;
		gap: 12px;
		margin-block-start: 8px;
	}
	button {
		display: flex;
		align-items: center;
		gap: 16px;
		inline-size: 100%;
		padding: 18px 20px;
		border: 0;
		border-radius: 30px;
		background: var(--f);
		color: var(--on);
		font: 500 15.5px/1.35 var(--font-ui);
		text-align: start;
		cursor: pointer;
	}
	/* The circle of a try, on the path, not yet filled. */
	i {
		flex: none;
		inline-size: 44px;
		block-size: 44px;
		box-sizing: border-box;
		border: 6px solid currentcolor;
		border-radius: 50%;
	}
	.even {
		flex-direction: row-reverse;
	}
	.words {
		display: grid;
		flex: 1;
	}
	b {
		font-size: 22px;
		line-height: 1.15;
	}
	a {
		display: grid;
		place-items: center;
		min-block-size: 48px;
	}
	:is(a, button):focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 3px;
	}
</style>
