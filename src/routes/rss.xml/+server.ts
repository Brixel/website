import { SITE_ORIGIN } from '$app/env/public';
import { allPosts } from '#lib/server/content';

export const prerender = true;
// This is a file endpoint, not a page: no trailing slash.
export const trailingSlash = 'never';

const SITE = SITE_ORIGIN;

function esc(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function rfc822(iso: string): string {
	return new Date(iso).toUTCString();
}

export async function GET(): Promise<Response> {
	const posts = await allPosts();

	const items = posts
		.map((post) => {
			const url = `${SITE}/posts/${post.slug}`;
			return `		<item>
			<title>${esc(post.title)}</title>
			<link>${url}</link>
			<guid isPermaLink="true">${url}</guid>
			<pubDate>${rfc822(post.date)}</pubDate>
			${post.author ? `<dc:creator>${esc(post.author)}</dc:creator>` : ''}
			${post.categories.map((c) => `<category>${esc(c)}</category>`).join('')}
			${post.description ? `<description>${esc(post.description)}</description>` : ''}
			<content:encoded><![CDATA[${post.html}]]></content:encoded>
		</item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Brixel | Hackerspace Hasselt</title>
		<link>${SITE}/</link>
		<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Nieuws en projectverslagen van hackerspace Brixel (Hasselt/Spalbeek)</description>
		<language>nl-BE</language>
		<lastBuildDate>${new Date(posts[0]?.date ?? Date.now()).toUTCString()}</lastBuildDate>
${items}
	</channel>
</rss>`;

	// application/xml, not application/rss+xml: browsers download the latter
	// instead of showing it, and Cloudflare serves the prerendered file as
	// application/xml anyway. Feed readers accept either.
	return new Response(xml, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
