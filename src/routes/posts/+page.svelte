<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Nieuws — Brixel</title>
	<meta name="description" content="Alle nieuwsberichten van hackerspace Brixel." />
	<meta property="og:title" content="Nieuws — Brixel" />
	<meta property="og:description" content="Alle nieuwsberichten van hackerspace Brixel." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/posts/" />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/posts</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Nieuws</h1>
	<p class="mt-2 text-muted">
		{data.total} nieuwsberichten over events en het leven in de space. Projectverslagen staan onder
		<a href="/projecten/" class="underline decoration-border hover:text-text">Projecten</a>.
	</p>
</header>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
	{#each data.posts as post (post.slug)}
		<PostCard {post} image={post.image} />
	{/each}
</div>

<Pagination page={data.page} pages={data.pages} />
