<!-- A person's first letter in a circle. Yellow for the guide, blue for members, white at a table. -->
<script lang="ts">
	let { name, tone = 'member', size = 28 }: { name: string; tone?: 'guide' | 'member' | 'plain'; size?: number } =
		$props();
	const letter = $derived([...name.trim()][0]?.toLocaleUpperCase() ?? '?');
</script>

<span
	class="avatar {tone}"
	style:width="{size}px"
	style:height="{size}px"
	style:font-size="{Math.max(11, Math.round(size * 0.4))}px"
	role="img"
	aria-label={name}
>
	<span aria-hidden="true">{letter}</span>
</span>

<style>
	.avatar {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		border: var(--line) solid var(--ink);
		box-sizing: border-box;
		font-weight: 600;
	}
	.guide {
		background: var(--guide);
		color: var(--on-guide);
		border-color: var(--on-guide);
	}
	.member {
		background: var(--member);
		color: var(--on-member);
	}
	.plain {
		background: var(--paper);
		color: var(--ink);
	}
</style>
