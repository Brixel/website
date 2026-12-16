/**
 * llms.txt / llms-full.txt (https://llmstxt.org), built from content/ at
 * prerender time by src/routes/llms.txt and src/routes/llms-full.txt.
 *
 * llms.txt: a curated overview of the site with links (markdown).
 * llms-full.txt: the same overview plus every post and page with its
 * metadata and full Markdown body, so agents can read the whole site from a
 * single document.
 */
import { SITE_ORIGIN } from '$app/env/public';
import { stringify as stringifyYaml } from 'yaml';
import { allPages, allPosts, newsPosts, type Piece } from './content';

const SITE = SITE_ORIGIN;

/** Frontmatter keys every piece has; anything else is template-specific data. */
const STANDARD_KEYS = new Set([
	'title',
	'slug',
	'kind',
	'template',
	'date',
	'updated',
	'author',
	'categories',
	'description',
	'ogImage',
	'oldUrl'
]);

const urlOf = (piece: Piece) =>
	piece.kind === 'post' ? `${SITE}/posts/${piece.slug}` : `${SITE}/${piece.slug}`;

export async function llmsOverview(): Promise<string> {
	const posts = await allPosts();
	const news = await newsPosts();

	return `# Brixel | Hackerspace Hasselt

> Brixel is de hackerspace van Hasselt (Spalbeek, België). Elke dinsdag en
> vrijdag open vanaf 19:00. Elektronica, 3D-printen, lasercutting, haken,
> vinyl cutting, programmeren: iedereen is welkom.

Belangrijke pagina's:

- [Home](${SITE}/): wat is Brixel, openingsuren, FAQ
- [Nieuws](${SITE}/posts): nieuwsberichten (${news.length} berichten)
- [Projecten](${SITE}/projecten): overzicht van alle projectverslagen (${posts.length - news.length} posts)
- [Events](${SITE}/events): openingsuren en evenementen
- [Locatie](${SITE}/locatie): adres, routebeschrijving en food in da hood
- [Lid worden](${SITE}/lid-worden): lidmaatschap (€15/maand, €10 studenten)
- [Huisregels](${SITE}/huisregels): regels van de space
- [Statuten](${SITE}/statuten): statuten van Brixel VZW
- [Contact](${SITE}/contact): e-mail en socials
- [RSS](${SITE}/rss.xml): volledige feed met artikelinhoud
- [Sitemap](${SITE}/sitemap.xml): alle pagina's

Externe bronnen:

- [SpaceAPI status](https://status.brixel.space/api/status): live open/gesloten status (JSON)
- [GitHub](https://github.com/Brixel): open-source projecten van de space
`;
}

export async function llmsFull(): Promise<string> {
	const posts = await allPosts();
	const pages = (await allPages()).filter((p) => p.slug !== 'home');

	const parts = [await llmsOverview(), '\n---\n'];
	for (const post of posts) {
		parts.push(
			`## ${post.title}\n\n- URL: ${urlOf(post)}\n- Gepubliceerd: ${post.date || 'onbekend'}\n- Auteur: ${post.author ?? 'onbekend'}\n- Categorieën: ${JSON.stringify(post.categories)}\n${post.description ? `- Samenvatting: ${post.description}\n` : ''}\n${post.markdown}\n`
		);
	}
	parts.push('\n---\n');
	for (const page of pages) {
		let part = `## ${page.title}\n\n- URL: ${urlOf(page)}\n\n${page.markdown}\n`;
		// Custom-template pages (locatie, ...) keep their structured content in
		// frontmatter; include it so agents get the same data the page renders.
		const extra = Object.fromEntries(
			Object.entries(page.data).filter(([k]) => !STANDARD_KEYS.has(k))
		);
		if (Object.keys(extra).length) {
			part += `\nData (frontmatter):\n\n\`\`\`yaml\n${stringifyYaml(extra)}\`\`\`\n`;
		}
		parts.push(part);
	}
	return parts.join('\n');
}

export const llmsResponse = (body: string) =>
	new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
