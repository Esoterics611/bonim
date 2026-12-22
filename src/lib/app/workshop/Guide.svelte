<!-- For the guide, on the door: who sits, who holds which piece, and closing the workshop. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import type { Door } from '#lib/server/workshop.ts';
	import { act } from './act.ts';

	let { door: d, base, q }: { door: Door; base: string; q: string } = $props();
	const at = $derived({ cohortId: d.cohortId, workshopId: d.id! });
	let who = $state('');
	const open = $derived(d.works.filter((w) => w.stage !== 'shipped').length + Math.max(0, d.people.length - d.works.length));
	let sure = $state(false);
</script>

<details class="deep" open>
	<summary><b>{t('ws.guide')}</b></summary>
	<ul>
		{#each d.people as p (p.uid)}
			<li><span>{p.name}</span><button class="small" onclick={() => act({ type: 'seatMember', ...at, userId: p.uid, seated: false })}>{t('ws.unseat')}</button></li>
		{/each}
	</ul>
	{#if d.others.length && d.people.length < d.seats}
		<div class="row">
			<select bind:value={who} aria-label={t('ws.seatWho')}><option value="">{t('ws.seatWho')}</option>{#each d.others as o (o.uid)}<option value={o.uid}>{o.name}</option>{/each}</select>
			<button class="small" disabled={!who} onclick={async () => (await act({ type: 'seatMember', ...at, userId: who, seated: true })) && (who = '')}>{t('ws.seat')}</button>
		</div>
	{/if}
	{#if d.parts.length}
		<div class="row"><b>{t('ws.parts')}</b><button class="small" disabled={!d.people.length || d.parts.every((p) => p.holder)} onclick={() => act({ type: 'dealParts', ...at, key: d.key })}>{t('ws.deal')}</button></div>
		<ul>
			{#each d.parts as p (p.id)}
				<li>
					<span>{p.title}</span>
					{#if p.told}<span>{t('ws.toldBy', { name: p.name })}</span>
					{:else}
						<select value={p.holder ?? ''} aria-label={t('ws.partHolder', { part: p.title })} onchange={(e) => act({ type: 'givePart', ...at, key: d.key, partId: p.id, userId: e.currentTarget.value || null })}>
							<option value="">{t('ws.nobody')}</option>{#each d.people as o (o.uid)}<option value={o.uid}>{o.name}</option>{/each}
						</select>
						{#if p.holder}<button class="small" onclick={() => act({ type: 'tellPart', ...at, partId: p.id })}>{t('ws.told')}</button>{/if}
					{/if}
				</li>
			{/each}
		</ul>
		<a class="read" href="{base}/part{q}">{t('ws.readParts')}</a>
	{/if}
	{#if sure}
		<p>{open ? t('ws.closeOpen', { n: open }) : t('ws.closeSure')}</p>
		<div class="row"><button class="small" onclick={() => act({ type: 'closeWorkshop', ...at })}>{t('ws.closeGo')}</button><button class="link" onclick={() => (sure = false)}>{t('page.cancel')}</button></div>
	{:else}<button class="link" onclick={() => (sure = true)}>{t('ws.close')}</button>{/if}
</details>

<style>
	summary {
		min-block-size: 32px;
		cursor: pointer;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		min-block-size: 50px;
	}
	li > span:first-child {
		flex: 1;
		min-inline-size: 90px;
	}
	select {
		flex: 1;
		min-inline-size: 110px;
		min-block-size: 44px;
		border: 0;
		border-radius: 14px;
		background: #ffffff;
		color: #15131f;
	}
	.read {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
</style>
