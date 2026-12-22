<!-- In more than one group: which one this path is, and the others one press away. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';

	let { groups, requestId }: { groups: { id: string; name: string; here: boolean }[]; requestId: string } = $props();
</script>

{#if groups.length > 1}
	<form method="POST" action="/path?/group" aria-label={t('path.groups')}>
		<input type="hidden" name="requestId" value={requestId} />
		{#each groups as g (g.id)}<button name="cohortId" value={g.id} aria-pressed={g.here}><bdi>{g.name}</bdi></button>{/each}
	</form>
{/if}

<style>
	form {
		display: flex;
		gap: 8px;
		max-inline-size: 480px;
		box-sizing: border-box;
		margin-inline: auto;
		padding: 0 24px 12px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	button {
		flex: none;
		min-block-size: 44px;
		max-inline-size: 240px;
		padding-inline: 16px;
		border: 0;
		border-radius: 22px;
		background: var(--p-card);
		color: var(--p-ink);
		font: 500 15px var(--font-ui);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: var(--p-ink);
		color: var(--p-ground);
		font-weight: 700;
	}
	button:focus-visible {
		outline: 3px solid #ffb300;
		outline-offset: -3px;
	}
</style>
