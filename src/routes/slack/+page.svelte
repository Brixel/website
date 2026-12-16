<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let host = $state<HTMLElement>();
	let token = $state('');
	let inviteUrl = $state('');
	let errorMsg = $state('');
	let busy = $state(false);

	const sitekey = $derived(data.sitekey);

	interface TurnstileApi {
		render: (
			el: HTMLElement,
			opts: {
				sitekey: string;
				theme: 'light' | 'dark' | 'auto';
				callback: (t: string) => void;
				'error-callback': () => void;
			}
		) => string;
		remove: (id: string) => void;
	}

	const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

	$effect(() => {
		if (!sitekey || !host) return;
		let cancelled = false;
		let widgetId: string | undefined;
		// The Turnstile script loads async; poll until the API is available.
		const tryRender = () => {
			if (cancelled || !host) return;
			const api = turnstile();
			if (api) {
				widgetId = api.render(host, {
					sitekey,
					// The site has no dark mode; a dark widget would clash with the page.
					theme: 'light',
					callback: (t) => (token = t),
					'error-callback': () => (errorMsg = 'Verificatie mislukt, probeer opnieuw.')
				});
			} else {
				setTimeout(tryRender, 100);
			}
		};
		tryRender();
		return () => {
			cancelled = true;
			if (widgetId) turnstile()?.remove(widgetId);
		};
	});

	async function getInvite() {
		if (!token || busy) return;
		busy = true;
		errorMsg = '';
		try {
			const res = await fetch('/slack/verify', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ token })
			});
			const body = (await res.json()) as { ok?: boolean; url?: string; error?: string };
			if (res.ok && body.ok && body.url) inviteUrl = body.url;
			else errorMsg = body.error ?? 'Verificatie mislukt, probeer het opnieuw.';
		} catch {
			errorMsg = 'Netwerkfout, probeer het opnieuw.';
		} finally {
			busy = false;
		}
	}
</script>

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
	<meta property="og:url" content="https://www.brixel.be/{data.page.slug}/" />
	<meta name="robots" content="noindex" />
	<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</svelte:head>

<header class="mb-8 max-w-2xl">
	<p class="font-mono text-xs tracking-widest text-muted uppercase">~/{data.page.slug}</p>
	<h1 class="mt-2 font-display text-3xl font-bold tracking-tight">{data.page.title}</h1>
	<div
		class="mt-4 space-y-4 leading-relaxed text-muted [&_a]:underline [&_a]:decoration-border [&_a]:hover:text-text"
	>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html data.page.html}
	</div>
</header>

<section class="max-w-2xl" aria-label="Slack-uitnodiging">
	<div class="rounded-lg border border-border bg-surface p-6">
		{#if inviteUrl}
			<p class="text-sm text-muted">Je Slack-uitnodigingslink:</p>
			<p class="mt-2 break-all">
				<a
					href={inviteUrl}
					class="font-medium text-accent underline decoration-border hover:text-text"
				>
					{inviteUrl}
				</a>
			</p>
		{:else}
			<h2 class="font-display text-lg font-semibold">Vraag je uitnodiging aan</h2>
			<p class="mt-1 text-sm text-muted">
				Bevestig dat je geen robot bent en klik daarna op de knop.
			</p>
			<div bind:this={host} class="mt-5 min-h-[65px]"></div>
			{#if !sitekey}
				<p class="mt-2 text-sm text-danger">
					Turnstile is nog niet geconfigureerd (PUBLIC_TURNSTILE_SITE_KEY ontbreekt). Mail
					<a href="mailto:info@brixel.be" class="underline">info@brixel.be</a> voor een uitnodiging.
				</p>
			{/if}
			<button
				onclick={getInvite}
				disabled={!token || busy}
				class="mt-4 rounded-md bg-accent px-4 py-2 font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-50"
			>
				Toon uitnodigingslink
			</button>
			{#if errorMsg}
				<p class="mt-2 text-sm text-danger">{errorMsg}</p>
			{/if}
		{/if}
	</div>
</section>
