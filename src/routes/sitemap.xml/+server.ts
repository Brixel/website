import { SITE_ORIGIN } from '$app/env/public';
import { allCategories, allPages, allPosts } from '#lib/server/content';

export const prerender = true;
export const trailingSlash = 'never';

const SITE = SITE_ORIGIN;

function esc(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function url(path: string, lastmod?: string | null): string {
	return `\t<url>\n\t\t<loc>${SITE}${path}</loc>\n${
		lastmod ? `\t\t<lastmod>${new Date(lastmod).toISOString().split('T')[0]}</lastmod>\n` : ''
	}\t\t<changefreq>${path === '/' || path === '/posts' ? 'weekly' : 'monthly'}</changefreq>\n\t</url>`;
}

export async function GET(): Promise<Response> {
	const [posts, pages, categories] = await Promise.all([allPosts(), allPages(), allCategories()]);

	const urls = [
		url('/', posts[0]?.updated),
		url('/posts'),
		...posts.map((p) => url(`/posts/${p.slug}`, p.updated)),
		// Every page lives at /<slug>, including custom-template pages
		// (locatie, projecten, slack): those URLs are served by their own
		// route directories, so no special-casing is needed here.
		...pages.filter((p) => p.slug !== 'home').map((p) => url(`/${p.slug}`, p.updated)),
		...categories.map((c) => url(`/category/${c.slug}`))
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

	return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
