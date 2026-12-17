<script lang="ts">
	import type { ContentMeta } from '#lib/server/content';

	let { post, image = null }: { post: ContentMeta; image?: string | null } = $props();

	const dateFmt = new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' });
</script>

<!--
	The whole card is clickable: the title link's ::after is stretched over the card
	(`relative` here + `after:absolute after:inset-0` on the link), so one real link is
	still the only focusable target for the card itself.
-->
<article
	class="relative overflow-hidden rounded-lg border border-border bg-surface transition-colors
		focus-within:border-accent hover:border-accent"
>
	{#if image}
		<img
			src={image}
			alt=""
			aria-hidden="true"
			loading="lazy"
			decoding="async"
			class="aspect-video w-full object-cover"
		/>
	{/if}
	<div class="p-5">
		<div class="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
			<time datetime={post.date}>{dateFmt.format(new Date(post.date))}</time>
			{#if post.author}
				<span aria-hidden="true">·</span>
				<span>{post.author}</span>
			{/if}
		</div>
		<h3 class="mt-2 font-display text-lg font-bold">
			<a
				href="/posts/{post.slug}"
				class="after:absolute after:inset-0 after:content-[''] hover:text-accent"
			>
				{post.title}
			</a>
		</h3>
		{#if post.description}
			<p class="mt-2 line-clamp-3 text-sm text-muted">{post.description}</p>
		{/if}
		{#if post.categories.length}
			<div class="mt-3 flex flex-wrap gap-2">
				{#each post.categories as cat (cat)}
					<a
						href="/category/{cat}"
						class="relative rounded-full border border-border px-2.5 py-0.5 font-mono text-xs
							text-muted transition-colors hover:border-accent hover:text-text"
					>
						{cat}
					</a>
				{/each}
			</div>
		{/if}
	</div>
</article>
