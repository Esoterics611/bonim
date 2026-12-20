<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { LOCALES } from '#lib/i18n/index.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data, form }: PageProps = $props();
	let saving = $state(false);
	let githubBusy = $state(false);
	let githubProblem = $state<string | null>(null);

	async function connect() {
		if (!data.config) return;
		githubBusy = true;
		const { connectGitHub } = await import('#lib/app/auth.ts');
		const problem = await connectGitHub(data.config, locale());
		githubBusy = false;
		if (problem && problem !== 'cancelled') githubProblem = t(`signIn.problem.${problem}`);
		else if (!problem) location.reload();
	}
</script>

<PlaceTitle title={t('nav.me')} />

{#if data.me}
	<PlaceHeader eyebrow={t('me.eyebrow')} title={data.me.name}>
		{#snippet end()}<Avatar name={data.me!.name} size={52} />{/snippet}
	</PlaceHeader>
	<State kind="empty" text={t('me.empty')} />

	<section class="language" aria-labelledby="language-title">
		<h2 id="language-title">{t('me.language')}</h2>
		<p class="hint">{t('me.languageHint')}</p>
		<form
			method="POST"
			action="?/language"
			{@attach fromAction(enhance, () => () => {
				saving = true;
				return async ({ update }) => {
					await update();
					saving = false;
				};
			})}
		>
			<input type="hidden" name="requestId" value={data.requestId} />
			<div class="choices" role="group" aria-label={t('me.languageChange')}>
				{#each LOCALES as l (l)}
					<Button
						type="submit"
						name="locale"
						value={l}
						lang={l}
						aria-pressed={locale() === l}
						disabled={saving}
					>
						{t(`lang.${l}`)}
					</Button>
				{/each}
			</div>
			{#if form?.saved}<p class="said" role="status">{t('me.languageSaved')}</p>{/if}
			{#if form?.error}<p class="said refused" role="alert">{form.error}</p>{/if}
		</form>
	</section>

	<section class="panel github" aria-labelledby="github-title">
		<h2 id="github-title">GitHub</h2>
		{#if data.githubLogin}
			<p>{t('me.githubIs', { login: data.githubLogin })}</p>
		{:else}
			<p class="hint">{t('me.githubHint')}</p>
			<Button onclick={connect} disabled={githubBusy}>{t('me.githubConnect')}</Button>
			{#if githubProblem}<p class="said refused" role="alert">{githubProblem}</p>{/if}
		{/if}
	</section>

	<section class="panel account">
		{#if data.guides}<p><Button tone="outline" href="/desk">{t('desk.title')}</Button></p>{/if}
		<form method="POST" action="/sign-out">
			<Button type="submit" tone="quiet">{t('me.signOut')}</Button>
		</form>
	</section>
{:else}
	<PlaceHeader eyebrow={t('me.eyebrow')} title={t('me.visitor')} />
	<State kind="empty" text={t('me.visitorHint')} />
	<section class="panel row">
		<Button tone="main" href="/sign-in?next=/me">{t('signIn.title')}</Button>
		<Button href="/apply">{t('apply.title')}</Button>
	</section>
{/if}

<style>
	.language {
		padding: 8px 20px 20px;
		max-width: 36rem;
	}
	h2 {
		font-size: 23px;
		line-height: 1.18;
	}
	.hint {
		margin: 6px 0 12px;
		color: var(--muted);
	}
	.choices {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	.said {
		margin: 12px 0 0;
	}
	.refused {
		border-inline-start: 4px solid var(--live);
		padding-inline-start: 8px;
	}
	@media (min-width: 760px) {
		.language {
			padding-inline: 30px;
		}
	}
</style>
