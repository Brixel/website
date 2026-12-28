<script lang="ts">
	import './layout.css';
	import '@fontsource-variable/space-grotesk';
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import ImageLightbox from '#lib/components/ImageLightbox.svelte';
	import { page } from '$app/state';
	import { SITE_ORIGIN } from '$app/env/public';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Canonical URLs have no trailing slash (except the homepage itself).
	const canonical = $derived(`${SITE_ORIGIN}${page.url.pathname.replace(/(.)\/+$/, '$1')}`);

	// Pages pass their image as data.page.ogImage / data.post.ogImage; everything
	// else (home, listings, search, ...) gets the logo.
	const ogImage = $derived.by(() => {
		const data = page.data as {
			page?: { ogImage?: string | null };
			post?: { ogImage?: string | null };
		};
		return data.post?.ogImage ?? data.page?.ogImage ?? null;
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.png" sizes="300x300" />
	<link rel="apple-touch-icon" href="/favicon.png" />
	<link rel="canonical" href={canonical} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{SITE_ORIGIN}{ogImage ?? '/logo.png'}" />
	<meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'} />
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
	<main id="main" class="mx-auto w-full max-w-5xl flex-1 px-4 py-10 wrap-break-word">
		{@render children()}
	</main>
	<Footer />
</div>
<ImageLightbox />
