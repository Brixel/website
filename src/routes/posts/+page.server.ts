import { newsPosts, postImage, summary } from '#lib/server/content';
import type { PageServerLoad } from './$types';

// The whole site is prerendered, so `?page=` can't be read here: ship every
// news card and let +page.svelte slice out the requested page in the browser.
export const load: PageServerLoad = async () => {
	const posts = await newsPosts();
	const cards = await Promise.all(
		posts.map(async (p) => ({ ...summary(p), image: await postImage(p) }))
	);
	return { posts: cards };
};
