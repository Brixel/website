import { getPage, summary } from '#lib/server/content';

import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

// Must be prerendered: content/ is read from disk and does not exist on the
// Worker. The Cloudflare adapter copies wrangler.jsonc `vars` into process.env
// at build time, so the public Turnstile sitekey is baked into the HTML
// (changing it needs a rebuild). Read process.env directly: $env/*/public
// snapshot the environment before the adapter has populated it.
// Only /slack/verify runs on the Worker.
export const prerender = true;

export const load: PageServerLoad = async () => {
	const page = await getPage('slack');
	if (!page || page.template !== 'slack') error(404, 'Pagina niet gevonden');
	return {
		page: { ...summary(page), html: page.html },
		sitekey: process.env.PUBLIC_TURNSTILE_SITE_KEY ?? ''
	};
};
