<script lang="ts">
	// Authoritative coordinates: the SpaceAPI endpoint (matches the old map markers).
	const LAT = 50.951;
	const LON = 5.2306;

	const bbox = [LON - 0.008, LAT - 0.005, LON + 0.008, LAT + 0.005]
		.map((n) => n.toFixed(4))
		.join('%2C');
	const mapEmbed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${LAT}%2C${LON}`;

	const directions = (lat: number, lon: number) =>
		`https://maps.google.com/maps?daddr=${lat},${lon}`;

	const parking = [
		{
			name: 'Parking Brixel HQ',
			lat: 50.951085,
			lon: 5.230809,
			note: 'Parking op het terrein van Brixel. Plaats voor ongeveer 10-14 auto\u2019s. Kan druk zijn bij start en einde van de school. Wordt ook gebruikt door de buren.'
		},
		{
			name: 'Parking school de Sprankel',
			lat: 50.952081,
			lon: 5.231906,
			note: 'Parking aan de school. Met de auto richting het noorden, en dan een smal straatje in. Voetpad \u2019t Geheugenlaantje loopt tot aan de space.'
		}
	];

	const busStops = [
		{
			name: 'Spalbeek Centrum',
			id: 403317,
			href: 'https://www.delijn.be/nl/haltes/halte/403317/Spalbeek_Centrum',
			bussen: '35c, 91, 414, H21'
		},
		{
			name: 'Spalbeek Kerk',
			id: 407593,
			href: 'https://www.delijn.be/nl/haltes/halte/407593/Spalbeek_Kerk',
			bussen: 'H12, H21'
		},
		{
			name: 'Spalbeek Spalbeekstraat',
			id: 403322,
			href: 'https://www.delijn.be/nl/haltes/halte/403322/Spalbeek_Spalbeekstraat',
			bussen: '35c, 299'
		}
	];

	const funTransport = [
		{
			title: 'Boot',
			body: 'Aanmeren in de sportjachthaven van Hasselt, daarna met de bus via het station van Hasselt.'
		},
		{
			title: 'Vliegtuig (commercie\u00ebl)',
			body: 'Via de luchthavens van Zaventem, Charleroi of Maastricht, daarna met het openbaar vervoer tot Hasselt station en de bus richting Spalbeek.'
		},
		{
			title: 'Vliegtuig (priv\u00e9)',
			body: 'Land op het sportvliegveld van Kiewit, dan met het openbaar vervoer naar station Hasselt en de bus verder.'
		},
		{
			title: 'Raket, vliegende taxi of drone',
			body: 'Brixel beschikt helaas nog niet over een landingsplatform voor deze vervoersmiddelen.'
		},
		{
			title: 'Teleportatie',
			body: 'Na een recent ongeluk met een verkeerd gelopen teleportatie is rechtstreeks binnen teleporteren verboden. Kom veilig aan op het dak, let op de schouw en roep even zodat we een ladder kunnen halen.'
		}
	];

	const materiaal = [
		'Ongeveer 20 werkplekken met stroom en netwerk, projector en projectiescherm',
		'Handgereedschap: schroevendraaiers, tangen, zagen, vijlen, ...',
		'Elektrisch gereedschap: schroefmachine, boormachine, wipzaag, hete lijmpistool, schuurmachine, multi-tool',
		'Soldeerhoek: soldeerbout, desoldeerbout, mantis-microscoop, oscilloscoop, multimeter, labovoeding en componenten',
		'Werkplaats voor hout/metaal en verven: afkortzaag, lintzaag, tafelzaag, kolomboormachine, 2 werkbanken',
		'Relaxarea met sofa\u2019s en TV',
		'Kleine keuken (4 kookplaten, oven, microgolfoven)',
		'3D-printerhoek met 3 printers en een assortiment filament',
		'Varia: printplaten etsen, belichtingsbak, lockpickset en assortiment sloten'
	];
</script>

<svelte:head>
	<title>Locatie — Brixel</title>
	<meta
		name="description"
		content="Hackerspace Brixel ligt op de Spalbeekstraat 34 in Spalbeek (Hasselt). De ingang bevindt zich aan de achterzijde van het gebouw."
	/>
	<meta property="og:title" content="Locatie — Brixel" />
	<meta
		property="og:description"
		content="Hackerspace Brixel ligt op de Spalbeekstraat 34 in Spalbeek (Hasselt). De ingang bevindt zich aan de achterzijde van het gebouw."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/locatie/" />
	<meta
		property="og:image"
		content="https://www.brixel.be/media/pages/locatie/DSC_0116-scaled.jpg"
	/>
</svelte:head>

<header class="mb-8">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/locatie</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">Locatie</h1>
	<p class="mt-2 max-w-2xl text-muted">
		Hackerspace Brixel is gelegen op de Spalbeekstraat 34 in
		<a
			href="https://nl.wikipedia.org/wiki/Spalbeek"
			class="underline decoration-border hover:text-text"
		>
			Spalbeek
		</a>
		(<a
			href="https://nl.wikipedia.org/wiki/Hasselt_(Belgi%C3%AB)"
			class="underline decoration-border hover:text-text"
		>
			Hasselt
		</a>). De ingang bevindt zich aan de achterzijde van het gebouw.
	</p>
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
			Spalbeekstraat 34<br />
			3510 Spalbeek (Hasselt)<br />
			België
		</address>
		<p class="mt-3 text-sm text-muted">
			Eerste keer? De deur aan de achterkant is open tijdens open avonden. Loop links de gang in en
			je komt in het meest gebruikte lokaal.
		</p>
		<a
			href={directions(LAT, LON)}
			class="mt-4 inline-block rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
		>
			Route plannen
		</a>
	</div>

	<div class="rounded-lg border border-border bg-surface p-5">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Coördinaten</h2>
		<dl class="mt-2 space-y-2 text-sm">
			<div>
				<dt class="text-muted">GPS</dt>
				<dd class="font-mono">{LAT.toFixed(7)}, {LON.toFixed(7)}</dd>
			</div>
			<div>
				<dt class="text-muted">what3words</dt>
				<dd>
					<a
						href="https://what3words.com/welders.unlock.sealable"
						class="font-mono underline decoration-border hover:text-text"
					>
						///welders.unlock.sealable
					</a>
				</dd>
			</div>
			<div>
				<dt class="text-muted">Pluscode</dt>
				<dd>
					<a
						href="https://www.google.com/maps/place/X62J%2BC7,+Hasselt"
						class="font-mono underline decoration-border hover:text-text"
					>
						X62J+C7 Hasselt
					</a>
				</dd>
			</div>
		</dl>
	</div>

	<div class="rounded-lg border border-border bg-surface p-5">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Parking</h2>
		<ul class="mt-2 space-y-3 text-sm">
			{#each parking as spot (spot.name)}
				<li>
					<a
						href={directions(spot.lat, spot.lon)}
						class="font-medium underline decoration-border hover:text-text"
					>
						{spot.name}
					</a>
					<p class="mt-1 text-muted">{spot.note}</p>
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
				<a
					href="https://www.belgianrail.be/nl/stations-en-trein/zoek-een-station/3/hasselt.aspx"
					class="underline decoration-border hover:text-text"
				>
					Station Hasselt
				</a> is het dichtstbijzijnde station. Van daaruit reis je makkelijk verder met de bus.
			</p>
		</div>
		<div class="rounded-lg border border-border bg-surface p-5">
			<h3 class="font-display font-bold">Bus</h3>
			<ul class="mt-1 space-y-2 text-sm">
				{#each busStops as stop (stop.id)}
					<li>
						<a href={stop.href} class="font-medium underline decoration-border hover:text-text">
							{stop.name}
						</a>
						<span class="text-muted"> — lijnen {stop.bussen}</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>

	<details class="mt-4 rounded-lg border border-border bg-surface px-5 py-4">
		<summary class="cursor-pointer font-display font-semibold">
			Alternatieve vervoersmiddelen
		</summary>
		<dl class="mt-3 space-y-4 text-sm">
			{#each funTransport as mode (mode.title)}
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
			{#each materiaal as item (item)}
				<li>{item}</li>
			{/each}
		</ul>
		<img
			src="/media/pages/locatie/DSC_0116-scaled.jpg"
			alt="Binnenkant van de ruimte van hackerspace Brixel"
			class="h-full w-full rounded-lg border border-border object-cover"
			loading="lazy"
		/>
	</div>
</section>
