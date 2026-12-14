import { newsPosts, postImage, postsByCategory, summary } from '#lib/server/content';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [posts, projectPosts] = await Promise.all([newsPosts(), postsByCategory('projects')]);

	const projectCards = await Promise.all(
		projectPosts.slice(0, 3).map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	const recentCards = await Promise.all(
		posts.slice(0, 5).map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);

	return {
		recent: recentCards,
		projects: projectCards,
		total: posts.length
	};
};
