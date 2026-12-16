import { getPage, postImage, postsByCategory, summary } from '#lib/server/content';

import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const page = await getPage('projecten');
	if (!page || page.template !== 'projecten') error(404, 'Pagina niet gevonden');
	const posts = await postsByCategory('projects');
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return {
		page: { ...summary(page), html: page.html },
		posts: cards,
		years: [...new Set(cards.map((p) => p.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a))
	};
};
