<!-- A course, as a poster: its drawing and the question it answers. design/onboarding/1-shelf.png -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { PosterData } from '#lib/server/shelf.ts';
	import Drawing from './Drawing.svelte';
	import type { GroupCard } from '#lib/server/groups.ts';
	import { toneOf } from './tone.ts';
	import { dayOf, seatsWord } from './when.ts';

	/** `next`: its nearest group with a free seat. With none, how many wait for one; `mine`: I am one of them. */
	/** `small`: in a row of others, inside. Without `href` it only shows how it will look. */
	let { c, href, small = false, next, waiting = 0, mine = false }: { c: PosterData; href?: string; small?: boolean; next?: GroupCard; waiting?: number; mine?: boolean } = $props();
	const tone = $derived(toneOf(c));
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class={['poster', tone.class, { small }]} style={tone.style}>
	<Drawing drawing={c.drawing} />
	<strong>{c.question}</strong>
	{#if c.question !== c.title}<span class="title"><bdi>{c.title}</bdi></span>{/if}
	{#if small && next}<span class="facts"><i class="door">{next.week ? t('group.week', { n: next.week }) : dayOf(next.startsOn)}, {seatsWord(next.left)}</i></span>{/if}
	{#if small && !next && mine}<span class="facts"><i>{t('wait.mine')}</i></span>{/if}
	{#if !small}<span class="facts">{#if next}<i class="door">{next.week ? t('group.week', { n: next.week }) : t('group.starts', { date: dayOf(next.startsOn) })}, {seatsWord(next.left)}</i>{:else if waiting > 2}<i class="door">{t('wait.countShort', { n: waiting })}</i>{/if}<i>{t('see.weeks', { n: c.weeks })}</i>{#if c.english}<i>{t('see.english')}</i>{/if}</span>{/if}
</svelte:element>

<style>
	.poster {
		display: flex;
		flex-direction: column;
		padding: 8px 22px 22px;
		border-radius: 28px;
		background: var(--bg);
		color: var(--fg);
		font-family: var(--font-ui);
		text-decoration: none;
	}
	.poster :global(svg) {
		margin-inline: -8px;
		inline-size: calc(100% + 16px);
	}
	strong {
		font-size: 27px;
		font-weight: 900;
		line-height: 1.06;
		text-wrap: balance;
	}
	.title {
		margin-block-start: 9px;
		font-size: 16px;
		font-weight: 500;
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-block-start: auto;
		padding-block-start: 14px;
	}
	.facts i {
		display: grid;
		place-items: center;
		min-block-size: 32px;
		padding-inline: 13px;
		border-radius: 16px;
		background: var(--quiet);
		font-size: 15px;
		font-style: normal;
		font-weight: 500;
	}
	.facts .door {
		background: var(--fg);
		color: var(--bg);
		font-weight: 700;
	}
	.small {
		padding: 6px 16px 18px;
		border-radius: 24px;
	}
	.small strong {
		font-size: 18px;
		line-height: 1.15;
	}
	.small .facts i {
		padding-inline: 10px;
		font-size: 13.5px;
		white-space: nowrap;
	}
	.small .title {
		margin-block-start: 6px;
		font-size: 14.5px;
	}
	a.poster:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		a.poster :global(svg) {
			transition: translate 220ms var(--ease);
		}
		a.poster:hover :global(svg) {
			translate: 0 -4px;
		}
	}
</style>
