<script lang="ts">
	import { onMount } from 'svelte';
	import { initTheme, theme, toggleTheme } from '#lib/theme.svelte';

	onMount(() => {
		initTheme();
	});
</script>

<button
	type="button"
	onclick={toggleTheme}
	aria-label={theme.isDark ? 'Schakel naar licht thema' : 'Schakel naar donker thema'}
	class="inline-flex size-9 items-center justify-center rounded-md border border-border bg-surface text-sm text-text transition-colors hover:bg-surface-alt"
>
	{#if theme.isDark}
		☀️
	{:else}
		🌙
	{/if}
</button>
