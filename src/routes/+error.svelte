<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status === 404 ? '404' : 'Fout'} | Brixel</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="py-16 text-center">
	<p class="font-mono text-sm text-accent">brixel@www:~$</p>
	<h1 class="mt-3 font-display text-6xl font-bold tracking-tight">
		{page.status === 404 ? '404' : page.status}
	</h1>
	<p class="mt-4 text-muted">
		{#if page.status === 404}
			Deze pagina bestaat niet (meer). Misschien vind je wat je zoekt op de{' '}
			<a href="/posts/" class="underline decoration-border hover:text-text">nieuwspagina</a> of op
			de{' '}
			<a href="/" class="underline decoration-border hover:text-text">homepage</a>.
		{:else}
			Er ging iets mis. Probeer het nog eens, of{' '}
			<a href="/" class="underline decoration-border hover:text-text">ga terug naar home</a>.
		{/if}
	</p>
</div>
