<!-- My piece: design/path/piece.png. Only its holder can open it, until it is told. -->
<script lang="ts">
	import '#lib/app/workshop/workshop.css';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import Face from '#lib/app/workshop/Face.svelte';
	import MyPiece from '#lib/app/workshop/MyPiece.svelte';

	let { data }: PageProps = $props();
	const mine = $derived(data.pieces.filter((p) => p.mine));
	const others = $derived(data.pieces.filter((p) => !p.mine));
	const at = (uid: string | null) => data.people.findIndex((p) => p.uid === uid);
	const live = $derived(`/workshop/${data.key}/live${data.q}`);
	async function sit() {
		const said = await seat.sit(data.cohortId, `crew-${data.crewId}`, data.title, data.uid);
		if (said !== null) toast(said || t('room.cantSit'), 'refused');
	}
</script>

<PlaceTitle title={mine[0]?.title ?? data.title} />

<div class="ws" style:--f="var(--f-{data.field})" style:--on="var(--f-{data.field}-on)" style:--soft="var(--f-{data.field}-soft)">
	<div class="in">
		<a class="back" href="/workshop/{data.key}{data.q}">{t('ws.backTo')}</a>
		{#each mine as p (p.id)}<MyPiece piece={p} cohortId={data.cohortId} workshopId={data.workshopId} />{:else}
			<div><p class="kind">{data.title}</p><h1>{t(data.guide ? 'ws.allParts' : 'ws.noPart')}</h1></div>
		{/each}

		{#if others.length}
			<ul class="others" aria-label={t('ws.parts')}>
				{#each others as p (p.id)}
					<li class={{ open: !!p.html }}>
						{#if p.html}
							<details>
								<summary>{#if p.holder}<Face name={p.name} i={at(p.holder)} size={30} />{/if}<span><b>{p.title}</b><br />{p.told ? t('ws.partOpen') : t('ws.partGuide')}</span></summary>
								<div class="body" dir="auto">{@html p.html}</div>
								{#if p.mark?.text}<p dir="auto"><b>{p.name}:</b> {p.mark.text}</p>{/if}
							</details>
						{:else}
							{#if p.holder}<Face name={p.name} i={at(p.holder)} size={30} />{:else}<span class="free"></span>{/if}
							<span><b>{p.title}</b><br />{p.holder ? t('ws.partClosed') : t('ws.partNobody')}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		<div class="foot">
			{#if data.evening}<a class="go" href={live}>{t('ws.tell')}</a>
			{:else}<button class="go" onclick={sit} disabled={seat.room === `crew-${data.crewId}`}>{t('ws.tell')}</button>{/if}
			<p>{data.waiting === 0 ? t('ws.table0') : data.waiting === 1 ? t('ws.table1') : t('ws.tableN', { n: data.waiting })}</p>
		</div>
	</div>
</div>

<style>
	h1 {
		margin-block-start: 2px;
		font-size: 35px;
		line-height: 1.03;
	}
	.others {
		list-style: none;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 9px;
		margin: 0;
		padding: 0;
		font-size: 15.5px;
		line-height: 1.3;
	}
	li {
		display: flex;
		align-items: center;
		gap: 9px;
		padding: 11px 14px;
		border: 2.5px dashed color-mix(in srgb, var(--on) 55%, transparent);
		border-radius: 20px;
	}
	li.open {
		display: block;
		grid-column: 1 / -1;
		border-style: solid;
	}
	summary {
		display: flex;
		align-items: center;
		gap: 9px;
		min-block-size: 44px;
		cursor: pointer;
	}
	.body {
		margin-block: 10px;
	}
	.free {
		inline-size: 30px;
		block-size: 30px;
		box-sizing: border-box;
		border: 2.5px dashed currentcolor;
		border-radius: 50%;
	}
</style>
