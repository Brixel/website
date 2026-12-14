import { allPages, getPage, summary } from '#lib/server/content';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';

// The WordPress pages, served at their original /<slug>/ URLs.
// 'fotos', 'locatie' and 'projecten' are excluded: custom routes with their
// own design (gallery, map, timeline).
export const entries: EntryGenerator = async () =>
	(await allPages())
		.filter((p) => p.slug !== 'fotos' && p.slug !== 'locatie' && p.slug !== 'projecten')
		.map((p) => ({ slug: p.slug }));

export const load: PageServerLoad = async ({ params }) => {
	if (params.slug === 'fotos' || params.slug === 'locatie' || params.slug === 'projecten') {
		error(404);
	}
	const page = await getPage(params.slug);
	if (!page) error(404, 'Pagina niet gevonden');
	return { page: { ...summary(page), html: page.html } };
};
