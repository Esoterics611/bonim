<!-- An evening's sound, for its team. The link is made for this person when they ask. -->
<script lang="ts">
	import { working } from '#lib/app/press.ts';
	import { t } from '#lib/app/i18n.ts';
	import { toast } from '#lib/app/toast.svelte.ts';
	let { cohortId, liveId, label }: { cohortId: string; liveId: string; label: string } = $props();
	let src = $state('');
	async function open() {
		const r = await working(fetch(`/api/recording/links?cohort=${cohortId}&live=${liveId}`)).catch(() => null);
		const got = r?.ok ? ((await r.json()) as { sound: string | null }) : null;
		if (got?.sound) src = got.sound;
		else toast(t('app.offline'), 'refused');
	}
</script>

{#if src}<!-- svelte-ignore a11y_media_has_caption --><audio controls autoplay {src} aria-label={label}></audio>{:else}<button class="link" onclick={open}>{label}</button>{/if}

<style>
	audio {
		inline-size: 100%;
	}
</style>
