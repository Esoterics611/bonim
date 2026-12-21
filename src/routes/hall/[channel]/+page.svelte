<!--
	One channel: the cohort, a crew, a pair, or a member with the guides. Text, pictures, files,
	code blocks, replies, and edits for 15 minutes. A guide can hide a message; the server keeps it.
	Written straight to Firestore under the rules; the words wait here if the connection drops.
-->
<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { tick } from 'svelte';
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import { send } from '#lib/app/send.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import { shrinkPicture } from '#lib/app/lesson/shrink.ts';
	import { channelLabel, nameOf } from '#lib/app/hall/names.ts';
	import { beat } from '#lib/app/hall/presence.svelte.ts';
	import { report } from '#lib/app/hall/report.svelte.ts';
	import { Channel, EDIT_MS, edit, markRead, MAX_BODY, say, type Said } from '#lib/app/hall/talk.svelte.ts';
	import { ownTarget, parseTalk } from '#lib/app/hall/text.ts';
	import { FILE_MAX_BYTES, fileType } from '#lib/domain/hall.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';

	let { data }: PageProps = $props();
	const h = $derived(data.hall);
	const ch = $derived(data.channel);
	const c = $derived(h.cohort.id);
	const talk = new Channel();

	let body = $state('');
	let files = $state<NonNullable<Said['files']>>([]);
	let replyTo = $state<Said | null>(null);
	let sending = $state(false);
	let editing = $state<{ id: string; body: string } | null>(null);
	let list: HTMLOListElement | undefined = $state();
	let origin = $state('');
	let now = $state(Date.now());

	const draftKey = $derived(`bonim.draft.${c}.${ch}`);
	$effect(() => {
		const stop = talk.watch(c, ch);
		beat.at(c, `/hall/${ch}`);
		origin = location.origin;
		body = localStorage.getItem(draftKey) ?? '';
		const every = setInterval(() => (now = Date.now()), 30_000);
		return () => (stop(), clearInterval(every));
	});
	$effect(() => {
		if (body) localStorage.setItem(draftKey, body);
		else localStorage.removeItem(draftKey);
	});

	const shown = $derived(talk.messages.filter((m) => !h.blocked.includes(m.authorId)));
	const blockedSome = $derived(shown.length < talk.messages.length);
	const byId = $derived(new Map(talk.messages.map((m) => [m.id, m])));

	// Read up to the newest, and keep the newest in view when I am near it.
	$effect(() => {
		const last = shown.at(-1);
		if (!last) return;
		markRead(c, ch, last.at);
		void tick().then(() => {
			const el = document.scrollingElement!;
			if (el.scrollHeight - el.scrollTop - el.clientHeight < 400 || last.authorId === h.me.uid) list?.lastElementChild?.scrollIntoView({ block: 'end' });
		});
	});

	const time = (ms: number) => new Intl.DateTimeFormat(locale(), { weekday: now - ms > 86_400_000 ? 'short' : undefined, hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
	const mayEdit = (m: Said) => m.authorId === h.me.uid && !m.hidden && now - m.at < EDIT_MS;

	async function submit(e?: Event) {
		e?.preventDefault();
		const words = body.trim();
		if ((!words && !files.length) || sending) return;
		sending = true;
		const kept = { body: words, files: [...files], replyTo: replyTo?.id };
		body = '';
		files = [];
		replyTo = null;
		const r = await say(c, ch, kept).catch(() => 'offline' as const);
		sending = false;
		if (r === 'sent') return;
		// Not sent: the words come back to the box.
		body = kept.body;
		files = kept.files;
		toast(t(r === 'offline' ? 'talk.offline' : 'talk.refused'), 'refused');
	}

	function keys(e: KeyboardEvent) {
		// On a computer, Enter sends and Shift+Enter starts a new line. On a phone, Enter is a new line.
		if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover) and (pointer: fine)').matches) submit(e);
	}

	async function addPicture(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		// Shrunk on the phone and stripped of its location data by the server.
		const small = await shrinkPicture(file);
		const res = await fetch(`/api/picture?cohort=${encodeURIComponent(c)}`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: small });
		if (!res.ok) return void toast(t('talk.refused'), 'refused');
		const { id } = await res.json();
		files = [...files, { path: `cohorts/${c}/pictures/${id}`, kind: 'image' as const, name: file.name.slice(0, 200) || 'picture.jpg' }].slice(0, 4);
	}

	async function addFile(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		if (!fileType(file.name)) return void toast(t('talk.badType'), 'refused');
		if (file.size > FILE_MAX_BYTES) return void toast(t('talk.tooLarge', { mb: FILE_MAX_BYTES / 1_000_000 }), 'refused');
		const res = await fetch(`/api/file?cohort=${encodeURIComponent(c)}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-file-name': encodeURIComponent(file.name) }, body: file });
		if (!res.ok) return void toast(t('talk.refused'), 'refused');
		const { id } = await res.json();
		files = [...files, { path: `cohorts/${c}/files/${id}`, kind: 'file' as const, name: file.name.slice(0, 200) }].slice(0, 4);
	}

	async function saveEdit(e: Event) {
		e.preventDefault();
		if (!editing) return;
		const ok = await edit(c, ch, editing.id, editing.body.trim());
		if (!ok) toast(t('talk.editRefused'), 'refused');
		editing = null;
	}

	async function hide(m: Said) {
		const r = await send({ type: 'hideMessage', cohortId: c, channelId: ch, messageId: m.id }, t('app.offline'));
		toast(r.ok ? t('talk.hiddenDone') : 'message' in r && r.message ? r.message : t('app.offline'), r.ok ? 'done' : 'refused');
	}

	async function block(uid: string, on: boolean) {
		const r = await send(on ? { type: 'block', userId: uid } : { type: 'unblock', userId: uid }, t('app.offline'));
		if (!r.ok) return void toast('message' in r && r.message ? r.message : t('app.offline'), 'refused');
		toast(t(on ? 'block.done' : 'block.undone'));
		await invalidateAll();
	}

	/** A link to our own address opens the thing itself, here. */
	function openOwn(e: MouseEvent, href: string) {
		e.preventDefault();
		void goto(href);
	}
	function ownLabel(href: string, text: string) {
		const at = ownTarget(href);
		const lesson = at && h.lessons[at.lesson];
		if (!lesson) return text.replace(/^https?:\/\//, '');
		if (at.question) return t('talk.linkQuestion', { lesson });
		if (at.block) return t('talk.linkParagraph', { lesson });
		return lesson;
	}
	const fileUrl = (f: NonNullable<Said['files']>[number]) => (f.kind === 'image' ? `/pictures/${c}/${f.path.split('/').pop()}` : `/files/${c}/${f.path.split('/').pop()}`);
	const back = $derived(h.cohorts.length > 1 ? `/hall?c=${c}` : '/hall');
	const door = $derived(ch.startsWith('guides-') ? t('talk.guidesDoor') : ch === 'cohort' ? '' : t('talk.guideDoor'));
</script>

{#snippet quote(answers: Said)}
	<p class="quote">{nameOf(h, answers.authorId)}: {answers.hidden ? t('talk.hidden') : answers.body.slice(0, 120)}</p>
{/snippet}

<PlaceTitle title={channelLabel(h, ch)} />

<header class="top">
	<a class="back" href={back}>{t('talk.back')}</a>
	<h1>{channelLabel(h, ch)}</h1>
	{#if door}<p class="door">{door}</p>{/if}
</header>

<div class="talk">
	{#if !talk.ready}
		<p class="hint" role="status">{talk.failed ? t('hall.notConnected') : t('talk.loading')}</p>
	{:else if !shown.length}
		<p class="hint">{t('talk.empty')}</p>
	{/if}
	{#if blockedSome}<p class="hint">{t('talk.blockedSome')}</p>{/if}

	<ol class="messages" bind:this={list} aria-live="polite">
		{#each shown as m (m.id)}
			<li class={['m', { mine: m.authorId === h.me.uid, pending: m.pending }]} data-message={m.id}>
				<Avatar name={nameOf(h, m.authorId)} size={32} tone={h.people.find((p) => p.uid === m.authorId)?.role === 'member' ? 'plain' : 'guide'} />
				<div class="said">
					<div class="who">
						<b>{nameOf(h, m.authorId)}</b>
						<time datetime={new Date(m.at).toISOString()}>{time(m.at)}</time>
						{#if m.editedAt}<span class="edited">{t('talk.edited')}</span>{/if}
					</div>
					{#if m.replyTo && byId.get(m.replyTo)}
						{@render quote(byId.get(m.replyTo)!)}
					{/if}
					{#if m.hidden}
						<p class="hidden">{t('talk.hidden')}</p>
					{:else if editing?.id === m.id}
						<form class="edit" onsubmit={saveEdit}>
							<textarea dir="auto" bind:value={editing.body} maxlength={MAX_BODY} rows="3" aria-label={t('talk.edit')}></textarea>
							<div class="row">
								<Button type="submit" tone="main">{t('talk.save')}</Button>
								<Button tone="quiet" onclick={() => (editing = null)}>{t('talk.cancel')}</Button>
							</div>
						</form>
					{:else}
						<div class="body" dir="auto">
							{#each parseTalk(m.body, origin) as part, i (i)}
								{#if part.kind === 'text'}{part.text}{:else if part.kind === 'code'}<code>{part.text}</code>{:else if part.kind === 'block'}<pre dir="ltr"><code>{part.text}</code></pre>{:else if part.own}<a href={part.href} onclick={(e) => openOwn(e, part.href)}>{ownLabel(part.href, part.text)}</a>{:else}<a href={part.href} target="_blank" rel="noopener noreferrer nofollow ugc">{part.text}</a>{/if}
							{/each}
						</div>
						{#each m.files ?? [] as f (f.path)}
							{#if f.kind === 'image'}
								<a class="pic" href={fileUrl(f)} target="_blank" rel="noopener"><img src={fileUrl(f)} alt={f.name} loading="lazy" /></a>
							{:else}
								<a class="file" href={fileUrl(f)} download={f.name}>{t('talk.download', { name: f.name })}</a>
							{/if}
						{/each}
					{/if}
					{#if !m.hidden && !m.pending && editing?.id !== m.id}
						<div class="acts">
							<button type="button" onclick={() => (replyTo = m)}>{t('talk.reply')}</button>
							{#if mayEdit(m)}<button type="button" onclick={() => (editing = { id: m.id, body: m.body })}>{t('talk.edit')}</button>{/if}
							{#if m.authorId !== h.me.uid}
								<details class="more">
									<summary aria-label={t('talk.more')}>⋯</summary>
									<div class="menu">
										{#if h.guide}<button type="button" onclick={() => hide(m)}>{t('talk.hide')}</button>{/if}
										<button type="button" onclick={() => report(c, 'message', `${ch}/${m.id}`, t('report.title'))}>{t('talk.report')}</button>
										<button type="button" onclick={() => block(m.authorId, true)}>{t('block.do', { name: nameOf(h, m.authorId) })}</button>
									</div>
								</details>
							{/if}
						</div>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</div>

<form class="composer" onsubmit={submit}>
	{#if replyTo}
		<p class="replying">
			{t('talk.replyingTo', { name: nameOf(h, replyTo.authorId) })}
			<button type="button" onclick={() => (replyTo = null)}>{t('talk.cancelReply')}</button>
		</p>
	{/if}
	{#if files.length}
		<ul class="files">
			{#each files as f (f.path)}
				<li>{f.name} <button type="button" aria-label={t('talk.removeFile', { name: f.name })} onclick={() => (files = files.filter((x) => x !== f))}>×</button></li>
			{/each}
		</ul>
	{/if}
	<label class="sr" for="talk-box">{t('talk.write')}</label>
	<textarea id="talk-box" dir="auto" bind:value={body} maxlength={MAX_BODY} rows="2" placeholder={t('talk.write')} onkeydown={keys}></textarea>
	<div class="row">
		<label class="attach">
			<input type="file" accept="image/*" onchange={addPicture} />
			<span>{t('talk.picture')}</span>
		</label>
		<label class="attach">
			<input type="file" onchange={addFile} />
			<span>{t('talk.file')}</span>
		</label>
		<Button type="submit" tone="main" disabled={sending || (!body.trim() && !files.length)}>{sending ? t('talk.sending') : t('talk.send')}</Button>
	</div>
</form>

<style>
	.top {
		padding: 18px 20px 10px;
		border-block-end: 1px solid var(--rule);
	}
	.back {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--ink);
	}
	h1 {
		margin: 0;
		font-family: var(--font-page);
		font-weight: 900;
		font-size: 28px;
		line-height: 1.1;
	}
	.door,
	.hint {
		margin: 6px 0 0;
		color: var(--muted);
		font-size: 14px;
	}
	.talk {
		padding: 8px 20px 0;
		max-width: 48rem;
	}
	.messages {
		list-style: none;
		margin: 0;
		padding: 0 0 12px;
	}
	.m {
		display: flex;
		gap: 10px;
		padding: 10px 0;
	}
	.m.pending {
		opacity: 0.6;
	}
	.said {
		flex: 1;
		min-width: 0;
	}
	.who {
		display: flex;
		gap: 8px;
		align-items: baseline;
		flex-wrap: wrap;
	}
	time,
	.edited {
		font-size: 13px;
		color: var(--muted);
	}
	.body {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.body :global(code) {
		font-family: ui-monospace, monospace;
		background: var(--ground);
		padding: 0 4px;
		border-radius: 4px;
	}
	pre {
		background: var(--ground);
		border: 1px solid var(--rule);
		border-radius: 8px;
		padding: 10px;
		overflow-x: auto;
		white-space: pre;
		text-align: left;
		margin: 6px 0;
	}
	pre code {
		background: none;
		padding: 0;
	}
	.quote {
		margin: 4px 0;
		padding-inline-start: 8px;
		border-inline-start: 3px solid var(--rule);
		color: var(--muted);
		font-size: 14px;
	}
	.hidden {
		margin: 2px 0;
		color: var(--muted);
		font-style: italic;
	}
	.pic img {
		display: block;
		max-width: min(100%, 320px);
		max-height: 320px;
		border-radius: 8px;
		margin-top: 6px;
	}
	.file {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--member);
	}
	.acts {
		display: flex;
		gap: 4px;
		align-items: center;
	}
	.acts button,
	.more summary,
	.replying button {
		min-height: var(--tap);
		min-width: var(--tap);
		padding: 0 8px;
		border: 0;
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	.more {
		position: relative;
	}
	.more summary {
		list-style: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.menu {
		position: absolute;
		inset-inline-end: 0;
		z-index: 5;
		background: var(--paper);
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		display: flex;
		flex-direction: column;
		min-width: 12rem;
	}
	.menu button {
		text-align: start;
		color: var(--ink);
	}
	.edit textarea,
	.composer textarea {
		inline-size: 100%;
		font: inherit;
		font-size: 16px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		padding: 10px;
		background: var(--paper);
		color: var(--ink);
		resize: vertical;
		box-sizing: border-box;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
		margin-top: 6px;
	}
	.composer {
		position: sticky;
		inset-block-end: calc(var(--bar) + max(18px, env(safe-area-inset-bottom)));
		background: var(--paper);
		border-block-start: 1px solid var(--rule);
		padding: 10px 20px;
		max-width: 48rem;
		box-sizing: border-box;
	}
	.replying {
		margin: 0 0 6px;
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.files {
		list-style: none;
		margin: 0 0 6px;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 14px;
	}
	.files button {
		min-width: var(--tap);
		min-height: var(--tap);
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
	}
	.attach {
		position: relative;
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 12px;
		border: var(--line) solid var(--ink);
		border-radius: var(--r-btn);
		cursor: pointer;
		font-size: 14px;
	}
	.attach input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	@media (min-width: 760px) {
		.top,
		.talk,
		.composer {
			padding-inline: 30px;
		}
		.composer {
			inset-block-end: 0;
		}
	}
</style>
