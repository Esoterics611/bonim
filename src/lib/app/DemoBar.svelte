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

<aside class="demo" aria-label={t('demo.label')}>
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
	.demo {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 4px 12px;
		background: var(--ink);
		color: var(--paper);
		font-size: 13px;
		position: relative;
		z-index: 20;
	}
	.badge {
		flex: none;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		border: 1.5px solid currentColor;
		border-radius: 4px;
		padding: 0 6px;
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
	/* Small and dark: part of the demo bar, not of the app. */
	select {
		min-height: 36px;
		min-width: 0;
		flex: 0 1 auto;
		max-width: 16rem;
		font: inherit;
		font-size: 14px;
		color: #fff;
		background: transparent;
		border: 1px solid #6b6858;
		border-radius: 999px;
		padding-inline: 10px;
	}
	select option {
		color: var(--ink);
		background: var(--paper);
	}
	button {
		min-height: var(--tap);
		font: inherit;
	}
</style>
