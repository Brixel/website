<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.page.title} | Brixel</title>
	{#if data.page.description}
		<meta name="description" content={data.page.description} />
	{/if}
	<meta property="og:title" content="{data.page.title} | Brixel" />
	{#if data.page.description}
		<meta property="og:description" content={data.page.description} />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/{data.page.slug}/" />
	{#if data.page.ogImage}
		<meta property="og:image" content="https://www.brixel.be{data.page.ogImage}" />
	{/if}
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/{data.page.slug}</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">{data.page.title}</h1>
	<!-- Intro paragraph lives in content/pages/projecten/page.md (the body). -->
	<div
		class="mt-2 max-w-2xl text-muted [&_a]:underline [&_a]:decoration-border [&_a]:hover:text-text"
	>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html data.page.html}
	</div>
</header>

{#each data.years as year (year)}
	<section class="mt-10 first:mt-0">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">{year}</h2>
		<div class="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.posts.filter((p) => p.date.startsWith(year)) as post (post.slug)}
				<PostCard {post} image={post.image} />
			{/each}
		</div>
	</section>
{/each}
