<script lang="ts">
	const socials = [
		{ href: 'https://facebook.com/Brixel.Hasselt', label: 'Facebook' },
		{ href: 'https://www.instagram.com/brixel/', label: 'Instagram' },
		{ href: 'https://mastodon.social/@brixel', label: 'Mastodon' },
		{ href: 'https://x.com/hs_hasselt', label: 'X' },
		{ href: 'https://www.youtube.com/@hackerspace-brixel', label: 'YouTube' },
		{ href: 'https://github.com/Brixel', label: 'GitHub' },
		{ href: 'https://bsky.app/profile/brixel.be', label: 'Bluesky' },
		{ href: '/slack', label: 'Slack' }
	];
</script>

<footer class="mt-16 border-t border-border bg-surface">
	<div class="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
		<div>
			<p class="font-display text-lg font-bold">Brixel</p>
			<p class="mt-2 text-sm text-muted">Hackerspace Hasselt</p>
			<p class="mt-1 text-sm text-muted">Brixel VZW</p>
		</div>
		<div>
			<p class="font-mono text-xs tracking-wider text-muted uppercase">Adres</p>
			<address class="mt-2 text-sm not-italic">
				Spalbeekstraat 34<br />
				3510 Spalbeek (Hasselt)<br />
				België
			</address>
		</div>
		<div>
			<p class="font-mono text-xs tracking-wider text-muted uppercase">Open avond</p>
			<p class="mt-2 text-sm">
				Dinsdag &amp; vrijdag<br />
				vanaf 19:00
			</p>
			<p class="mt-2 text-sm text-muted">
				<a href="/lid-worden" class="underline decoration-border hover:text-text">Lid worden</a>:
				€15/maand (€10 studenten)
			</p>
		</div>
		<div>
			<p class="font-mono text-xs tracking-wider text-muted uppercase">Contact</p>
			<p class="mt-2 text-sm">
				<a href="mailto:info@brixel.be" class="underline decoration-border hover:text-text">
					info@brixel.be
				</a>
			</p>
			<p class="mt-2 text-sm text-muted">IBAN BE57 6718 0737 5935</p>
			<ul class="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
				{#each socials as social (social.href)}
					<li>
						<a href={social.href} class="underline decoration-border hover:text-text">
							{social.label}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>
	<div class="border-t border-border">
		<div
			class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 font-mono text-xs text-muted"
		>
			<span>© {new Date().getFullYear()} Brixel VZW</span>
			<a href="/statuten" class="hover:text-text">Statuten</a>
			<a href="/huisregels" class="hover:text-text">Huisregels</a>
			<a href="/cookie-policy" class="hover:text-text">Cookiebeleid</a>
			<!-- A file, not a page: the client router would treat /rss.xml as a [slug] page and 404. -->
			<a href="/rss.xml" data-sveltekit-reload class="hover:text-text">RSS</a>
		</div>
	</div>
</footer>
