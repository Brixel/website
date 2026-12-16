<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.page.title} | Brixel</title>
	{#if data.page.description}
		<meta name="description" content={data.page.description} />
	{/if}
	<meta property="og:title" content={data.page.title} />
	{#if data.page.description}
		<meta property="og:description" content={data.page.description} />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/{data.page.slug}/" />
	{#if data.page.ogImage}
		<meta property="og:image" content="https://www.brixel.be{data.page.ogImage}" />
	{/if}
</svelte:head>

<!-- Standard page width: every page spans the same max-w-5xl container as
     the header, footer, and listing pages. The prose wrapper uses max-w-none
     so Tailwind Typography's 65ch default cannot shrink it. -->
<article class="mx-auto max-w-5xl">
	<header class="mb-8">
		<p class="font-mono text-xs tracking-widest text-muted uppercase">~/{data.page.slug}</p>
		<h1 class="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
			{data.page.title}
		</h1>
	</header>
	<div class="prose prose-lg max-w-none">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html data.page.html}
	</div>
</article>
