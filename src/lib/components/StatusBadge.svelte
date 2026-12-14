<script lang="ts">
	/**
	 * Live space status, fetched client-side from the SpaceAPI endpoint
	 * (CORS is open). On failure we fall back to "meestal open" during
	 * the regular open evenings (Tue/Fri from 19:00), otherwise neutral.
	 */
	type Status = 'open' | 'dicht' | 'meestal-open' | 'onbekend';

	interface SpaceApi {
		state?: { open?: boolean };
	}

	const OPEN_EVENING_DAYS = [2, 5]; // Tuesday, Friday

	let status = $state<Status>('onbekend');

	function fallbackStatus(): Status {
		const now = new Date();
		if (OPEN_EVENING_DAYS.includes(now.getDay()) && now.getHours() >= 19) return 'meestal-open';
		return 'onbekend';
	}

	$effect(() => {
		fetch('https://status.brixel.space/api/status')
			.then((res) => {
				if (!res.ok) throw new Error(String(res.status));
				return res.json() as Promise<SpaceApi>;
			})
			.then((data) => {
				status = data.state?.open ? 'open' : 'dicht';
			})
			.catch(() => {
				status = fallbackStatus();
			});
	});
</script>

{#snippet dot()}
	<span
		class="size-2 rounded-full {status === 'open'
			? 'bg-accent'
			: status === 'dicht'
				? 'bg-danger'
				: 'bg-muted'}"
	></span>
{/snippet}

<a
	href="/events/"
	class="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5
		font-mono text-xs tracking-wider uppercase transition-colors hover:bg-surface-alt"
	title="Spacestatus — klik voor onze openingsuren"
>
	{@render dot()}
	{#if status === 'open'}
		<span class="text-accent">open</span>
	{:else if status === 'dicht'}
		<span class="text-danger">gesloten</span>
	{:else if status === 'meestal-open'}
		<span class="text-muted">meestal open</span>
	{:else}
		<span class="text-muted">status onbekend</span>
	{/if}
</a>
