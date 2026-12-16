<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Categorie: {data.slug} | Brixel</title>
	<meta name="description" content="Alle berichten in de categorie '{data.slug}'." />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/category/{data.slug}</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight capitalize">{data.slug}</h1>
	<p class="mt-2 text-muted">{data.posts.length} berichten in deze categorie.</p>
</header>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
	{#each data.posts as post (post.slug)}
		<PostCard {post} image={post.image} />
	{/each}
</div>
