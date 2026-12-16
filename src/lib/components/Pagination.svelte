<script lang="ts">
	let { page, pages }: { page: number; pages: number } = $props();
</script>

{#if pages > 1}
	<nav class="mt-10 flex items-center justify-between font-mono text-sm" aria-label="Paginering">
		{#if page > 1}
			<a
				href={page === 2 ? '/posts/' : `/posts/?page=${page - 1}`}
				class="rounded-md border border-border px-3 py-1.5 hover:bg-surface-alt"
			>
				&laquo; nieuwer
			</a>
		{:else}
			<span class="cursor-not-allowed opacity-40">&laquo; nieuwer</span>
		{/if}
		<span class="text-muted">pagina {page} / {pages}</span>
		{#if page < pages}
			<a
				href="/posts/?page={page + 1}"
				class="rounded-md border border-border px-3 py-1.5 hover:bg-surface-alt"
			>
				ouder &raquo;
			</a>
		{:else}
			<span class="cursor-not-allowed opacity-40">ouder &raquo;</span>
		{/if}
	</nav>
{/if}
