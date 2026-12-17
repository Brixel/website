<script lang="ts">
	// Click any image inside rendered content (.prose), or marked with data-lightbox,
	// to view it full size.
	const ZOOMABLE = '[data-lightbox], .prose img';

	let dialog = $state<HTMLDialogElement>();
	let images = $state<HTMLImageElement[]>([]);
	let index = $state(0);

	let naturalWidth = $state(0);
	let naturalHeight = $state(0);

	const current = $derived(images[index]);
	// Scale the image up or down to fit the viewport, keeping its aspect ratio.
	const fitStyle = $derived(
		naturalWidth && naturalHeight
			? `width: min(100%, calc((100dvh - 2rem) * ${naturalWidth / naturalHeight})); height: auto;`
			: undefined
	);

	function open(img: HTMLImageElement) {
		const scope = img.closest('article') ?? img.closest('.prose');
		images = scope ? [...scope.querySelectorAll<HTMLImageElement>(ZOOMABLE)] : [img];
		index = Math.max(0, images.indexOf(img));
		dialog?.showModal();
	}

	function onDocumentClick(event: MouseEvent) {
		if (event.defaultPrevented || event.button !== 0) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const target = event.target;
		if (!(target instanceof HTMLImageElement)) return;
		// Images that are links keep their link behaviour.
		if (!target.matches(ZOOMABLE) || target.closest('a')) return;
		event.preventDefault();
		open(target);
	}

	function step(delta: number) {
		index = (index + delta + images.length) % images.length;
	}

	function onKeydown(event: KeyboardEvent) {
		if (!dialog?.open || images.length < 2) return;
		if (event.key === 'ArrowLeft') step(-1);
		else if (event.key === 'ArrowRight') step(1);
	}

	function onDialogClick(event: MouseEvent) {
		// Anything that isn't the image, a button or the caption is "outside".
		if (event.target instanceof Element && !event.target.closest('img, button, p')) {
			dialog?.close();
		}
	}
</script>

<svelte:document onclick={onDocumentClick} onkeydown={onKeydown} />

{#snippet icon(path: string)}
	<svg
		viewBox="0 0 24 24"
		class="h-5 w-5"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d={path} />
	</svg>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	onclick={onDialogClick}
	aria-label="Afbeelding op volledige grootte"
	class="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-black/85"
>
	{#if current}
		<div class="flex h-full w-full items-center justify-center p-4">
			<img
				src={current.currentSrc || current.src}
				alt={current.alt}
				bind:naturalWidth
				bind:naturalHeight
				style={fitStyle}
				class="max-h-full max-w-full rounded-lg"
			/>
		</div>
		{#if current.alt}
			<p
				class="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit max-w-[90vw] rounded-md
					bg-black/70 px-3 py-1 text-sm text-white"
			>
				{current.alt}
			</p>
		{/if}
		<button
			type="button"
			onclick={() => dialog?.close()}
			aria-label="Sluiten"
			class="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full
				bg-black/70 text-white hover:bg-black"
		>
			{@render icon('M6 6l12 12M18 6L6 18')}
		</button>
		{#if images.length > 1}
			<button
				type="button"
				onclick={() => step(-1)}
				aria-label="Vorige afbeelding"
				class="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center
					rounded-full bg-black/70 text-white hover:bg-black"
			>
				{@render icon('M15 5l-7 7 7 7')}
			</button>
			<button
				type="button"
				onclick={() => step(1)}
				aria-label="Volgende afbeelding"
				class="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center
					rounded-full bg-black/70 text-white hover:bg-black"
			>
				{@render icon('M9 5l7 7-7 7')}
			</button>
		{/if}
	{/if}
</dialog>
