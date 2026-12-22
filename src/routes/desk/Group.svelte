<!-- The desk of one group: its link, its seats, and who asks to sit (atlas/ONBOARDING.md, 33). -->
<script lang="ts">
	import { page } from '$app/state';
	import { enhance } from '#lib/app/enhance.ts';
	import { fromAction } from 'svelte/attachments';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	import type { Cohort, GroupAsk } from '#lib/domain/types.ts';
	import { dayOf, evening } from '#lib/app/courses/when.ts';
	import Button from '#lib/ui/Button.svelte';

	let { c, asks, line, told, requestId, action, written }: { c: Cohort; asks: GroupAsk[]; line: { userId: string; name: string; email: string }[]; told: { ids: string[]; emails: string[] }; requestId: string; action: string; written: string } = $props();
	const link = $derived(`${page.url.origin}/g/${c.id}`);
	const said = $derived(page.url.searchParams.get('group'));
	const send = fromAction(enhance, () => () => async ({ update }) => update());
	const copy = async () => (await navigator.clipboard.writeText(link), toast(t('see.copied')));
	/** One letter to everyone who waited, with nobody's address shown to the others. */
	const letter = $derived(`mailto:?bcc=${encodeURIComponent(told.emails.join(','))}&subject=${encodeURIComponent(t('groups.letterTitle', { group: c.name }))}&body=${encodeURIComponent(t('groups.letter', { group: c.name, evening: evening({ day: c.evening!.day, time: c.evening!.time }), date: dayOf(c.startsOn), link }))}`);
	const addresses = async () => (await navigator.clipboard.writeText(told.emails.join(', ')), toast(t('groups.copied')));
	const mail = (a: { email: string }) => `mailto:${a.email}?subject=${encodeURIComponent(c.name)}&body=${encodeURIComponent(t('groups.mail', { link }))}`;
</script>

<section class="block" id="s-group" aria-labelledby="group-title">
	<h2 id="group-title">{t('groups.here')}</h2>
	{#if said}<p role="status"><strong>{t(said !== 'opened' ? 'groups.saved' : c.door === 'link' ? 'groups.openedLink' : 'groups.opened')}</strong></p>{/if}
	<p><strong>{evening({ day: c.evening!.day, time: c.evening!.time })}</strong>, {t('group.from', { date: dayOf(c.startsOn) })}. {t('groups.taken', { n: c.seated?.length ?? 0, of: c.seats! })}. {t(`groups.door.${c.door!}`)}.</p>
	{#if c.door !== 'link'}<input class="address" readonly value={link} dir="ltr" aria-label={t('desk.link')} onfocus={(e) => e.currentTarget.select()} />{/if}
	<div class="acts">{#if c.door !== 'link'}<Button tone="main" onclick={copy}>{t('desk.copy')}</Button>{/if}<Button href="/g/{c.id}">{t('groups.see')}</Button><Button href="/desk/groups?c={c.id}">{t('groups.change')}</Button></div>
	{#if told.emails.length}
		<h3 id="s-told">{t(told.emails.length === 1 ? 'groups.told1' : 'groups.told', { n: told.emails.length })}</h3>
		<p>{t('groups.toldSub')}</p>
		<div class="acts"><Button tone="main" href={letter}>{t('groups.writeAll')}</Button><Button onclick={addresses}>{t('groups.addresses')}</Button></div>
		<form method="POST" action={written} {@attach send}>
			<input type="hidden" name="requestId" value={requestId} /><input type="hidden" name="cohortId" value={c.id} />{#each told.ids as id (id)}<input type="hidden" name="id" value={id} />{/each}
			<Button type="submit" tone="quiet">{t('groups.written')}</Button>
		</form>
	{/if}
	{#if line.length}
		<h3 id="s-line">{t('groups.line2')}</h3>
		<ol class="list">
			{#each line as w, i (w.userId)}
				<li class="row"><span>{i + 1}. <strong>{w.name}</strong>{#if w.email}, <a href={mail(w)} dir="ltr">{w.email}</a>{/if}</span>
					{#if (c.seated?.length ?? 0) < c.seats!}<form method="POST" {action} {@attach send}><input type="hidden" name="requestId" value={requestId} /><input type="hidden" name="cohortId" value={c.id} /><input type="hidden" name="userId" value={w.userId} /><Button type="submit" name="accept" value="yes" tone="main">{t('groups.give')}</Button></form>{/if}
				</li>
			{/each}
		</ol>
	{/if}
	{#if c.door === 'ask' || asks.length}
		<h3 id="s-asks">{t('groups.asks')}</h3>
		{#if !asks.length}<p class="hint">{t('groups.noAsks')}</p>{/if}
		<ul class="list">
			{#each asks as a (a.userId)}
				<li>
					<div><strong>{a.name}</strong>{#if a.email}, <a href={mail(a)} dir="ltr">{a.email}</a>{/if}</div>
					<p class="words" dir="auto">{a.words}</p>
					<form class="acts" method="POST" {action} {@attach send}>
						<input type="hidden" name="requestId" value={requestId} />
						<input type="hidden" name="cohortId" value={c.id} />
						<input type="hidden" name="userId" value={a.userId} />
						<Button type="submit" name="accept" value="yes" tone="main">{t('groups.yes')}</Button>
						<Button type="submit" name="accept" value="no" tone="quiet">{t('groups.no')}</Button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	section {
		margin-block: 14px;
		padding: 18px;
		border-radius: 22px;
		background: var(--p-ground);
	}
	h2 {
		margin: 0 0 6px;
	}
	h3 {
		margin: 18px 0 4px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	ul,
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		padding-block: 12px;
		border-block-start: 1px solid var(--rule);
	}
	p {
		margin: 0;
	}
	.address {
		inline-size: 100%;
		max-inline-size: 460px;
		min-block-size: 46px;
		box-sizing: border-box;
		margin-block: 10px;
		padding: 8px 14px;
		border: 2px solid var(--rule-strong);
		border-radius: 16px;
		background: var(--paper);
		color: var(--ink);
		font: 400 15.5px var(--font-ui);
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block: 8px;
	}
	.words {
		margin-block: 4px;
		white-space: pre-line;
	}
</style>
