<!-- The sound check: speak and see it, press and hear it, and whether the line carries sound. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/app/i18n.ts';
	import { seat } from '#lib/app/hall/seat.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { loudness, MIC_SAYS, micTrouble, playNotes, soundCheck, tryLine, type LineState, type MicTrouble } from './sound.svelte.ts';

	let mic = $state<'asking' | 'on' | MicTrouble>('asking');
	let level = $state(0);
	let heard = $state(false);
	let mics = $state<MediaDeviceInfo[]>([]);
	let chosen = $state('');
	let ears = $state<'' | 'played' | 'yes' | 'no'>('');
	let line = $state<LineState>('trying');
	let gone = false;
	let end = () => {};

	const phone = /iPhone|iPad/.test(globalThis.navigator?.userAgent ?? '') ? 'live.deniedIphone' : /Android/.test(globalThis.navigator?.userAgent ?? '') ? 'live.deniedAndroid' : 'live.deniedComputer';

	async function listen() {
		end();
		mic = 'asking';
		heard = false;
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: chosen ? { deviceId: { exact: chosen } } : true });
			const quiet = loudness(stream, (l) => {
				level = l;
				if (l > 0.12) heard = true;
			});
			end = () => (quiet(), stream.getTracks().forEach((x) => x.stop()));
			if (gone) return end();
			mic = 'on';
			mics = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId);
			chosen ||= stream.getAudioTracks()[0]?.getSettings().deviceId ?? '';
		} catch (e) {
			mic = micTrouble(e);
		}
	}
	async function connect() {
		line = 'trying';
		line = await tryLine().catch(() => 'sound' as const);
	}
	onMount(() => {
		void listen();
		void connect();
		return () => {
			gone = true;
			end();
			// A phone gives the microphone to one at a time: the table takes it back.
			void seat.freshMic();
		};
	});
	const micOk = $derived(mic === 'on' && heard);
	const all = $derived(micOk && ears === 'yes' && line === 'ok');
	/** One line to send to whoever helps: what was tried and what came back. No names, no device ids. */
	const code = $derived(`mic:${mic}${mic === 'on' ? (heard ? '+heard' : '+silent') : ''} ears:${ears || 'untried'} line:${line}`);
</script>

{#snippet mark(state: 'ok' | 'bad' | 'wait')}<i class={['dot', state]} aria-hidden="true">{#if state === 'ok'}<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4.2L18 7.8" /></svg>{:else if state === 'bad'}<svg viewBox="0 0 24 24"><path d="M12 6v7M12 17.4v.2" /></svg>{/if}</i>{/snippet}

<Sheet bind:open={soundCheck.open} title={t('sound.title')} closeLabel={t('app.close')}>
	<ol>
		<li>
			{@render mark(micOk ? 'ok' : mic === 'asking' || mic === 'on' ? 'wait' : 'bad')}
			<div>
				<h3>{t('sound.mic')}</h3>
				{#if mic === 'asking'}<p>{t('sound.asking')}</p>
				{:else if mic === 'on'}
					<p role="status">{t(heard ? 'sound.micOk' : 'sound.speak')}</p>
					<div class="meter" aria-hidden="true"><span style:inline-size="{Math.round(level * 100)}%"></span></div>
					{#if mics.length > 1}<label>{t('live.micFrom')}<select bind:value={chosen} onchange={listen}>{#each mics as d (d.deviceId)}<option value={d.deviceId}>{d.label || d.deviceId.slice(0, 8)}</option>{/each}</select></label>{/if}
				{:else}
					<p role="alert">{t(MIC_SAYS[mic])}</p>
					{#if mic === 'denied'}<p>{t(phone)}</p>{/if}
					<button class="light" onclick={listen}>{t('sound.again')}</button>
				{/if}
			</div>
		</li>
		<li>
			{@render mark(ears === 'yes' ? 'ok' : ears === 'no' ? 'bad' : 'wait')}
			<div>
				<h3>{t('sound.ears')}</h3>
				{#if ears === 'yes'}<p>{t('sound.earsOk')}</p>{:else if ears === 'no'}<p role="alert">{t('sound.earsBad')}</p>{/if}
				<div class="acts">
					<button class={ears ? 'light' : 'dark'} onclick={() => (playNotes(), (ears = 'played'))}>{t(ears ? 'sound.playAgain' : 'sound.play')}</button>
					{#if ears === 'played'}<button class="dark" onclick={() => (ears = 'yes')}>{t('sound.didHear')}</button><button class="light" onclick={() => (ears = 'no')}>{t('sound.didNot')}</button>{/if}
				</div>
			</div>
		</li>
		<li>
			{@render mark(line === 'ok' ? 'ok' : line === 'trying' ? 'wait' : 'bad')}
			<div>
				<h3>{t('sound.line')}</h3>
				<p role="status">{t(`sound.line.${line}`)}</p>
				{#if line !== 'ok' && line !== 'trying'}<button class="light" onclick={connect}>{t('sound.again')}</button>{/if}
			</div>
		</li>
	</ol>
	{#if all}<p class="all" role="status">{t('sound.all')}</p>{/if}
	<p class="code">{t('sound.code')} <span dir="ltr">{code}</span></p>
</Sheet>

<style>
	ol {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		gap: 14px;
		padding: 16px 18px;
		border-radius: 26px;
		background: var(--p-card);
		color: var(--p-ink);
	}
	li > div {
		flex: 1;
		min-inline-size: 0;
		display: grid;
		gap: 8px;
		justify-items: start;
	}
	h3 {
		margin: 0;
		font: 700 18px/1.3 var(--font-ui);
	}
	p {
		margin: 0;
		font-size: 15.5px;
		line-height: 1.42;
	}
	.dot {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 28px;
		block-size: 28px;
		box-sizing: border-box;
		border: 4px solid var(--rule-strong);
		border-radius: 50%;
	}
	.dot.ok {
		border-color: var(--f-econ);
		background: var(--f-econ);
		color: #ffffff;
	}
	.dot.bad {
		border-color: var(--f-phys);
		background: var(--f-phys);
		color: #15131f;
	}
	svg {
		inline-size: 20px;
		fill: none;
		stroke: currentcolor;
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.meter {
		inline-size: 100%;
		block-size: 14px;
		overflow: hidden;
		border-radius: 7px;
		background: var(--sunk);
	}
	.meter span {
		display: block;
		block-size: 100%;
		border-radius: 7px;
		background: var(--f-econ);
		transition: inline-size 80ms linear;
	}
	label {
		display: grid;
		gap: 4px;
		inline-size: 100%;
		font-size: 14.5px;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	button {
		min-block-size: 44px;
		padding-inline: 18px;
		border: 0;
		border-radius: 22px;
		font: 700 15.5px var(--font-ui);
		cursor: pointer;
	}
	.dark {
		background: var(--p-ink);
		color: var(--p-on-ink);
	}
	.light {
		background: var(--p-ground);
		color: var(--p-ink);
	}
	.all {
		margin-block-start: 14px;
		font-weight: 700;
	}
	.code {
		margin-block-start: 14px;
		color: var(--muted);
		font-size: 13.5px;
	}
</style>
