import { getPage, summary } from '#lib/server/content';

import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

// Not prerendered: the Turnstile sitekey (PUBLIC_TURNSTILE_SITE_KEY) is read
// from runtime env vars on the Worker — see DEPLOYMENT.md.
export const prerender = false;

export const load: PageServerLoad = async ({ platform }) => {
	const page = await getPage('slack');
	if (!page || page.template !== 'slack') error(404, 'Pagina niet gevonden');
	return {
		page: { ...summary(page), html: page.html },
		sitekey: platform?.env.PUBLIC_TURNSTILE_SITE_KEY ?? ''
	};
};
