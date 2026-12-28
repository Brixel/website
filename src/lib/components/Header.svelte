<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import StatusBadge from './StatusBadge.svelte';
	import { theme } from '#lib/theme.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';

	const nav = [
		{ href: '/posts', label: 'Nieuws' },
		{ href: '/projecten', label: 'Projecten' },
		{ href: '/events', label: 'Events' },
		{ href: '/locatie', label: 'Locatie' },
		{ href: '/lid-worden', label: 'Lid worden' },
		{ href: '/contact', label: 'Contact' }
	];

	// Pages grouped under the "Varia" dropdown.
	const varia = [{ href: '/bekende-belgen', label: 'Bekende Belgen' }];

	let menuOpen = $state(false);
	let variaOpen = $state(false);
	let variaDesktop: HTMLDetailsElement | undefined = $state();

	// Close the native <details> directly: bind:open only syncs via the async toggle event.
	const closeVariaDesktop = () => variaDesktop?.removeAttribute('open');

	// Client-side navigation keeps the header mounted, so menus must be closed explicitly.
	afterNavigate(() => {
		menuOpen = false;
		variaOpen = false;
		closeVariaDesktop();
	});

	function closeVariaOnOutsideClick(event: MouseEvent) {
		if (!variaDesktop?.contains(event.target as Node)) closeVariaDesktop();
	}
</script>

<svelte:window
	onclick={closeVariaOnOutsideClick}
	onkeydown={(e) => {
		if (e.key === 'Escape') closeVariaDesktop();
	}}
/>

<header class="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
	<div class="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
		<a href="/" class="flex items-center" aria-label="Brixel home">
			<img src={theme.isDark ? '/logo-full-dark.svg' : '/logo-full.svg'} alt="Brixel" class="h-8 w-auto" width="600" height="195" />
		</a>

		<nav class="ml-auto hidden items-center gap-1 md:flex" aria-label="Hoofdmenu">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					class="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors
						hover:bg-surface-alt hover:text-text"
				>
					{item.label}
				</a>
			{/each}
			<details class="group relative" bind:this={variaDesktop}>
				<summary
					class="flex cursor-pointer list-none items-center gap-1 rounded-md px-3 py-2
						text-sm font-medium text-muted transition-colors marker:content-none
						hover:bg-surface-alt hover:text-text [&::-webkit-details-marker]:hidden"
				>
					Varia
					<svg
						viewBox="0 0 24 24"
						class="size-3 transition-transform group-open:rotate-180"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path d="m6 9 6 6 6-6" />
					</svg>
				</summary>
				<div
					class="absolute top-full right-0 z-30 mt-1 w-52 rounded-md border border-border
						bg-surface p-1 shadow-lg"
				>
					{#each varia as item (item.href)}
						<a
							href={item.href}
							class="block rounded-md px-3 py-2 text-sm font-medium text-muted
								transition-colors hover:bg-surface-alt hover:text-text"
							onclick={closeVariaDesktop}
						>
							{item.label}
						</a>
					{/each}
				</div>
			</details>
		</nav>

		<div class="ml-auto flex items-center gap-2 md:ml-2">
			<StatusBadge />
			<ThemeToggle />
			<a
				href="/zoek"
				aria-label="Zoeken"
				title="Zoeken"
				class="inline-flex size-9 items-center justify-center rounded-md border border-border
					text-muted transition-colors hover:bg-surface-alt hover:text-text"
			>
				<svg
					viewBox="0 0 24 24"
					class="size-4"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					aria-hidden="true"
				>
					<circle cx="11" cy="11" r="7" />
					<path d="m21 21-4.35-4.35" />
				</svg>
			</a>
			<button
				type="button"
				class="inline-flex size-9 items-center justify-center rounded-md border border-border text-muted md:hidden"
				aria-expanded={menuOpen}
				aria-controls="mobile-nav"
				aria-label="Menu"
				onclick={() => (menuOpen = !menuOpen)}
			>
				{#if menuOpen}
					<svg
						viewBox="0 0 24 24"
						class="size-4"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path d="M6 6l12 12M18 6L6 18" />
					</svg>
				{:else}
					<svg
						viewBox="0 0 24 24"
						class="size-4"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path d="M4 6h16M4 12h16M4 18h16" />
					</svg>
				{/if}
			</button>
		</div>
	</div>

	{#if menuOpen}
		<nav
			id="mobile-nav"
			class="border-t border-border bg-surface px-4 pb-4 md:hidden"
			aria-label="Hoofdmenu"
		>
			{#each nav as item (item.href)}
				<a
					href={item.href}
					class="block rounded-md px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-alt hover:text-text"
					onclick={() => (menuOpen = false)}
				>
					{item.label}
				</a>
			{/each}
			<button
				type="button"
				class="flex w-full items-center gap-1 rounded-md px-3 py-2.5 text-left text-sm
					font-medium text-muted hover:bg-surface-alt hover:text-text"
				aria-expanded={variaOpen}
				onclick={() => (variaOpen = !variaOpen)}
			>
				Varia
				<svg
					viewBox="0 0 24 24"
					class="ml-auto size-3 transition-transform {variaOpen ? 'rotate-180' : ''}"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					aria-hidden="true"
				>
					<path d="m6 9 6 6 6-6" />
				</svg>
			</button>
			{#if variaOpen}
				{#each varia as item (item.href)}
					<a
						href={item.href}
						class="block rounded-md py-2 pr-3 pl-8 text-sm font-medium text-muted
							hover:bg-surface-alt hover:text-text"
						onclick={() => (menuOpen = false)}
					>
						{item.label}
					</a>
				{/each}
			{/if}
		</nav>
	{/if}
</header>
