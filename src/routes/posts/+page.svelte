<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import PostCard from '#lib/components/PostCard.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const PER_PAGE = 12;
	const pages = $derived(Math.max(1, Math.ceil(data.posts.length / PER_PAGE)));

	// Prerendered HTML always shows page 1 (the query string is unknown at
	// build time); only read `?page=` once running in the browser.
	let mounted = $state(false);
	onMount(() => (mounted = true));

	const current = $derived.by(() => {
		const n = Number(mounted ? page.url.searchParams.get('page') : 1);
		return Number.isInteger(n) ? Math.min(Math.max(n, 1), pages) : 1;
	});
	const visible = $derived(data.posts.slice((current - 1) * PER_PAGE, current * PER_PAGE));
</script>

<svelte:head>
	<title>{current > 1 ? `Nieuws (pagina ${current})` : 'Nieuws'} | Brixel</title>
	<meta name="description" content="Alle nieuwsberichten van hackerspace Brixel." />
	<meta property="og:title" content="Nieuws | Brixel" />
	<meta property="og:description" content="Alle nieuwsberichten van hackerspace Brixel." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/posts/" />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/posts</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Nieuws</h1>
	<p class="mt-2 text-muted">
		{data.posts.length} nieuwsberichten over events en het leven in de space. Projectverslagen staan onder
		<a href="/projecten/" class="underline decoration-border hover:text-text">Projecten</a>.
	</p>
</header>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
	{#each visible as post (post.slug)}
		<PostCard {post} image={post.image} />
	{/each}
</div>

<Pagination page={current} {pages} />
