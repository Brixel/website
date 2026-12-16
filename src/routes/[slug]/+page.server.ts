import { getPage, standardPages, summary } from '#lib/server/content';

import { error } from '@sveltejs/kit';

import type { EntryGenerator, PageServerLoad } from './$types';

// The standard WordPress pages, served at their original /<slug>/ URLs.
// Pages with a custom frontmatter `template` (locatie, projecten, slack)
// have their own route directory and are excluded here automatically —
// see content/README.md.

export const entries: EntryGenerator = async () =>
	(await standardPages()).map((p) => ({ slug: p.slug }));

export const load: PageServerLoad = async ({ params }) => {
	const page = await getPage(params.slug);
	// Custom-template pages are served by their own route; this one 404s.
	if (!page || page.template !== 'default') error(404, 'Pagina niet gevonden');
	return { page: { ...summary(page), html: page.html } };
};
