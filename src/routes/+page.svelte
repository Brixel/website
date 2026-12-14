<script lang="ts">
	import PostCard from '#lib/components/PostCard.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dateFmt = new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' });
</script>

<svelte:head>
	<title>Brixel — Hackerspace Hasselt</title>
	<meta
		name="description"
		content="Brixel is de hackerspace van Hasselt: elke dinsdag en vrijdag open vanaf 19:00 in Spalbeek. Kom langs, maak, leer en experimenteer met ons."
	/>
	<meta property="og:title" content="Brixel — Hackerspace Hasselt" />
	<meta
		property="og:description"
		content="Brixel is de hackerspace van Hasselt: elke dinsdag en vrijdag open vanaf 19:00 in Spalbeek."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://www.brixel.be/" />
	<meta property="og:image" content="https://www.brixel.be/media/shared/logo.png" />
	<meta name="twitter:card" content="summary" />
	<script type="application/ld+json">
{JSON.stringify(
		{
			'@context': 'https://schema.org',
			'@type': 'Organization',
			name: 'Brixel',
			alternateName: 'Hackerspace Hasselt',
			url: 'https://www.brixel.be/',
			logo: 'https://www.brixel.be/media/shared/logo.png',
			email: 'info@brixel.be',
			address: {
				'@type': 'PostalAddress',
				streetAddress: 'Spalbeekstraat 34',
				postalCode: '3510',
				addressLocality: 'Spalbeek (Hasselt)',
				addressCountry: 'BE'
			},
			sameAs: [
				'https://facebook.com/Brixel.Hasselt',
				'https://www.instagram.com/brixel/',
				'https://mastodon.social/@brixel',
				'https://x.com/hs_hasselt',
				'https://www.youtube.com/@brixel3510',
				'https://github.com/Brixel',
				'https://www.meetup.com/brixel-hasselt/'
			]
		},
		null,
		2
	)}
	</script>
</svelte:head>

<section class="text-center">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">
		Hackerspace Hasselt — Spalbeek
	</p>
	<h1 class="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
		<span class="text-accent">~/</span>Brixel<span
			class="animate-blink text-accent"
			aria-hidden="true"
		>
			_
		</span>
	</h1>
	<p class="mx-auto mt-4 max-w-2xl text-lg text-muted">
		Een plek waar makers samenkomen: elektronica, 3D-printen, lasercutting, haken, coderen — en
		alles daartussen. Iedereen is welkom.
	</p>
	<div class="mt-6 flex flex-wrap items-center justify-center gap-3">
		<StatusBadge />
		<a
			href="/lid-worden/"
			class="rounded-md bg-accent px-4 py-2 font-medium text-accent-contrast transition-opacity hover:opacity-90"
		>
			Kom langs op een open avond
		</a>
		<a
			href="/posts/"
			class="rounded-md border border-border px-4 py-2 font-medium transition-colors hover:bg-surface-alt"
		>
			Lees het nieuws
		</a>
	</div>
</section>

<section class="mt-14">
	<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Nieuw hier?</h2>
	<div class="mt-3 grid gap-4 sm:grid-cols-3">
		<a
			href="/locatie/"
			class="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent"
		>
			<p class="font-display font-bold">Waar?</p>
			<p class="mt-1 text-sm text-muted">Spalbeekstraat 34, Spalbeek. Ingang aan de achterkant.</p>
		</a>
		<a
			href="/events/"
			class="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent"
		>
			<p class="font-display font-bold">Wanneer?</p>
			<p class="mt-1 text-sm text-muted">
				Elke dinsdag en vrijdag vanaf 19:00. Events op de agenda.
			</p>
		</a>
		<a
			href="/lid-worden/"
			class="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent"
		>
			<p class="font-display font-bold">Lid worden?</p>
			<p class="mt-1 text-sm text-muted">
				€15/maand, €10 voor studenten. Maar proberen mag gratis.
			</p>
		</a>
	</div>
</section>

{#if data.projects.length}
	<section class="mt-14">
		<div class="flex items-baseline justify-between">
			<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Laatste projecten</h2>
			<a href="/projecten/" class="text-sm text-muted underline decoration-border hover:text-text">
				alle projecten &raquo;
			</a>
		</div>
		<div class="mt-3 grid gap-4 sm:grid-cols-3">
			{#each data.projects as post (post.slug)}
				<PostCard {post} image={post.image} />
			{/each}
		</div>
	</section>
{/if}

<section class="mt-14">
	<div class="flex items-baseline justify-between">
		<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Nieuws</h2>
		<a href="/posts/" class="text-sm text-muted underline decoration-border hover:text-text">
			alle {data.total} berichten &raquo;
		</a>
	</div>
	<div class="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.recent as post (post.slug)}
			<PostCard {post} image={post.image} />
		{/each}
	</div>
</section>

<section class="mt-14">
	<h2 class="font-mono text-xs tracking-widest text-muted uppercase">Veelgestelde vragen</h2>
	<div class="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
		<details class="group px-5 py-4" open>
			<summary
				class="cursor-pointer list-none font-display font-semibold group-open:text-accent
					marker:content-none"
			>
				<span class="mr-2 font-mono text-accent" aria-hidden="true">&gt;</span>Wat is een
				hackerspace?
			</summary>
			<div class="prose prose-sm mt-3 max-w-none text-muted">
				<p>
					Het is een locatie waar gelijkgestemden kunnen samenwerken aan projecten. Vaak zijn dit
					electronica, informatica of gewoon kunstzinnige experimenten. Al dit experimenteren, of
					liever gezegd, hacken heeft maar één doel: de hackerspace upgraden tot een plaats die
					inspireert om nog leukere dingen te maken. Een locatie is 1 kant van het verhaal, aan de
					andere kant zijn er de leden en bezoekers, de échte bron van ideeën en kennis.
				</p>
				<p>
					Kijk ook zeker eens
					<a href="https://www.youtube.com/watch?v=SLK3wvNo82Q">
						de reportage die terzake (vrt) maakte in 2014
					</a>
					of
					<a href="https://www.youtube.com/watch?v=HJy-Y4nok3g">
						deze uitleg in het engels van LiveOverflow
					</a>.
				</p>
			</div>
		</details>
		<details class="group px-5 py-4">
			<summary
				class="cursor-pointer list-none font-display font-semibold group-open:text-accent
					marker:content-none"
			>
				<span class="mr-2 font-mono text-accent" aria-hidden="true">&gt;</span>Voor wie is de
				hackerspace?
			</summary>
			<div class="prose prose-sm mt-3 max-w-none text-muted">
				<p>
					Iedereen is welkom! Heb je een vraag? Een idee? Wil je de sfeer eens komen opsnuifen? Kom
					gerust langs!
				</p>
			</div>
		</details>
		<details class="group px-5 py-4">
			<summary
				class="cursor-pointer list-none font-display font-semibold group-open:text-accent
					marker:content-none"
			>
				<span class="mr-2 font-mono text-accent" aria-hidden="true">&gt;</span>Wanneer is de
				hackerspace open?
			</summary>
			<div class="prose prose-sm mt-3 max-w-none text-muted">
				<p>
					Momenteel komen we elke dinsdag en vrijdag samen in
					<a href="/locatie/">ons lokaal</a>
					vanaf 19:00 uur.
					<strong>
						Om zeker te zijn dat je niet voor een gesloten deur komt te staan, check zeker onze
						<a href="/events/">Events</a>
						pagina om te controleren of we effectief open zullen zijn.
					</strong>
					Andere events worden aangekondigd op onze
					<a href="/slack/">Slack</a>
					en zijn ook terug te vinden op de
					<a href="/events/">Events</a>
					pagina.
				</p>
			</div>
		</details>
		<details class="group px-5 py-4">
			<summary
				class="cursor-pointer list-none font-display font-semibold group-open:text-accent
					marker:content-none"
			>
				<span class="mr-2 font-mono text-accent" aria-hidden="true">&gt;</span>Organiseren jullie
				ook andere evenementen?
			</summary>
			<div class="prose prose-sm mt-3 max-w-none text-muted">
				<p>
					Zeker! Zo nu en dan organiseren we eens een Workshopdag, of een hack-the-space.
					Occasioneel doen we ook eens een LAN-party of bezoeken we een andere space of interessant
					evenement zoals Fri3d Camp of een makerfaire. Meer info over komende evenementen vind je
					<a href="/events/">hier</a>. In september houden we onze jaarlijkse
					<a href="/opendeurdag/">Opendeurdag</a>.
				</p>
			</div>
		</details>
		<details class="group px-5 py-4">
			<summary
				class="cursor-pointer list-none font-display font-semibold group-open:text-accent
					marker:content-none"
			>
				<span class="mr-2 font-mono text-accent" aria-hidden="true">&gt;</span>Kom kennis maken!
			</summary>
			<div class="prose prose-sm mt-3 max-w-none text-muted">
				<p>
					Zin om kennis te maken met Brixel? Super! Elke dinsdag en vrijdag kan je 's avonds zomaar
					binnenwandelen en kennis maken met de hackerspace. De ingang is aan de achterkant van het
					gebouw, waar er ook parkeerplaats is voorzien. Kom gerust binnen!
				</p>
				<p>
					Als je een laptop wil gebruiken kan je gebruik maken van onze WiFi netwerk. De naam en
					wachtwoord voor de wifi vind je op het prikbord naast de ingang. Iets drinken is ook
					altijd een mogelijkheid. Er is altijd wel een assortiment frisdranken, bier en chips te
					verkrijgen. Indien er een
					<a href="/meme-kitchen/">meme-kitchen event</a>
					gepland is, kan je ook inschrijven om mee te eten. In de keuken is het huiselijk en gezellig.
				</p>
				<p>
					<em>
						check eerst even op de <a href="/events/">evenementen pagina</a> of we effectief open zijn
					</em>
				</p>
			</div>
		</details>
	</div>
</section>
