<!-- A group, in a list: its evening, when it starts, who is in, and how many seats are left. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { faceTone } from '#lib/app/workshop/tones.ts';
	import type { GroupCard } from '#lib/server/groups.ts';
	import { toneOf } from './tone.ts';
	import { dayOf, evening, seatsWord } from './when.ts';

	/** `named`: among groups of other courses, so it says which. */
	let { g, named = false, mark = false, href = `/g/${g.id}` }: { g: GroupCard; named?: boolean; mark?: boolean; href?: string } = $props();
	const tone = $derived(toneOf({ ...g, tone: 'full' }));
	const shown = $derived(g.letters.filter(Boolean).slice(0, named ? 3 : 5));
</script>

<a {href} class={['group', tone.class, { named, mark }]} style={tone.style}>
	{#if named}<span>{dayOf(g.startsOn)}, {evening(g)}</span><strong><bdi>{g.title}</bdi></strong>
	{:else}<span class="line"><strong>{evening(g)}</strong><b>{seatsWord(g.left)}</b></span><span>{g.week ? t('group.week', { n: g.week }) : t('group.starts', { date: dayOf(g.startsOn) })}{g.door === 'ask' ? `. ${t('group.asks')}` : ''}</span>{/if}
	<span class="who">
		{#if shown.length}<span class="faces" aria-hidden="true">{#each shown as l, i (i)}<i style:background={named ? 'var(--on)' : faceTone(1 + (i % 5)).bg} style:color={named ? 'var(--f)' : faceTone(1 + (i % 5)).on}>{l}</i>{/each}</span>{/if}
		<span>{named ? seatsWord(g.left) : g.letters.length ? t(g.letters.length === 1 ? 'group.inside1' : 'group.inside', { n: g.letters.length }) : t('group.first')}</span>
	</span>
</a>

<style>
	.group {
		display: grid;
		align-content: start;
		gap: 2px;
		padding: 18px 20px;
		border-radius: 24px;
		background: var(--p-card);
		color: var(--p-ink);
		line-height: 1.3;
		text-decoration: none;
		--ring: var(--p-card);
	}
	.mark {
		background: var(--pale);
		--ring: var(--pale);
	}
	.named {
		box-sizing: border-box;
		block-size: 100%;
		background: var(--f);
		color: var(--on);
		--ring: var(--f);
	}
	.line {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	strong {
		font-size: 20px;
		line-height: 1.18;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 14px;
		min-block-size: 38px;
		margin-block-start: 12px;
		font-size: 15.5px;
	}
	.who > span:last-child {
		white-space: nowrap;
	}
	.named .who {
		align-self: end;
		font-weight: 500;
	}
	.faces {
		display: flex;
	}
	i {
		display: grid;
		place-items: center;
		inline-size: 36px;
		block-size: 36px;
		border-radius: 50%;
		box-shadow: 0 0 0 3px var(--ring);
		font-style: normal;
		font-weight: 700;
	}
	i + i {
		margin-inline-start: -8px;
	}
	.group:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
</style>
