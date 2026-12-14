<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Projecten — Brixel</title>
	<meta
		name="description"
		content="Projecten waar onze leden zoal mee bezig zijn (geweest): 3D-printen, lasercutting, elektronica, haken en meer."
	/>
	<meta property="og:title" content="Projecten — Brixel" />
	<meta
		property="og:description"
		content="Projecten waar onze leden zoal mee bezig zijn (geweest): 3D-printen, lasercutting, elektronica, haken en meer."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/projecten/" />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/projecten</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Projecten</h1>
	<p class="mt-2 max-w-2xl text-muted">
		Projecten waar onze leden zoal mee bezig zijn (geweest) — van oud naar nieuw onderaan, nieuwste
		bovenaan.
	</p>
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
