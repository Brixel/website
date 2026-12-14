import { allPosts, getPost, summary } from '#lib/server/content';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = async () =>
	(await allPosts()).map((p) => ({ slug: p.slug }));

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPost(params.slug);
	if (!post) error(404, 'Bericht niet gevonden');
	return { post: { ...summary(post), html: post.html } };
};
