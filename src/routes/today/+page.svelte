<script lang="ts">
	import type { PageProps } from './$types';
	import PlaceTitle from '#lib/app/PlaceTitle.svelte';
	import { locale, t } from '#lib/app/i18n.ts';
	import Button from '#lib/ui/Button.svelte';
	import PlaceHeader from '#lib/ui/PlaceHeader.svelte';
	import State from '#lib/ui/State.svelte';

	let { data }: PageProps = $props();
	// Jerusalem's clock on the server, the reader's own once the page runs.
	let here = $state(false);
	$effect(() => void (here = true));
	const when = (iso: string) =>
		new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: here ? undefined : 'Asia/Jerusalem' }).format(new Date(iso));
	const title = $derived(
		data.next ? (data.next.live ? t('today.liveNow') : t('today.liveAt', { when: when(data.next.startsAt) })) : data.toRead.length ? t('today.readTitle') : t('today.title')
	);
</script>

<PlaceTitle title={t('nav.today')} />
<PlaceHeader tone="guide" eyebrow={t('today.eyebrow')} {title} />

{#if data.next}
	<div class="next">
		<p dir="auto">{data.next.title}</p>
		<Button href={data.next.href} tone="main">{data.next.live ? t('today.join') : t('today.toLesson')}</Button>
	</div>
{/if}

{#if data.toRead.length}
	<section class="read" aria-labelledby="read-title">
		<h2 id="read-title">{t('today.toRead')}</h2>
		<ol>
			{#each data.toRead as l (l.href)}
				<li>
					<a href={l.href}>
						<strong dir="auto">{l.title}</strong>
						<span dir="auto">{l.course}{l.resume ? ` · ${t('today.resume')}` : ''}</span>
					</a>
				</li>
			{/each}
		</ol>
	</section>
{:else if !data.next}
	<State kind="empty" text={t('today.empty')} />
{/if}

<style>
	.next {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px 16px;
		padding: 0 20px 20px;
		background: var(--guide);
		color: var(--on-guide);
	}
	.next p {
		margin: 0;
		font-size: 18px;
	}
	.read {
		padding: 8px 20px 24px;
		max-width: 40rem;
	}
	.read h2 {
		font-size: 20px;
		margin: 14px 0 6px;
	}
	ol {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	li a {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-height: var(--tap);
		padding-block: 14px;
		border-bottom: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
	}
	li span {
		color: var(--muted);
		font-size: 15px;
	}
</style>
