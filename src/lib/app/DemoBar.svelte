<!--
	Laptop stage only: sign in as one of the made-up people. Works without script.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from './i18n.ts';

	type Person = { uid: string; name: string; role: 'owner' | 'member' | 'joined'; crew?: string };
	let { people, current }: { people: Person[]; current: string | null } = $props();

	const label = (p: Person) =>
		p.role === 'owner' ? `${p.name}, ${t('role.guide')}` : p.role === 'joined' ? t('demo.joined', { name: p.name }) : `${p.name}, ${t('demo.crew', { name: p.crew ?? '' })}`;
</script>

<aside class="demo demo-bar" aria-label={t('demo.label')}>
	<span class="badge">{t('demo.badge')}</span>
	<form method="POST" action="/dev/sign-in" class="who">
		<input type="hidden" name="back" value={page.url.pathname} />
		<label for="demo-person">{t('demo.who')}</label>
		<select
			id="demo-person"
			name="uid"
			onchange={(e) => e.currentTarget.form?.requestSubmit()}
		>
			<option value="" selected={!current}>{t('demo.nobody')}</option>
			{#each people as p (p.uid)}
				<option value={p.uid} selected={p.uid === current}>{label(p)}</option>
			{/each}
			<option value="new">{t('demo.newPerson')}</option>
		</select>
		<noscript><button type="submit">{t('demo.switch')}</button></noscript>
	</form>
</aside>

<style>
	/* Small and quiet: part of the demo, not of the app. */
	.demo {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 6px var(--gutter);
		background: var(--sunk);
		color: var(--ink-soft);
		font-size: 13px;
		position: relative;
		z-index: 20;
		box-shadow: inset 0 -1px 0 var(--rule);
		view-transition-name: demo-bar;
	}
	.badge {
		flex: none;
		font-weight: 700;
		letter-spacing: 0.04em;
		background: var(--guide);
		color: var(--on-guide);
		border-radius: var(--r-pill);
		padding: 2px 9px;
		font-size: 12px;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		flex: 1;
	}
	label {
		flex: none;
	}
	select {
		min-height: 34px;
		min-width: 0;
		flex: 0 1 auto;
		max-width: 16rem;
		padding: 0 12px;
		font-size: 14px;
		border-radius: var(--r-pill);
		box-shadow: none;
	}
	button {
		min-height: var(--tap);
		font: inherit;
	}
</style>
