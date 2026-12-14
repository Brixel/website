<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Nieuws (pagina {data.page}) — Brixel</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/posts</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Nieuws</h1>
	<p class="mt-2 text-muted">Pagina {data.page} van {data.pages}.</p>
</header>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
	{#each data.posts as post (post.slug)}
		<PostCard {post} image={post.image} />
	{/each}
</div>

<Pagination page={data.page} pages={data.pages} />
