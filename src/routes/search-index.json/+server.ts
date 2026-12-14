import { allPosts, allPages } from '#lib/server/content';

export const prerender = true;
export const trailingSlash = 'never';

/** Plain text of rendered HTML, for matching. */
function toText(html: string): string {
	return html
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&#8217;|&rsquo;/g, "'")
		.replace(/&#8230;|&hellip;/g, '...')
		.replace(/\s+/g, ' ')
		.trim();
}

export async function GET(): Promise<Response> {
	const [posts, pages] = await Promise.all([allPosts(), allPages()]);

	const index = [
		...posts.map((p) => ({
			title: p.title,
			url: `/posts/${p.slug}/`,
			description: p.description ?? '',
			text: toText(p.html).slice(0, 4000),
			categories: p.categories,
			date: p.date
		})),
		...pages
			.filter((p) => p.slug !== 'home')
			.map((p) => ({
				title: p.title,
				url: `/${p.slug}/`,
				description: p.description ?? '',
				text: toText(p.html).slice(0, 4000),
				categories: [] as string[],
				date: p.date
			}))
	];

	return new Response(JSON.stringify(index), {
		headers: { 'content-type': 'application/json; charset=utf-8' }
	});
}
