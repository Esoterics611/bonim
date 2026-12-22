<!-- The group someone chose, kept at the top until they sit: design/onboarding/4a-sign-in.png -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { GroupCard } from '#lib/server/groups.ts';
	import { toneOf } from './tone.ts';
	import { dayOf, evening } from './when.ts';

	let { g }: { g: GroupCard } = $props();
</script>

<div class="chosen" style={toneOf(g).style}>
	<i aria-hidden="true">{t('group.youAre')}</i>
	<div><b><bdi>{g.title}</bdi></b><span>{evening(g)}, {t(g.week ? 'group.began' : 'group.from', { date: dayOf(g.startsOn) })}</span></div>
</div>

<style>
	.chosen {
		display: flex;
		align-items: center;
		gap: 18px;
		padding: 14px 20px;
		border-radius: 22px;
		background: var(--pale);
		color: var(--p-ink);
		line-height: 1.28;
	}
	i {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 44px;
		block-size: 44px;
		border-radius: 50%;
		background: #ffb300;
		box-shadow: 0 0 0 5px color-mix(in srgb, #ffb300 30%, var(--p-ground));
		color: #15131f;
		font-size: 14px;
		font-style: normal;
		font-weight: 700;
	}
	b {
		display: block;
	}
	span {
		font-size: 15.5px;
	}
</style>
