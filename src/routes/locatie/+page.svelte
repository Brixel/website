<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Authoritative coordinates come from the markdown frontmatter (matches
	// the SpaceAPI endpoint / old map markers).
	const bbox = $derived(
		[
			data.locatie.lon - 0.008,
			data.locatie.lat - 0.005,
			data.locatie.lon + 0.008,
			data.locatie.lat + 0.005
		]
			.map((n) => n.toFixed(4))
			.join('%2C')
	);
	const mapEmbed = $derived(
		`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${data.locatie.lat}%2C${data.locatie.lon}`
	);

	// Let visitors pick their own navigation app instead of forcing Google.
	const routeProviders = [
		{
			label: 'Google Maps',
			url: (lat: number, lon: number) =>
				`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`
		},
		{
			label: 'Apple Kaarten',
			url: (lat: number, lon: number) => `https://maps.apple.com/?daddr=${lat},${lon}`
		},
		{
			label: 'Waze',
			url: (lat: number, lon: number) => `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`
		},
		{
			label: 'OpenStreetMap',
			url: (lat: number, lon: number) =>
				`https://www.openstreetmap.org/directions?route=%3B${lat}%2C${lon}`
		}
	];
</script>

{#snippet routeLinks(lat: number, lon: number, label: string)}
	<ul class="flex flex-wrap gap-2" aria-label={label}>
		{#each routeProviders as provider (provider.label)}
			<li>
				<a
					href={provider.url(lat, lon)}
					class="inline-block rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-text"
				>
					{provider.label}
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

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
	<meta property="og:url" content="https://www.brixel.be/{data.page.slug}" />
	{#if data.page.ogImage}
		<meta property="og:image" content="https://www.brixel.be{data.page.ogImage}" />
	{/if}
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/{data.page.slug}</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">{data.page.title}</h1>
	<!-- Intro paragraph lives in content/pages/locatie/page.md (the body). -->
	<div
		class="mt-2 max-w-2xl text-muted [&_a]:underline [&_a]:decoration-border [&_a]:hover:text-text"
	>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html data.page.html}
	</div>
</header>

<div class="overflow-hidden rounded-lg border border-border">
	<iframe
		title="Kaart: locatie van hackerspace Brixel"
		src={mapEmbed}
		class="h-80 w-full border-0 sm:h-96"
		loading="lazy"
	></iframe>
</div>

<section class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Adres en coördinaten">
	<div class="rounded-lg border border-border bg-surface p-5">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Adres</h2>
		<address class="mt-2 text-sm not-italic">
			{#each data.locatie.address as line (line)}
				{line}<br />
			{/each}
		</address>
		<p class="mt-3 text-sm text-muted">{data.locatie.firstVisit}</p>
		<h3 class="mt-4 text-sm font-medium">Route plannen</h3>
		<div class="mt-2">
			{@render routeLinks(data.locatie.lat, data.locatie.lon, 'Route plannen naar Brixel')}
		</div>
	</div>

	<div class="rounded-lg border border-border bg-surface p-5">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Coördinaten</h2>
		<dl class="mt-2 space-y-2 text-sm">
			<div>
				<dt class="text-muted">GPS</dt>
				<dd class="font-mono">{data.locatie.lat.toFixed(7)}, {data.locatie.lon.toFixed(7)}</dd>
			</div>
			<div>
				<dt class="text-muted">what3words</dt>
				<dd>
					<a
						href={data.locatie.w3w.url}
						class="font-mono underline decoration-border hover:text-text"
					>
						{data.locatie.w3w.label}
					</a>
				</dd>
			</div>
			<div>
				<dt class="text-muted">Pluscode</dt>
				<dd>
					<a
						href={data.locatie.pluscode.url}
						class="font-mono underline decoration-border hover:text-text"
					>
						{data.locatie.pluscode.label}
					</a>
				</dd>
			</div>
		</dl>
	</div>

	<div class="rounded-lg border border-border bg-surface p-5">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Parking</h2>
		<ul class="mt-2 space-y-3 text-sm">
			{#each data.locatie.parking as spot (spot.name)}
				<li>
					<p class="font-medium">{spot.name}</p>
					<p class="mt-1 text-muted">{spot.note}</p>
					<div class="mt-2">
						{@render routeLinks(spot.lat, spot.lon, `Route plannen naar ${spot.name}`)}
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="mt-10" aria-label="Met het openbaar vervoer">
	<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Met het openbaar vervoer</h2>
	<div class="mt-3 grid gap-4 sm:grid-cols-2">
		<div class="rounded-lg border border-border bg-surface p-5">
			<h3 class="font-display font-bold">Trein</h3>
			<p class="mt-1 text-sm text-muted">
				<a href={data.locatie.train.url} class="underline decoration-border hover:text-text">
					{data.locatie.train.name}
				</a>
				{data.locatie.train.note}
			</p>
		</div>
		<div class="rounded-lg border border-border bg-surface p-5">
			<h3 class="font-display font-bold">Bus</h3>
			<ul class="mt-2 space-y-3 text-sm">
				{#each data.busStops as stop (stop.name)}
					<li>
						<a href={stop.url} class="font-medium underline decoration-border hover:text-text">
							{stop.name}
						</a>
						<span class="text-muted"> · {stop.distance} m</span>
						<ul class="mt-1.5 flex flex-wrap gap-1.5" aria-label="Lijnen aan {stop.name}">
							{#each stop.lines as line (`${line.number} ${line.description}`)}
								<li class="rounded border border-border px-1.5 py-0.5 text-xs text-muted">
									<span class="font-mono font-semibold text-text">{line.number}</span>
									{line.description}
								</li>
							{/each}
						</ul>
					</li>
				{/each}
			</ul>
			<p class="mt-4 text-xs text-muted">
				Bron: <a href="https://data.delijn.be" class="underline decoration-border hover:text-text">
					De Lijn open data
				</a>, bijgewerkt bij elke build.
			</p>
		</div>
	</div>

	<details class="mt-4 rounded-lg border border-border bg-surface px-5 py-4">
		<summary class="cursor-pointer font-display font-semibold">
			Alternatieve vervoersmiddelen
		</summary>
		<dl class="mt-3 space-y-4 text-sm">
			{#each data.locatie.funTransport as mode (mode.title)}
				<div>
					<dt class="font-medium">{mode.title}</dt>
					<dd class="mt-0.5 text-muted">{mode.body}</dd>
				</div>
			{/each}
		</dl>
	</details>
</section>

<section class="mt-10" aria-label="Beschikbaar materiaal">
	<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Beschikbaar materiaal</h2>
	<div class="mt-3 grid gap-6 lg:grid-cols-2">
		<ul class="list-disc space-y-1.5 rounded-lg border border-border bg-surface p-5 pl-8 text-sm">
			{#each data.locatie.materiaal as item (item)}
				<li>{item}</li>
			{/each}
		</ul>
		<img
			src={data.locatie.photo.src}
			alt={data.locatie.photo.alt}
			class="h-full w-full rounded-lg border border-border object-cover"
			loading="lazy"
		/>
	</div>
</section>

<section class="mt-10" id="food" aria-label="Food in da hood">
	<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Food in da hood</h2>
	<div class="mt-3 rounded-lg border border-border bg-surface p-5">
		<ul class="list-disc space-y-1.5 pl-5 text-sm">
			{#each data.locatie.food.intro as line (line)}
				<li>{line}</li>
			{/each}
		</ul>
		<details class="mt-4">
			<summary class="cursor-pointer font-display font-semibold"> Take-out in de buurt </summary>
			<div class="mt-4 space-y-6">
				{#each data.locatie.food.takeout as group (group.title)}
					<div>
						<h3 class="font-mono text-xs tracking-widest text-muted uppercase">{group.title}</h3>
						<ul class="mt-2 grid gap-3 sm:grid-cols-2">
							{#each group.places as place (place.name)}
								<li class="rounded-md border border-border p-4 text-sm">
									<p class="font-medium">{place.name}</p>
									{#if place.type}
										<p class="text-muted">{place.type}</p>
									{/if}
									<p class="mt-2">
										<a href={place.url} class="underline decoration-border hover:text-text">
											{place.address}
										</a>
										{#if place.distance}
											<span class="text-muted"> · {place.distance}</span>
										{/if}
									</p>
									{#if place.phone || place.website}
										<p class="mt-1 text-muted">
											{#if place.phone}
												<a
													href="tel:+32{place.phone.replace(/\D/g, '').slice(1)}"
													class="underline decoration-border hover:text-text"
												>
													{place.phone}
												</a>
											{/if}
											{#if place.phone && place.website}
												<span aria-hidden="true"> · </span>
											{/if}
											{#if place.website}
												<a href={place.website} class="underline decoration-border hover:text-text">
													website
												</a>
											{/if}
										</p>
									{/if}
									{#if place.note}
										<p class="mt-1 text-muted">{place.note}</p>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</details>
	</div>
</section>
