<!--
	The table I sit at, on every page while I sit there: who is here and who speaks, my
	microphone, who leads, and getting up. In a cohort under 18 it says at once when the room
	is about to close, and why.
-->
<script lang="ts">
	import { t } from '#lib/app/i18n.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { report } from './report.svelte.ts';
	import { MIC_SAYS, soundCheck } from '#lib/app/live/sound.svelte.ts';
	import { seat } from './seat.svelte.ts';

	let now = $state(Date.now());
	$effect(() => {
		if (!seat.closesAt) return;
		const tick = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(tick);
	});
	const left = $derived(Math.max(0, Math.round((seat.closesAt - now) / 1000)));
	const others = $derived(seat.people.filter((p) => p.id !== seat.me));
	/** At a stop everyone's hands are on their own page: no one leads. */
	const side = $derived(seat.room.startsWith('try-'));
	const deaf = $derived(others.filter((p) => !p.mic).map((p) => p.name));
	/** What stands between us and hearing each other, the nearest first. */
	const sound = $derived(
		seat.phase !== 'in' || seat.muted ? ''
		: seat.again ? t('room.again')
		: seat.trouble ? t(MIC_SAYS[seat.trouble])
		: !others.length ? t('room.waiting')
		: seat.silent && seat.mic ? t('room.silent')
		: !seat.mayTalk ? ''
		: deaf.length ? t('room.theirMicOff', { names: deaf.join(', ') })
		: !seat.mic ? t('room.myMicOff')
		: t('room.allOn')
	);
	const door = $derived(seat.room.startsWith('crew-') || seat.room.startsWith('pair-') || seat.room.startsWith('ev-'));
</script>

{#if seat.phase !== 'out'}
	<section class="bar" aria-label={t('room.at', { name: seat.label })} data-room={seat.room}>
		<div class="top">
			<strong>{seat.phase === 'joining' ? t('room.joining') : t('room.at', { name: seat.label })}</strong>
			<span class="people" aria-label={t('room.people', { n: seat.people.length })}>
				{#each seat.people as p (p.id)}<span class={['who', { speaking: p.speaking }]}><Avatar name={p.name} size={28} tone="plain" /></span>{/each}
			</span>
		</div>
		{#if seat.notice}
			<p class="notice" role="alert">{t(seat.notice === 'refused.hallClosed' ? 'room.refused.hallClosed' : 'room.refused.aloneWithOne', { n: left })}</p>
		{:else if door && seat.phase === 'in'}
			<p class="door">{t('room.guidesMayCome')}</p>
		{/if}
		{#if seat.muted}<Button tone="main" onclick={() => seat.hear()}>{t('room.hear')}</Button>{/if}
		{#if sound}<p class="sound" role="status">{sound}</p>{/if}
		{#if !side}<p class="lead" role="status" data-lead={seat.lead || 'none'}>
			{#if seat.leading}{t('room.leading')}{:else if seat.lead}{t('room.following', { name: seat.name(seat.lead) })}{:else if others.length}{t('room.noLead')}{/if}
		</p>{/if}
		<div class="acts">
			{#if seat.mayTalk}
				<Button tone={seat.mic ? 'outline' : 'main'} aria-pressed={seat.mic} onclick={() => seat.toggleMic()}>{seat.mic ? t('room.micOff') : t(side ? 'room.speak' : 'room.micOn')}</Button>
			{:else if seat.phase === 'in'}
				<span class="hint">{t('room.noMic')}</span>
			{/if}
			{#if side}<!-- nobody leads -->
			{:else if seat.leading}
				<Button onclick={() => seat.stopLeading()}>{t('room.stopLeading')}</Button>
			{:else if seat.phase === 'in'}
				<Button onclick={() => seat.takeLead()} data-take-lead>{t('room.lead')}</Button>
				{#if seat.lead}
					<Button tone="quiet" aria-pressed={seat.following} onclick={() => seat.setFollowing(!seat.following)}>{seat.following ? t('room.stopFollowing') : t('room.follow')}</Button>
				{/if}
			{/if}
			{#if seat.phase === 'in'}<Button tone="quiet" onclick={() => (soundCheck.open = true)}>{t('sound.cantHear')}</Button>{/if}
			<Button tone="quiet" onclick={() => report(seat.cohortId, 'room', seat.room, t('report.room'))}>{t('talk.report')}</Button>
			<Button tone="quiet" onclick={() => seat.getUp()}>{t('room.leave')}</Button>
		</div>
	</section>
{/if}

<style>
	.bar {
		position: fixed;
		inset-inline: 8px;
		inset-block-end: calc(var(--bar) + max(18px, env(safe-area-inset-bottom)) + 8px);
		z-index: 20;
		background: var(--paper);
		color: var(--ink);
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-card);
		padding: 10px 12px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		box-shadow: 0 6px 24px rgb(0 0 0 / 0.18);
		max-height: 50dvh;
		overflow: auto;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.people {
		display: flex;
		gap: 4px;
	}
	.who {
		border-radius: 50%;
		outline: 3px solid transparent;
	}
	.who.speaking {
		outline-color: var(--member);
	}
	p {
		margin: 0;
		font-size: 14px;
	}
	.notice {
		border-inline-start: 4px solid var(--live);
		padding-inline-start: 8px;
		font-weight: 600;
	}
	.sound {
		font-weight: 600;
	}
	.door,
	.hint {
		color: var(--muted);
		font-size: 14px;
	}
	.lead:empty {
		display: none;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
	}
	@media (min-width: 760px) {
		.bar {
			inset-inline-start: 16px;
			inset-inline-end: 16px;
			inset-block-end: 16px;
			max-width: 40rem;
		}
	}
</style>
