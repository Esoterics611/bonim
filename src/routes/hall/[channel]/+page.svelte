<!--
	One channel: the cohort, a crew, a pair, or a member with the guides. Text, pictures, files,
	code blocks, replies, and edits for 15 minutes. A guide can hide a message; the server keeps it.
	Written straight to Firestore under the rules; the words wait here if the connection drops.
-->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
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
		const every = setInterval(() => (now = Date.now()), 30_000);
		return () => (stop(), clearInterval(every));
	});
	// On its own: only another conversation brings another draft. Beside the rest, it came back over what was being written.
	$effect(() => {
		body = localStorage.getItem(draftKey) ?? '';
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
		const res = await working(fetch(`/api/picture?cohort=${encodeURIComponent(c)}`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: small }));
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
		const res = await working(fetch(`/api/file?cohort=${encodeURIComponent(c)}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-file-name': encodeURIComponent(file.name) }, body: file }));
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
	const back = $derived(h.cohorts.length > 1 ? `/here?c=${c}` : '/here');
	const door = $derived(ch.startsWith('guides-') ? t('talk.guidesDoor') : ch === 'cohort' ? '' : t('talk.guideDoor'));
</script>

{#snippet quote(answers: Said)}
	<p class="quote">{nameOf(h, answers.authorId)}: {answers.hidden ? t('talk.hidden') : answers.body.slice(0, 120)}</p>
{/snippet}

<PlaceTitle title={channelLabel(h, ch)} />

<header class="top">
	<a class="back" href={back}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>{t('talk.back')}</a>
	<div class="title">
		<h1>{channelLabel(h, ch)}</h1>
		{#if door}<p class="door">{door}</p>{/if}
	</div>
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
					<div class="bubble">
					<div class="who">
						<b>{nameOf(h, m.authorId)}</b>
						<time datetime={new Date(m.at).toISOString()}>{time(m.at)}</time>
						{#if m.editedAt}<span class="edited">{t('talk.edited')}</span>{/if}
					</div>
					{#if m.replyTo && byId.get(m.replyTo)}
						{@render quote(byId.get(m.replyTo)!)}
					{/if}
					{#if m.hidden}
						<p class="gone">{t('talk.hidden')}</p>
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
					</div>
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
		<label class="attach" title={t('talk.picture')}>
			<input type="file" accept="image/*" onchange={addPicture} />
			<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="M20 16l-5-5-8.5 8.5" /></svg>
			<span class="sr">{t('talk.picture')}</span>
		</label>
		<label class="attach" title={t('talk.file')}>
			<input type="file" onchange={addFile} />
			<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" /></svg>
			<span class="sr">{t('talk.file')}</span>
		</label>
		<span class="space"></span>
		<button class="send" type="submit" disabled={sending || (!body.trim() && !files.length)} aria-label={sending ? t('talk.sending') : t('talk.send')} title={t('talk.send')}>
			<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg>
			<span>{sending ? t('talk.sending') : t('talk.send')}</span>
		</button>
	</div>
</form>

<style>
	/* A conversation: a frosted bar on top, bubbles, the box pinned above the places. */
	.top {
		position: sticky;
		inset-block-start: 0;
		z-index: 4;
		display: flex;
		align-items: center;
		gap: 4px 10px;
		flex-wrap: wrap;
		padding: 10px var(--gutter) 10px;
		background: var(--ground); /* before color-mix (iOS 16.2) */
		background: color-mix(in srgb, var(--ground) 86%, transparent);
		backdrop-filter: saturate(1.5) blur(16px);
		-webkit-backdrop-filter: saturate(1.5) blur(16px);
		box-shadow: 0 1px 0 var(--rule);
	}
	.back {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		min-height: var(--tap);
		padding-inline: 6px 12px;
		margin-inline-start: -6px;
		border-radius: var(--r-pill);
		color: var(--ink);
		text-decoration: none;
		font-size: 15px;
		font-weight: 500;
	}
	.back:hover {
		background: var(--sunk);
	}
	/* The arrow points back: toward the start. */
	:global([dir='ltr']) .back svg {
		transform: scaleX(-1);
	}
	.title {
		flex: 1 1 100%;
		min-width: 0;
	}
	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-weight: 900;
		font-size: var(--t-2xl);
		line-height: 1.1;
	}
	.door,
	.hint {
		margin: 4px 0 0;
		color: var(--muted);
		font-size: 14px;
	}
	.talk {
		padding: 12px var(--gutter) 0;
		max-width: 48rem;
		margin-inline: auto;
	}
	.messages {
		list-style: none;
		margin: 0;
		padding: 0 0 12px;
	}
	.m {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		padding: 4px 0;
	}
	.m.mine {
		flex-direction: row-reverse;
	}
	.m.mine :global(.avatar) {
		display: none;
	}
	.m.pending {
		opacity: 0.6;
	}
	.said {
		min-width: 0;
		max-inline-size: 82%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.mine .said {
		align-items: flex-end;
	}
	.bubble {
		max-inline-size: 100%;
		box-sizing: border-box;
		padding: 8px 14px 10px;
		background: var(--paper);
		border-radius: 18px 18px 18px 6px;
		box-shadow: var(--sh-1);
	}
	:global([dir='rtl']) .bubble {
		border-radius: 18px 18px 6px 18px;
	}
	.mine .bubble {
		background: var(--member);
		color: var(--on-member);
		border-radius: 18px 18px 6px 18px;
		box-shadow: none;
	}
	:global([dir='rtl']) .mine .bubble {
		border-radius: 18px 18px 18px 6px;
	}
	.who {
		display: flex;
		gap: 8px;
		align-items: baseline;
		flex-wrap: wrap;
		font-size: 13.5px;
	}
	.mine .who b {
		display: none;
	}
	time,
	.edited {
		font-size: 12px;
		color: var(--muted);
	}
	.mine time,
	.mine .edited {
		color: inherit;
		opacity: 0.75;
	}
	.body {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-size: 16px;
		line-height: 1.45;
	}
	.body a {
		color: inherit;
	}
	.body :global(code) {
		font-family: ui-monospace, monospace;
		background: rgb(127 127 127 / 0.15);
		padding: 0 4px;
		border-radius: 4px;
	}
	pre {
		background: #15131f;
		color: #f4f1e4;
		border-radius: 10px;
		padding: 10px 12px;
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
		margin: 4px 0 6px;
		padding: 4px 10px;
		border-inline-start: 3px solid var(--member);
		background: rgb(127 127 127 / 0.1);
		border-radius: 6px;
		font-size: 13.5px;
		opacity: 0.85;
	}
	.mine .quote {
		border-inline-start-color: rgb(255 255 255 / 0.7);
	}
	.gone {
		margin: 2px 0;
		color: var(--muted);
		font-style: italic;
	}
	.pic img {
		display: block;
		max-width: min(100%, 300px);
		max-height: 300px;
		border-radius: 12px;
		margin-top: 6px;
	}
	.file {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		color: inherit;
		font-weight: 600;
	}
	.acts {
		display: flex;
		gap: 0;
		align-items: center;
		margin-inline-start: 6px;
	}
	.acts button,
	.more summary,
	.replying button {
		min-height: 34px;
		min-width: var(--tap);
		padding: 0 8px;
		border: 0;
		border-radius: var(--r-pill);
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 13px;
		cursor: pointer;
	}
	.acts button:hover,
	.more summary:hover {
		background: var(--sunk);
		color: var(--ink);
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
		inset-inline-start: 0;
		z-index: 5;
		padding: 6px;
		background: var(--paper);
		border-radius: 14px;
		box-shadow: var(--sh-3);
		display: flex;
		flex-direction: column;
		min-width: 12rem;
	}
	.menu button {
		min-height: var(--tap);
		text-align: start;
		color: var(--ink);
		border-radius: 10px;
		font-size: 15px;
	}
	.edit textarea {
		inline-size: 100%;
		min-inline-size: 16rem;
		box-sizing: border-box;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
		margin-top: 6px;
	}
	.composer {
		position: sticky;
		inset-block-end: calc(var(--bar) + 6px + max(10px, env(safe-area-inset-bottom)));
		max-width: 48rem;
		margin: 0 auto;
		box-sizing: border-box;
		padding: 8px 10px 10px;
		background: var(--ground); /* before color-mix (iOS 16.2) */
		background: color-mix(in srgb, var(--ground) 90%, transparent);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
	}
	.composer textarea {
		display: block;
		inline-size: 100%;
		min-block-size: 48px;
		max-block-size: 40vh;
		padding: 12px 16px;
		border-radius: 22px;
		resize: none;
		field-sizing: content;
		box-shadow: var(--sh-1);
		border-color: transparent;
	}
	.composer .row {
		margin-top: 6px;
		flex-wrap: nowrap;
	}
	.space {
		flex: 1;
	}
	.replying {
		margin: 0 4px 6px;
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.files {
		list-style: none;
		margin: 0 4px 6px;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 14px;
	}
	.files li {
		display: inline-flex;
		align-items: center;
		padding-inline-start: 12px;
		background: var(--paper);
		border-radius: var(--r-pill);
		box-shadow: var(--sh-1);
	}
	.files button {
		min-width: var(--tap);
		min-height: 36px;
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
	}
	.attach {
		position: relative;
		display: inline-grid;
		place-items: center;
		inline-size: var(--tap);
		block-size: var(--tap);
		border-radius: 50%;
		color: var(--muted);
		cursor: pointer;
		transition: background var(--fast) var(--ease);
	}
	.attach:hover,
	.attach:focus-within {
		background: var(--sunk);
		color: var(--ink);
	}
	.attach input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.send {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-block-size: var(--tap);
		padding: 0 16px 0 12px;
		border: 0;
		border-radius: var(--r-pill);
		background: var(--member);
		color: var(--on-member);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		transition:
			background var(--fast) var(--ease),
			transform var(--fast) var(--ease);
	}
	.send:active:not(:disabled) {
		transform: scale(0.96);
	}
	.send:disabled {
		background: var(--sunk);
		color: var(--muted);
		cursor: default;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	@media (min-width: 760px) {
		.composer {
			inset-block-end: 0;
			padding-block-end: 16px;
		}
	}
</style>
