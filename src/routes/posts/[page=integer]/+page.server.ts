import { postImage, postsPage, summary } from '#lib/server/content';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = async () => {
	const { pages } = await postsPage(1);
	return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ page: i + 2 }));
};

export const load: PageServerLoad = async ({ params }) => {
	const page = Number(params.page);
	const { posts, total, pages } = await postsPage(page);
	// Guard the route against out-of-range pages (and numeric-slug posts that
	// would otherwise be caught by this integer route).
	if (page < 2 || page > pages) error(404, 'Pagina niet gevonden');
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return { posts: cards, total, pages, page };
};
