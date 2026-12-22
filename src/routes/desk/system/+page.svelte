<script lang="ts">
	import type { PageProps } from './$types';
	import { invalidate } from '$app/navigation';
	import { page } from '$app/state';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import type { Key } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';

	let { data }: PageProps = $props();
	let busy = $state(false);
	const k = (s: string) => s as Key;
	// What to do: the line for this code if there is one, else for the state.
	const fix = (part: string, state: string, code?: string) => {
		const byCode = `system.fix.${part}.${code}`;
		const line = t(k(byCode));
		return code && line !== byCode ? line : t(k(`system.fix.${part}.${state}`));
	};
</script>

<PlaceTitle title={t('system.title')} />
<div class="page">
	<PlaceHeader eyebrow={t('system.eyebrow')} title={t('system.title')} />
	<p class="hint">{t('system.hint')} {t('system.release', { release: data.release, stage: data.stage })}</p>
	<ul class="checks surface">
		{#each data.checks as c (c.part)}
			<li class={c.state} data-part={c.part} data-state={c.state}>
				<span class="mark" aria-hidden="true">{c.state === 'ok' ? '✓' : c.state === 'unset' ? '–' : '!'}</span>
				<span class="words">
					<b>{t(k(`system.part.${c.part}`))}</b>
					<span class="state">{t(k(`system.state.${c.state}`))}{#if c.code} · <span dir="ltr">{t('system.code', { code: c.code })}</span>{/if}</span>
					{#if c.state !== 'ok'}<span class="fix">{fix(c.part, c.state, c.code)}</span>{/if}
				</span>
			</li>
		{/each}
	</ul>
	<div class="row">
		<Button
			disabled={busy}
			onclick={async () => {
				busy = true;
				await invalidate('app:system');
				busy = false;
			}}>{t('system.again')}</Button
		>
		<Button tone="quiet" href="/desk">{t('desk.title')}</Button>
	</div>
	<p class="hint">{t('system.health')} <code>{page.url.origin}/api/health</code>. {t('system.healthSays')}</p>
</div>

<style>
	.page {
		max-inline-size: var(--col);
		margin-inline: auto;
		padding-block-end: 24px;
	}
	.hint {
		margin: 0 var(--gutter) 14px;
		color: var(--muted);
		font-size: 14px;
	}
	.checks {
		list-style: none;
		margin: 0 10px 16px;
		padding: 4px 16px;
	}
	li {
		display: flex;
		gap: 12px;
		padding: 14px 0;
	}
	li + li {
		border-block-start: 1px solid var(--rule);
	}
	.mark {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 28px;
		block-size: 28px;
		border-radius: 50%;
		font-weight: 700;
		background: var(--sunk);
		color: var(--muted);
	}
	.ok .mark {
		background: var(--ink);
		color: var(--paper);
	}
	.fails .mark {
		background: var(--live);
		color: var(--on-live);
	}
	.words {
		display: grid;
		gap: 2px;
	}
	.state {
		font-size: 14px;
		color: var(--muted);
	}
	.fails .state {
		color: var(--live);
		font-weight: 600;
	}
	.fix {
		margin-block-start: 4px;
		font-size: 15px;
		line-height: 1.5;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 var(--gutter) 16px;
	}
</style>
