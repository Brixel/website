<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Foto's — Brixel</title>
	<meta
		name="description"
		content="Foto's van onze space en van evenementen, verzameld uit al onze projectverslagen."
	/>
	<meta property="og:title" content="Foto's — Brixel" />
	<meta
		property="og:description"
		content="Foto's van onze space en van evenementen, verzameld uit al onze projectverslagen."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/fotos/" />
	{#if data.images[0]}
		<meta property="og:image" content="https://www.brixel.be{data.images[0].src}" />
	{/if}
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/fotos</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Foto's</h1>
	<p class="mt-2 text-muted">
		Foto's van onze space en van evenementen, verzameld uit al onze projectverslagen. Klik op een
		foto om naar het bijhorende bericht te gaan.
	</p>
</header>

{#each data.years as year (year)}
	<section class="mt-10">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">{year}</h2>
		<div class="mt-3 columns-2 gap-4 sm:columns-3 lg:columns-4">
			{#each data.images.filter((i) => i.date.startsWith(year)) as image (image.src)}
				<a
					href={image.link}
					class="mb-4 block break-inside-avoid rounded-lg border border-border
						bg-surface transition-colors hover:border-accent"
					title={image.title}
				>
					<img src={image.src} alt={image.title} loading="lazy" class="w-full rounded-lg" />
				</a>
			{/each}
		</div>
	</section>
{/each}
