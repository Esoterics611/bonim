<!--
	Attach a recording from any recorder (atlas/LIVE_SESSION.md, trap 7). The file goes in slices
	to the same place the browser's parts go, then the worker makes it like any other.
	Lining it up comes after, at "Where you went live".
-->
<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';

	let { cohortId, liveId, version }: { cohortId: string; liveId: string; version: number } = $props();
	const SLICE = 8 * 1024 * 1024;
	let pct = $state<number | null>(null);

	async function attach(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const segment = `a${version + 1}`;
		const parts = Math.ceil(file.size / SLICE);
		pct = 0;
		try {
			for (let n = 0; n < parts; n++) {
				const r = await fetch(`/api/recording/part?cohort=${cohortId}&live=${liveId}&segment=${segment}&n=${n}`, {
					method: 'POST',
					headers: { 'content-type': 'application/octet-stream' },
					body: file.slice(n * SLICE, (n + 1) * SLICE)
				});
				if (!r.ok) throw new Error(t('app.offline'));
				pct = Math.round(((n + 1) / parts) * 100);
			}
			const mime = /^(video|audio)\/[a-z0-9.+-]+$/i.test(file.type) ? file.type : 'video/mp4';
			const r = await send({ type: 'attachRecording', cohortId, liveId, segmentId: segment, parts, mime, start: 0 }, t('app.offline'));
			if (!r.ok) throw new Error('message' in r ? r.message : t('app.offline'));
			await invalidateAll();
		} catch (err) {
			toast((err as Error).message, 'refused');
		} finally {
			pct = null;
			input.value = '';
		}
	}
</script>

<p class="hint">{t('desk.recAttachHint')}</p>
{#if pct === null}
	<label class="file">
		<span>{t('desk.recAttach')}</span>
		<input type="file" accept="audio/*,video/*" onchange={attach} />
	</label>
{:else}
	<p role="status">{t('desk.recSending', { pct })}</p>
{/if}

<style>
	.hint {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	.file {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	.file input {
		min-height: var(--tap);
		font: inherit;
	}
</style>
