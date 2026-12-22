<!--
	Ask about one paragraph. A picture is made small on the phone and starts uploading at
	once, shown while it goes. With no connection the question waits and goes later.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import { shrinkPicture } from './shrink.ts';
	import { useLesson } from './state.svelte.ts';

	let { blockId, prefix }: { blockId: string; prefix: string } = $props();
	const lesson = useLesson();
	let body = $state('');
	let busy = $state(false);
	let picture: { url: string; id?: string; state: 'uploading' | 'ready' | 'failed' } | null = $state(null);
	const id = $derived(`${prefix}-ask-${blockId}`);

	async function choose(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		if (picture) URL.revokeObjectURL(picture.url);
		picture = { url: URL.createObjectURL(file), state: 'uploading' };
		const mine = picture;
		try {
			const small = await shrinkPicture(file);
			const res = await working(fetch(`/api/picture?cohort=${encodeURIComponent(lesson.page.cohort.id)}`, {
				method: 'POST',
				headers: { 'content-type': 'image/jpeg' },
				body: small
			}));
			if (!res.ok) throw new Error(String(res.status));
			const { id } = (await res.json()) as { id: string };
			if (picture === mine) picture = { ...mine, id, state: 'ready' };
		} catch {
			if (picture === mine) picture = { ...mine, state: 'failed' };
		}
	}

	function dropPicture() {
		if (picture) URL.revokeObjectURL(picture.url);
		picture = null;
	}

	async function ask(e: SubmitEvent) {
		e.preventDefault();
		const text = body.trim();
		if (!text || picture?.state === 'uploading') return;
		busy = true;
		const p = lesson.page;
		const key = crypto.randomUUID();
		const online = navigator.onLine;
		lesson.pending = [...lesson.pending, { key, blockId, body: text, waiting: !online }];
		const ok = await lesson.run(
			{ type: 'askQuestion', cohortId: p.cohort.id, courseId: p.course.id, lessonId: p.lesson.id, blockId, body: text, ...(picture?.id ? { picture: picture.id } : {}) },
			true
		);
		busy = false;
		if (!ok) {
			lesson.pending = lesson.pending.filter((x) => x.key !== key);
			return;
		}
		body = '';
		dropPicture();
		lesson.asking = null;
	}
</script>

<form class="ask" onsubmit={ask} data-ask={blockId}>
	<label for={id}>{t('page.askLabel')}</label>
	<!-- svelte-ignore a11y_autofocus -->
	<textarea dir="auto" {id} bind:value={body} rows="3" maxlength="2000" required autofocus></textarea>
	{#if picture}
		<figure class="preview" aria-busy={picture.state === 'uploading'}>
			<img src={picture.url} alt="" />
			<figcaption>
				{#if picture.state === 'uploading'}<span role="status">{t('page.pictureUploading')}</span>{/if}
				{#if picture.state === 'failed'}<span role="alert">{t('page.pictureFailed')}</span>{/if}
				<button type="button" class="link" onclick={dropPicture}>{t('page.pictureRemove')}</button>
			</figcaption>
		</figure>
	{/if}
	<div class="row">
		<Button tone="main" type="submit" disabled={busy || !body.trim() || picture?.state === 'uploading'}>{t('page.askSend')}</Button>
		<label class="pick">
			<input type="file" accept="image/*" onchange={choose} />
			<span>{t('page.picture')}</span>
		</label>
		<Button tone="quiet" onclick={() => (lesson.asking = null)}>{t('page.cancel')}</Button>
	</div>
</form>

<style>
	.ask {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-block: 10px;
	}
	label {
		font-size: 13px;
		font-weight: 600;
	}
	textarea {
		font: inherit;
		font-size: 16px;
		padding: 8px 10px;
		border: var(--line) solid var(--member);
		border-radius: var(--r-btn);
		background: var(--paper);
		color: var(--ink);
		resize: vertical;
	}
	.row {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		align-items: center;
	}
	.pick {
		position: relative;
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		padding: 0 14px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--r-btn);
		font-size: 15px;
		cursor: pointer;
	}
	.pick input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.pick:focus-within {
		outline: 2px solid var(--member);
		outline-offset: 2px;
	}
	.preview {
		margin: 0;
		display: flex;
		gap: 10px;
		align-items: flex-start;
	}
	.preview img {
		width: 96px;
		height: 96px;
		object-fit: cover;
		border-radius: 8px;
		border: 1px solid var(--rule);
	}
	.preview[aria-busy='true'] img {
		opacity: 0.6;
	}
	figcaption {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 14px;
	}
	.link {
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		font-size: 14px;
		text-decoration: underline;
		text-align: start;
		cursor: pointer;
	}
</style>
