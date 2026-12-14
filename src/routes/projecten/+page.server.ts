import { postImage, postsByCategory, summary } from '#lib/server/content';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const posts = await postsByCategory('projects');
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return {
		posts: cards,
		years: [...new Set(cards.map((p) => p.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a))
	};
};
