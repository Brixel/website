/**
 * Generates static/llms.txt and static/llms-full.txt from content/.
 *
 * llms.txt: a curated overview of the site with links (markdown).
 * llms-full.txt: the same overview plus every post with frontmatter,
 * description and full body text, so agents can read the whole blog
 * from a single document.
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = path.join(ROOT, 'content');
const STATIC = path.join(ROOT, 'static');
const SITE = 'https://www.brixel.be';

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

function parsePiece(raw) {
	// \r?\n: the repo may be checked out with CRLF line endings (Windows).
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n\r?\n?/);
	if (!match) throw new Error('missing frontmatter');
	// Real YAML parsing: custom templates (e.g. locatie) have nested blocks.
	const fm = parseYaml(match[1]);
	// HTML comments are authoring notes, not content.
	const body = raw
		.slice(match[0].length)
		.replace(/<!--[\s\S]*?-->/g, '')
		.trim();
	return { fm, body };
}

/** Template-specific frontmatter (everything beyond the standard keys). */
function customData(fm) {
	return Object.fromEntries(Object.entries(fm).filter(([k]) => !STANDARD_KEYS.has(k)));
}

async function readKind(kind, file) {
	const dir = path.join(CONTENT, kind === 'post' ? 'posts' : 'pages');
	if (!existsSync(dir)) return [];
	const out = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const file = path.join(dir, entry.name, kind === 'post' ? 'post.md' : 'page.md');
		if (!existsSync(file)) continue;
		const raw = await readFile(file, 'utf8');
		const { fm, body } = parsePiece(raw);
		// Posts derive their slug from the folder name (no `slug:` frontmatter).
		const slug = kind === 'post' ? entry.name : (fm.slug ?? entry.name);
		if (slug === 'home') continue;
		out.push({
			fm,
			body,
			url: kind === 'post' ? `${SITE}/posts/${slug}/` : `${SITE}/${slug}/`
		});
	}
	return out.sort((a, b) => (b.fm.date ?? '').localeCompare(a.fm.date ?? ''));
}

async function main() {
	const posts = await readKind('post');
	const news = posts.filter((p) => !(p.fm.categories ?? []).includes('projects'));
	const pages = await readKind('page');

	const overview = `# Brixel — Hackerspace Hasselt

> Brixel is de hackerspace van Hasselt (Spalbeek, België). Elke dinsdag en
> vrijdag open vanaf 19:00. Elektronica, 3D-printen, lasercutting, haken,
> vinyl cutting, programmeren — iedereen is welkom.

Belangrijke pagina's:

- [Home](${SITE}/): wat is Brixel, openingsuren, FAQ
- [Nieuws](${SITE}/posts/): nieuwsberichten (${news.length} berichten)
- [Projecten](${SITE}/projecten/): overzicht van alle projectverslagen (${posts.length - news.length} posts)
- [Events](${SITE}/events/): openingsuren en evenementen
- [Locatie](${SITE}/locatie/): adres en routebeschrijving
- [Foto's](${SITE}/fotos/): fotogalerij
- [Lid worden](${SITE}/lid-worden/): lidmaatschap (€15/maand, €10 studenten)
- [Huisregels](${SITE}/huisregels/): regels van de space
- [Statuten](${SITE}/statuten/): statuten van Brixel VZW
- [Contact](${SITE}/contact/): e-mail en socials
- [RSS](${SITE}/rss.xml): volledige feed met artikelinhoud
- [Sitemap](${SITE}/sitemap.xml): alle pagina's

Externe bronnen:

- [SpaceAPI status](${SITE.replace('https://www', 'https://status.brixel.space')}/api/status): live open/gesloten status (JSON)
- [GitHub](https://github.com/Brixel): open-source projecten van de space
`;

	await writeFile(path.join(STATIC, 'llms.txt'), overview, 'utf8');

	const fullParts = [overview, '\n---\n'];
	for (const post of posts) {
		fullParts.push(
			`## ${post.fm.title}\n\n- URL: ${post.url}\n- Gepubliceerd: ${post.fm.date ?? 'onbekend'}\n- Auteur: ${post.fm.author ?? 'onbekend'}\n- Categorieën: ${JSON.stringify(post.fm.categories ?? [])}\n${post.fm.description ? `- Samenvatting: ${post.fm.description}\n` : ''}\n${post.body}\n`
		);
	}
	fullParts.push('\n---\n');
	for (const page of pages) {
		let part = `## ${page.fm.title}\n\n- URL: ${page.url}\n\n${page.body}\n`;
		// Custom-template pages (locatie, ...) keep their structured content in
		// frontmatter; include it so agents get the same data the page renders.
		const extra = customData(page.fm);
		if (Object.keys(extra).length) {
			part += `\nData (frontmatter):\n\n\`\`\`yaml\n${stringifyYaml(extra)}\`\`\`\n`;
		}
		fullParts.push(part);
	}
	await writeFile(path.join(STATIC, 'llms-full.txt'), fullParts.join('\n'), 'utf8');

	console.log(
		`llms.txt (${overview.length}B) + llms-full.txt (${fullParts.join('\n').length}B) written`
	);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
