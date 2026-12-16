<script lang="ts">
	import './layout.css';
	import '@fontsource-variable/space-grotesk';
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Canonical URLs have no trailing slash (except the homepage itself).
	const canonical = $derived(`https://www.brixel.be${page.url.pathname.replace(/(.)\/+$/, '$1')}`);
</script>

<svelte:head>
	<link rel="icon" href="/favicon.png" sizes="300x300" />
	<link rel="apple-touch-icon" href="/favicon.png" />
	<link rel="canonical" href={canonical} />
	<link rel="alternate" type="application/rss+xml" title="Brixel RSS" href="/rss.xml" />
	<meta property="og:site_name" content="Brixel | Hackerspace Hasselt" />
	<meta property="og:locale" content="nl_BE" />
</svelte:head>

<a
	href="#main"
	class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md
		focus:bg-accent focus:px-4 focus:py-2 focus:font-medium focus:text-accent-contrast"
>
	Spring naar inhoud
</a>

<div class="flex min-h-screen flex-col bg-bg font-sans text-text">
	<Header />
	<main id="main" class="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
		{@render children()}
	</main>
	<Footer />
</div>
