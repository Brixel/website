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

	// Body HTML plus the raw frontmatter, so structured data of custom-template
	// pages (e.g. the `locatie:` block: coordinates, bus stop IDs, parking)
	// stays searchable even though the page renders it as cards.
	const textOf = (p: (typeof posts)[number]) =>
		`${toText(p.html)} ${toText(JSON.stringify(p.data))}`.slice(0, 4000);

	const index = [
		...posts.map((p) => ({
			title: p.title,
			url: `/posts/${p.slug}/`,
			description: p.description ?? '',
			text: textOf(p),
			categories: p.categories,
			date: p.date
		})),
		...pages
			.filter((p) => p.slug !== 'home')
			.map((p) => ({
				title: p.title,
				url: `/${p.slug}/`,
				description: p.description ?? '',
				text: textOf(p),
				categories: [] as string[],
				date: p.date
			}))
	];

	return new Response(JSON.stringify(index), {
		headers: { 'content-type': 'application/json; charset=utf-8' }
	});
}
