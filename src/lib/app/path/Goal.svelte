<!-- What the crew set out to do together, and how far it is. It opens the board. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	let { crew, href, goal }: { crew: string; href: string; goal: { text: string; shipped: number; of: number } } = $props();
	const part = $derived(goal.of ? Math.min(100, (goal.shipped / goal.of) * 100) : 0);
</script>

<a {href}>
	<span class="words"><b dir="auto">{goal.text}</b><span>{crew}, {t('today.shippedOf', { n: goal.shipped, of: goal.of })}</span></span>
	<span class="bar" aria-hidden="true"><i style:inline-size="{part}%"></i></span>
</a>

<style>
	a {
		display: grid;
		gap: 7px;
		box-sizing: border-box;
		inline-size: calc(100% - 40px);
		max-inline-size: 432px;
		margin: 0 auto 12px;
		padding: 11px 18px 13px;
		border-radius: 22px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 400 14.5px/1.3 var(--font-ui);
		text-decoration: none;
	}
	.words {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	b {
		overflow: hidden;
		font-weight: 700;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.words span {
		flex: none;
	}
	.bar {
		display: block;
		block-size: 8px;
		overflow: hidden;
		border-radius: 4px;
		background: var(--p-ground);
	}
	i {
		display: block;
		block-size: 100%;
		border-radius: 4px;
		background: var(--f-econ);
	}
	a:focus-visible {
		outline: 3px solid var(--p-ink);
		outline-offset: 2px;
	}
</style>
