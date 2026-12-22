<!-- A night asks for a work of mine: my yes, what guests hear, and a link to send. -->
<script lang="ts">
	import type { PageProps } from './$types';
	import { locale, t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { act } from '#lib/app/workshop/act.ts';

	let { asks }: { asks: PageProps['data']['asks'] } = $props();
	/** One card for a night, whatever number of my works stand in it. */
	const nights = $derived([...new Set(asks.map((a) => a.nightId))].map((id) => asks.filter((a) => a.nightId === id)));
	const when = (iso: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
	const say = (a: (typeof asks)[number], yes: boolean, q: number | null = a.q) => act({ type: 'answerNight', cohortId: a.cohortId, nightId: a.nightId, key: a.key, yes, q });
	async function invite(a: (typeof asks)[number]) {
		const url = `${location.origin}/night/${a.link}?by=${a.key}`;
		if (navigator.share) return void (await navigator.share({ title: a.night, url }).catch(() => {}));
		await navigator.clipboard.writeText(url);
		toast(t('desk.copied'));
	}
</script>

<section id="night" aria-label={t('night.title')}>
	{#each nights as n (n[0].nightId)}
		{const mine = $derived(n.filter((a) => a.state === 'yes'))}
		<div class="ask">
			<p>{t('night.asks', { night: n[0].night, when: when(n[0].startsAt) })}</p>
			{#each n.filter((a) => a.state !== 'yes') as a (a.key)}
				<b dir="auto">{a.title}</b>
				<div class="row"><button class="go" onclick={() => say(a, true)}>{t('night.yes')}</button>{#if a.state === 'asked'}<button class="link" onclick={() => say(a, false)}>{t('night.no')}</button>{/if}</div>
			{/each}
			{#if n.some((a) => a.state === 'asked')}<p>{t('night.who')}</p>{/if}
			{#if mine.length}
				<div class="row"><button class="go" onclick={() => invite(mine[0])}>{t('night.invite')}</button><a href="/night/{mine[0].link}">{t('desk.nightSee')}</a></div>
				<details>
					<summary>{mine.length === 1 ? t('night.shows1') : t('night.shows', { n: mine.length })}</summary>
					{#each mine as a (a.key)}
						<div class="work"><b dir="auto">{a.title}</b>
							{#if a.voices.length}<label>{t('night.hear')}<select value={String(a.q)} onchange={(e) => say(a, true, e.currentTarget.value === 'null' ? null : Number(e.currentTarget.value))}><option value="null">{t('night.noVoice')}</option>{#each a.voices as v (v.q)}<option value={String(v.q)}>{v.text}</option>{/each}</select></label>{/if}
							<button class="link" onclick={() => say(a, false)}>{t('night.takeOff')}</button></div>
					{/each}
				</details>
			{/if}
		</div>
	{/each}
</section>

<style>
	section {
		display: grid;
		gap: 10px;
		padding: 18px 20px 6px;
	}
	.ask {
		display: grid;
		gap: 8px;
		padding: 16px 18px;
		border-radius: 24px;
		background: #ffb300;
		color: #15131f;
	}
	p {
		margin: 0;
		font-size: 15.5px;
	}
	b {
		font-size: 19px;
		line-height: 1.2;
	}
	label {
		display: grid;
		gap: 4px;
		font-size: 15.5px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 16px;
	}
	summary {
		min-block-size: 44px;
		align-content: center;
		cursor: pointer;
	}
	.work {
		display: grid;
		justify-items: start;
		gap: 4px;
		padding-block: 8px;
	}
	.go {
		min-block-size: 48px;
		padding-inline: 22px;
		border: 0;
		border-radius: 24px;
		background: #15131f;
		color: #ffffff;
		font: 700 16.5px var(--font-ui);
		cursor: pointer;
	}
	.link,
	a {
		display: grid;
		place-items: center;
		min-block-size: 44px;
		border: 0;
		background: none;
		color: inherit;
		font: 500 15.5px var(--font-ui);
		text-decoration: underline;
		cursor: pointer;
	}
</style>
