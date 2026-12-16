<script lang="ts">
	interface SearchItem {
		title: string;
		url: string;
		description: string;
		text: string;
		categories: string[];
		date: string;
	}

	let query = $state('');
	let items = $state<SearchItem[]>([]);
	let loaded = $state(false);

	$effect(() => {
		fetch('/search-index.json')
			.then((r) => r.json() as Promise<SearchItem[]>)
			.then((data: SearchItem[]) => {
				items = data;
				loaded = true;
			})
			.catch(() => {
				loaded = true;
			});
	});

	const terms = $derived(
		query
			.toLowerCase()
			.split(/\s+/)
			.filter((t) => t.length >= 2)
	);

	const results = $derived.by(() => {
		if (terms.length === 0) return [];
		return items
			.map((item) => {
				const haystack =
					`${item.title} ${item.description} ${item.categories.join(' ')} ${item.text}`.toLowerCase();
				let score = 0;
				for (const term of terms) {
					const titleHit = item.title.toLowerCase().includes(term);
					if (!haystack.includes(term)) return { item, score: -1 };
					score += titleHit ? 10 : 1;
				}
				return { item, score };
			})
			.filter((r) => r.score >= 0)
			.sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
			.slice(0, 25);
	});

	const dateFmt = new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' });
</script>

<svelte:head>
	<title>Zoeken | Brixel</title>
	<meta name="description" content="Zoek in alle berichten en pagina's van hackerspace Brixel." />
	<meta name="robots" content="noindex" />
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/zoek</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Zoeken</h1>
</header>

<div class="mx-auto max-w-2xl">
	<label class="block">
		<span class="sr-only">Zoekterm</span>
		<div
			class="flex items-center rounded-lg border border-border bg-surface focus-within:border-accent"
		>
			<span class="pl-4 text-muted" aria-hidden="true">
				<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="11" cy="11" r="7" />
					<path d="m21 21-4.35-4.35" />
				</svg>
			</span>
			<input
				type="search"
				bind:value={query}
				placeholder="waar ben je naar op zoek?"
				class="w-full bg-transparent px-2 py-3 text-lg outline-none"
				autocomplete="off"
			/>
		</div>
	</label>

	{#if query.length > 0 && terms.length === 0}
		<p class="mt-4 text-sm text-muted">Typ minstens twee letters…</p>
	{/if}

	{#if terms.length > 0}
		<p class="mt-4 font-mono text-sm text-muted">
			{results.length}
			{results.length === 1 ? 'resultaat' : 'resultaten'}
		</p>
		<ul class="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
			{#each results as { item } (item.url)}
				<li>
					<a href={item.url} class="block px-5 py-4 transition-colors hover:bg-surface-alt">
						<div class="flex flex-wrap items-baseline gap-x-2">
							<span class="font-display font-bold">{item.title}</span>
							<span class="font-mono text-xs text-muted">{item.url}</span>
						</div>
						{#if item.description}
							<p class="mt-1 line-clamp-2 text-sm text-muted">{item.description}</p>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}

	{#if !loaded}
		<p class="mt-4 font-mono text-sm text-muted">index laden…</p>
	{/if}
</div>
