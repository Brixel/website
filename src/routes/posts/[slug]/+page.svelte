<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const dateFmt = new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' });
</script>

<svelte:head>
	<title>{data.post.title} | Brixel</title>
	{#if data.post.description}
		<meta name="description" content={data.post.description} />
	{/if}
	<meta property="og:title" content={data.post.title} />
	{#if data.post.description}
		<meta property="og:description" content={data.post.description} />
	{/if}
	<meta property="og:type" content="article" />
	<meta property="og:url" content="https://www.brixel.be/posts/{data.post.slug}/" />
	{#if data.post.ogImage}
		<meta property="og:image" content="https://www.brixel.be{data.post.ogImage}" />
	{/if}
	<meta name="twitter:card" content={data.post.ogImage ? 'summary_large_image' : 'summary'} />
	<meta name="article:published_time" content={new Date(data.post.date).toISOString()} />
	<script type="application/ld+json">
{JSON.stringify(
		{
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: data.post.title,
			url: `https://www.brixel.be/posts/${data.post.slug}/`,
			datePublished: new Date(data.post.date).toISOString(),
			...(data.post.updated
				? { dateModified: new Date(data.post.updated).toISOString() }
				: {}),
			...(data.post.author ? { author: { '@type': 'Person', name: data.post.author } } : {}),
			...(data.post.description ? { description: data.post.description } : {}),
			...(data.post.ogImage ? { image: `https://www.brixel.be${data.post.ogImage}` } : {}),
			publisher: { '@type': 'Organization', name: 'Brixel', url: 'https://www.brixel.be/' },
			inLanguage: 'nl-BE',
			mainEntityOfPage: `https://www.brixel.be/posts/${data.post.slug}/`
		},
		null,
		2
	)}
	</script>
</svelte:head>

<article class="mx-auto max-w-5xl">
	<header class="mb-8 flex items-start gap-4 sm:gap-6">
		<div class="min-w-0 flex-1">
			<div class="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
				<time datetime={data.post.date}>{dateFmt.format(new Date(data.post.date))}</time>
				{#if data.post.author}
					<span aria-hidden="true">·</span>
					<span>door {data.post.author}</span>
				{/if}
			</div>
			<h1 class="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
				{data.post.title}
			</h1>
			{#if data.post.categories.length}
				<div class="mt-3 flex flex-wrap gap-2">
					{#each data.post.categories as cat (cat)}
						<a
							href="/category/{cat}/"
							class="rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-muted
								transition-colors hover:border-accent hover:text-text"
						>
							{cat}
						</a>
					{/each}
				</div>
			{/if}
		</div>
		{#if data.post.ogImage}
			<!-- Migrated featured images are often ~225px wide; keep the preview near that size. -->
			<img
				src={data.post.ogImage}
				alt=""
				aria-hidden="true"
				decoding="async"
				class="max-h-64 w-32 shrink-0 rounded-lg border border-border object-cover sm:w-52"
			/>
		{/if}
	</header>

	<div class="prose prose-lg max-w-none">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html data.post.html}
	</div>
</article>
