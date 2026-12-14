import { postImage, postsPage, summary } from '#lib/server/content';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const { posts, total, pages } = await postsPage(1);
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return { posts: cards, total, pages, page: 1 };
};
