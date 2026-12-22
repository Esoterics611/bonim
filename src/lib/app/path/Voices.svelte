<!-- What others said at this stop, after my own sentence. -->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import type { HeardVoice } from '#lib/server/voices.ts';
	let { voices, from }: { voices: HeardVoice[]; from: string } = $props();
	let thanked = $state<string[]>([]);
	async function thank(v: HeardVoice) {
		const sent = await send({ type: 'thankVoice', cohortId: v.cohortId, id: v.id, from }, t('app.offline'));
		if (sent.ok) thanked.push(v.cohortId + v.id);
		else if ('message' in sent) toast(sent.message, 'refused');
	}
</script>

<section aria-labelledby="voices-h">
	<h2 id="voices-h">{t('try.voices')}</h2>
	<ul>
		{#each voices as v (v.cohortId + v.id)}
			<li>
				<b>{v.name}</b> <span dir="auto">{v.question}</span>
				<audio controls preload="none" src={v.src} aria-label={t('try.voiceOf', { name: v.name })}></audio>
				{#if v.thanked || thanked.includes(v.cohortId + v.id)}<span role="status">{t('try.thanked')}</span>{:else}<button onclick={() => thank(v)}>{t('try.thank')}</button>{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	h2 {
		font: 900 21px var(--font-ui);
	}
	ul {
		list-style: none;
		display: grid;
		gap: 10px;
		margin: 8px 0 14px;
		padding: 0;
	}
	li {
		padding: 14px 16px;
		border-radius: 22px;
		background: var(--p-ground);
		font-size: 16px;
		line-height: 1.4;
	}
	audio {
		display: block;
		inline-size: 100%;
		margin-block: 8px;
	}
	button {
		min-block-size: 44px;
		padding-inline: 18px;
		border: 0;
		border-radius: 22px;
		background: var(--p-ink);
		color: var(--p-ground);
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
</style>
