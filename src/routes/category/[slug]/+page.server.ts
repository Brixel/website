import { allCategories, postImage, postsByCategory, summary } from '#lib/server/content';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = async () =>
	(await allCategories()).map((c) => ({ slug: c.slug }));

export const load: PageServerLoad = async ({ params }) => {
	const categories = await allCategories();
	if (!categories.some((c) => c.slug === params.slug)) error(404, 'Categorie niet gevonden');
	const posts = await postsByCategory(params.slug);
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return { slug: params.slug, posts: cards };
};
