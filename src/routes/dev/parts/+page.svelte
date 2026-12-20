<!-- Every part in every state, on one page. Laptop stage only. -->
<script lang="ts">
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import State from '#lib/ui/State.svelte';

	let sheetOpen = $state(false);
	let name = $state('');
</script>

<PlaceTitle title={t('parts.title')} />
<PlaceHeader eyebrow={t('parts.eyebrow')} title={t('parts.title')} />

<div class="parts">
	<section aria-labelledby="p-buttons">
		<h2 id="p-buttons">{t('parts.buttons')}</h2>
		<div class="row">
			<Button tone="main">{t('sample.joinLive')}</Button>
			<Button tone="now">{t('sample.ask')}</Button>
			<Button>{t('sample.sitWith', { name: 'Eden' })}</Button>
			<Button tone="quiet">{t('sample.cancel')}</Button>
			<Button disabled>{t('parts.disabled')}</Button>
		</div>
	</section>

	<section aria-labelledby="p-inputs">
		<h2 id="p-inputs">{t('parts.inputs')}</h2>
		<div class="stack">
			<Input id="part-name" label={t('parts.inputLabel')} hint={t('parts.inputHint')} maxlength={80} bind:value={name} />
			<Input
				id="part-name-refused"
				label={t('parts.inputLabel')}
				value=""
				error={t('refused.badName', { max: 80 })}
			/>
		</div>
	</section>

	<section aria-labelledby="p-avatars">
		<h2 id="p-avatars">{t('parts.avatars')}</h2>
		<div class="row">
			<Avatar name="Ronnie" tone="guide" />
			<Avatar name="Noam" />
			<Avatar name="Eden" size={40} />
			<Avatar name="Yael" size={52} />
		</div>
	</section>

	<section aria-labelledby="p-chips">
		<h2 id="p-chips">{t('parts.chips')}</h2>
		<div class="row">
			<Chip tone="live">{t('chip.live')}</Chip>
			<Chip tone="live">{t('chip.recording')}</Chip>
			<Chip tone="guide">{t('chip.guide')}</Chip>
			<Chip tone="member">{t('chip.partner')}</Chip>
			<Chip tone="done">{t('chip.shipped')}</Chip>
			<Chip>{t('chip.away')}</Chip>
		</div>
	</section>

	<section aria-labelledby="p-sheet">
		<h2 id="p-sheet">{t('parts.sheet')}</h2>
		<Button onclick={() => (sheetOpen = true)} aria-haspopup="dialog">{t('parts.openSheet')}</Button>
		<Sheet bind:open={sheetOpen} title={t('sample.ask')} closeLabel={t('app.close')}>
			<p>{t('parts.sheetBody')}</p>
		</Sheet>
	</section>

	<section aria-labelledby="p-toast">
		<h2 id="p-toast">{t('parts.toast')}</h2>
		<div class="row">
			<Button onclick={() => toast(t('parts.toastDone'))}>{t('parts.showToast')}</Button>
			<Button onclick={() => toast(t('parts.toastRefused'), 'refused')}>{t('parts.showErrorToast')}</Button>
		</div>
	</section>

	<section aria-labelledby="p-states">
		<h2 id="p-states">{t('parts.states')}</h2>
		<div class="states">
			<State kind="empty" title={t('parts.stateEmpty')} text={t('learn.empty')} />
			<State kind="loading" title={t('parts.stateLoading')} text={t('state.loading')} />
			<State kind="working" title={t('parts.stateWorking')} text={t('state.working')} />
			<State kind="failed" title={t('parts.stateFailed')} text={t('state.failed')}>
				{#snippet action()}<Button tone="main">{t('state.retry')}</Button>{/snippet}
			</State>
		</div>
	</section>
</div>

<style>
	.parts {
		padding: 0 20px 24px;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}
	section {
		border-block-start: 1px solid var(--rule);
		padding-block-start: 14px;
	}
	h2 {
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 17px;
		margin-block-end: 12px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.states {
		display: grid;
		gap: 12px;
	}
	.states :global(.state) {
		padding-inline: 0;
	}
	.states :global(.state.failed) {
		padding-inline: 16px;
	}
	@media (min-width: 760px) {
		.parts {
			padding-inline: 30px;
		}
		.states {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
