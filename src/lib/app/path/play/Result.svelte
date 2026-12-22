<!-- What the tool shows now: a huge number and a few words. Said aloud as it changes. -->
<script lang="ts">
	let { n, text, note }: { n?: string; text: string; note?: string } = $props();
</script>

<p class="result" role="status">{#if n}<b dir="ltr">{n}</b>{/if}<span>{text}</span></p>
{#if note}<p class="note">{note}</p>{/if}

<style>
	.result {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin: 18px 0 4px;
		font-size: 18px;
		font-weight: 500;
		line-height: 1.3;
	}
	b {
		font-size: 46px;
		font-weight: 900;
		line-height: 1;
	}
	.note {
		margin: 0;
		font-size: 15.5px;
	}
</style>
