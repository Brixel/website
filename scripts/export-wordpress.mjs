/**
 * Export WordPress content from brixel.be into this repo's content/ structure.
 *
 * - Posts  -> content/posts/<slug>/post.md   (new URL /posts/<slug>/)
 * - Pages  -> content/pages/<slug>/page.md   (URL stays /<slug>/)
 * - Images referenced by exactly one piece -> that piece's images/ folder
 * - Images referenced by several pieces      -> content/images/ (shared)
 * - Media is bundled by Vite into the build output at /media/...
 *   (see the mediaBundle plugin in vite.config.ts).
 * - Old URLs are written to content/redirects.json for the redirect map.
 * - Suspicious content (spam keywords) is listed in content/REVIEW.md,
 *   never silently altered.
 *
 * Usage: node scripts/export-wordpress.mjs [--base https://www.brixel.be]
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

import { parse as parseYaml } from 'yaml';

const BASE = process.argv.includes('--base')
	? process.argv[process.argv.indexOf('--base') + 1]
	: 'https://www.brixel.be';
const API = `${BASE}/wp-json/wp/v2`;
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = path.join(ROOT, 'content');

const SPAM_PATTERNS = [
	/casino/i,
	/poker|blackjack|roulette/i,
	/slot\s?(machine|game|s)/i,
	/wager|wetten? op sport/i,
	/\bviagra\b|\bcialis\b/i,
	/crypto\s?(invest|profit|bonus)/i
];

const turndown = new TurndownService({
	headingStyle: 'atx',
	codeBlockStyle: 'fenced',
	bulletListMarker: '-',
	emDelimiter: '*'
});

// Video embeds (YouTube etc.) must survive as raw HTML; marked passes them
// through and the prose CSS makes them responsive.
turndown.keep(['iframe']);

// WordPress's classic editor emits bare <pre> blocks without a <code>
// child, which turndown's fenced-code rule does not match. Fence them.
turndown.addRule('barePre', {
	filter: (node) =>
		node.nodeName === 'PRE' && !(node.firstChild && node.firstChild.nodeName === 'CODE'),
	replacement: (_content, node) => {
		const code = node.textContent.replace(/\n$/, '');
		return `\n\n\`\`\`\n${code}\n\`\`\`\n\n`;
	}
});

async function fetchJson(url) {
	const res = await fetch(url, { headers: { 'User-Agent': 'brixel-migration/1.0' } });
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res.json();
}

async function fetchAll(endpoint) {
	const out = [];
	let page = 1;
	for (;;) {
		const batch = await fetchJson(`${API}/${endpoint}?per_page=100&_embed&page=${page}`);
		out.push(...batch);
		if (batch.length < 100) return out;
		page += 1;
	}
}

const stripTags = (html) =>
	html
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

function cleanHtml(html) {
	return html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<form[\s\S]*?<\/form>/gi, '') // Ninja Forms: dead in the static site
		.replace(/<div[^>]*class="[^"]*\bnf-[a-z-]+[^"]*"[\s\S]*?<\/div>/gi, ''); // stray NF markup
}

/** Collect every media URL we must download: imgs in content + featured image. */
function mediaUrlsIn(html, featuredUrl) {
	const urls = [];
	if (featuredUrl) urls.push(featuredUrl);
	for (const m of html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) urls.push(m[1]);
	return urls;
}

const normalizeMediaUrl = (url) => {
	const u = new URL(url, BASE);
	if (!u.pathname.startsWith('/wp-content/uploads/')) return null;
	return { abs: u.href, rel: u.pathname };
};

const fileNameFrom = (rel) => decodeURIComponent(rel.split('/').pop());

/**
 * WordPress artifact slugs (auto-generated post IDs) that would collide with
 * the new /posts/[page=integer] pagination route. Renamed here so re-runs of
 * the export stay consistent; old URLs land via the redirect map.
 */
const SLUG_OVERRIDES = {
	2287: 'gimx-update-2'
};

/**
 * Pages whose WordPress body is replaced wholesale at export time (the WP
 * content is obsolete). Frontmatter still comes from WordPress.
 */
const PAGE_OVERRIDES = {
	'cookie-policy': `## Cookies

Deze website plaatst **geen cookies** en gebruikt geen tracking.

We gebruiken geen advertenties, geen analysecookies en geen consent-banner.
Bezoekersstatistieken worden geanonimiseerd verzameld met Cloudflare Web
Analytics, dat werkt zonder cookies en zonder persoonsgegevens.

Heb je toch vragen? Mail naar [info@brixel.be](mailto:info@brixel.be).`
};

/**
 * Notes appended to a page's body (after the WP content).
 */
const PAGE_NOTES = {
	'ledenactie-2024': `> **Let op:** het inschrijfformulier uit de WordPress-site werkt niet meer.
> Voor de ledenactie van dit jaar, of als je lid wilt worden, mail naar
> [info@brixel.be](mailto:info@brixel.be) of kom langs op een open avond.`
};

/**
 * Files that 404 on the server but were recovered from a wp-content backup
 * under a re-uploaded (suffixed) name. Key: original upload path, value: the
 * local /media/... path of the recovered file (already on disk under
 * content/**). Lets re-runs of this script rewrite these refs idempotently.
 */
const MEDIA_RECOVERY = {
	'/wp-content/uploads/2015/09/antalya-300x291.png':
		'/media/pages/meme-kitchen/antalya-2-300x291.png',
	'/wp-content/uploads/2015/09/antalya.png': '/media/pages/meme-kitchen/antalya-2.png',
	'/wp-content/uploads/2015/09/eethuisspalbeek-300x300.png':
		'/media/pages/meme-kitchen/eethuisspalbeek-1-300x300.png',
	'/wp-content/uploads/2015/09/eethuisspalbeek.png':
		'/media/pages/meme-kitchen/eethuisspalbeek-1.png',
	'/wp-content/uploads/2015/09/little_india-300x234.png':
		'/media/pages/meme-kitchen/little_india-2-300x234.png',
	'/wp-content/uploads/2015/09/little_india.png': '/media/pages/meme-kitchen/little_india-2.png',
	'/wp-content/uploads/2015/09/tasty-logo-300x165.jpg':
		'/media/pages/meme-kitchen/tasty-logo-2-300x165.jpg',
	'/wp-content/uploads/2015/09/tasty-logo.jpg': '/media/pages/meme-kitchen/tasty-logo-2.jpg',
	'/wp-content/uploads/2015/09/tberbroekeneerke-300x194.png':
		'/media/pages/meme-kitchen/tberbroekeneerke-2-300x194.png',
	'/wp-content/uploads/2015/09/tberbroekeneerke.png':
		'/media/pages/meme-kitchen/tberbroekeneerke-2.png'
};

function slugFromLink(link) {
	const u = new URL(link, BASE);
	return u.pathname.replace(/\/+$/, '').split('/').filter(Boolean).pop() ?? '';
}

async function download(absUrl, destAbs) {
	if (existsSync(destAbs)) return true;
	try {
		const res = await fetch(absUrl, { headers: { 'User-Agent': 'brixel-migration/1.0' } });
		if (!res.ok) throw new Error(String(res.status));
		const buf = Buffer.from(await res.arrayBuffer());
		await mkdir(path.dirname(destAbs), { recursive: true });
		await writeFile(destAbs, buf);
		return true;
	} catch (err) {
		console.warn(`  ! download failed: ${absUrl} (${err.message})`);
		return false;
	}
}

function yamlFrontmatter(fields) {
	// JSON.stringify output is valid YAML 1.2 (double-quoted scalars); never
	// unquote — descriptions and titles contain colons, quotes and more.
	return Object.entries(fields)
		.map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
		.join('\n');
}

async function main() {
	console.log(`Fetching ${API} ...`);
	const [posts, pages, categories] = await Promise.all([
		fetchAll('posts'),
		fetchAll('pages'),
		fetchAll('categories')
	]);
	console.log(`${posts.length} posts, ${pages.length} pages, ${categories.length} categories`);

	const catById = new Map(categories.map((c) => [c.id, c]));
	const catSlugsFor = (ids) => [
		...new Set(ids.flatMap((id) => (catById.get(id) ? [catById.get(id).slug] : [])))
	];

	const postSlugs = new Set(posts.map((p) => SLUG_OVERRIDES[p.slug] ?? p.slug));
	// Map WordPress IDs (for ?page_id= / ?p= links) to new URLs.
	const idToNew = new Map();
	for (const p of posts) idToNew.set(p.id, `/posts/${SLUG_OVERRIDES[p.slug] ?? p.slug}/`);
	for (const p of pages) idToNew.set(p.id, `/${p.slug}/`);
	// Map every page's old URL (including parent-prefixed child pages like
	// /projecten/ps4-controller-blog/) to its new flat URL.
	const pageOldToNew = new Map(
		pages.map((p) => [new URL(p.link, BASE).pathname.replace(/\/+$/, '') || '/', `/${p.slug}/`])
	);
	// Map every post's old URL (e.g. /2287/ for renamed slugs) to its new URL.
	const postOldToNew = new Map(
		posts.map((p) => [
			new URL(p.link, BASE).pathname.replace(/\/+$/, ''),
			`/posts/${SLUG_OVERRIDES[p.slug] ?? p.slug}/`
		])
	);

	// ---- media usage census: which URLs are shared between pieces? ----
	const usage = new Map();
	const pieces = [
		...posts.map((p) => ({ wp: p, kind: 'post' })),
		...pages.map((p) => ({ wp: p, kind: 'page' }))
	];
	for (const piece of pieces) {
		const featured = piece.wp._embedded?.['wp:featuredmedia']?.[0]?.source_url;
		for (const url of mediaUrlsIn(piece.wp.content.rendered, featured)) {
			const norm = normalizeMediaUrl(url);
			if (norm) usage.set(norm.abs, (usage.get(norm.abs) ?? 0) + 1);
		}
	}
	const sharedUrls = new Set([...usage].filter(([, n]) => n > 1).map(([u]) => u));
	console.log(`${usage.size} unique media files, ${sharedUrls.size} shared`);

	const manifest = [];
	const reviewHits = [];
	const sharedNames = new Map(); // rel path -> dest filename (collision-safe)

	for (const piece of pieces) {
		const { wp, kind } = piece;
		const slug = SLUG_OVERRIDES[wp.slug] ?? wp.slug;
		const dir = path.join(CONTENT, kind === 'post' ? 'posts' : 'pages', slug);
		const newUrl = kind === 'post' ? `/posts/${slug}/` : `/${slug}/`;
		const oldUrl = new URL(wp.link, BASE).pathname;

		let html = cleanHtml(wp.content.rendered);
		// Overridden pages are final Markdown: do not run them through
		// turndown (it would escape the Markdown syntax, e.g. ## -> \\##).
		// Overridden pages are final Markdown: do not run them through
		// turndown (it would escape the Markdown syntax, e.g. ## -> \##).
		const overridden = kind === 'page' && slug in PAGE_OVERRIDES;
		if (overridden) html = PAGE_OVERRIDES[slug];

		// ---- images: download + rewrite ----
		const featured = wp._embedded?.['wp:featuredmedia']?.[0]?.source_url;
		const destFor = (abs) => {
			if (sharedUrls.has(abs)) {
				const rel = new URL(abs).pathname;
				let name = fileNameFrom(rel);
				if (sharedNames.has(name) && sharedNames.get(name) !== rel) {
					const parts = rel.split('/');
					name = `${parts[parts.length - 2]}-${name}`;
				}
				sharedNames.set(name, rel);
				return { local: `/media/shared/${name}`, abs: path.join(CONTENT, 'images', name) };
			}
			return {
				local: `/media/${kind === 'post' ? 'posts' : 'pages'}/${slug}/${fileNameFrom(new URL(abs).pathname)}`,
				abs: path.join(dir, 'images', fileNameFrom(new URL(abs).pathname))
			};
		};

		let md = overridden ? html : turndown.turndown(html);

		// WordPress editor artifact: links whose href is a placeholder, with
		// the real URL as the link text. Emit the bare URL (GFM autolinks it).
		md = md.replace(/\[([^\]]+)\]\(_wp_link_placeholder\)/g, '$1');

		// rewrite media references
		const localByAbs = new Map();
		const refRe =
			/https?:\/\/(?:www\.)?brixel\.be(\/wp-content\/uploads\/[^\s)\]"'()<>]+)|(^|\()(\/wp-content\/uploads\/[^\s)\]"'()<>]+)/g;
		const allRefs = [...md.matchAll(refRe)].map((m) => m[1] ?? m[3]);
		for (const rel of [...new Set(allRefs)]) {
			const abs = new URL(rel, BASE).href;
			const dest = destFor(abs);
			const ok = await download(abs, dest.abs);
			if (ok) {
				localByAbs.set(abs, dest.local);
				localByAbs.set(rel, dest.local);
			} else if (MEDIA_RECOVERY[rel]) {
				localByAbs.set(abs, MEDIA_RECOVERY[rel]);
				localByAbs.set(rel, MEDIA_RECOVERY[rel]);
			}
		}
		md = md.replace(refRe, (m, absPart, pre, relPart) => {
			const key = absPart ?? relPart;
			return localByAbs.get(key) ?? `${pre ?? ''}${key}`;
		});
		// featured image (og): downloaded even if unused in body
		let ogImage = null;
		if (featured) {
			const norm = normalizeMediaUrl(featured);
			if (norm) {
				const dest = destFor(norm.abs);
				if (await download(norm.abs, dest.abs)) ogImage = dest.local;
			}
		}

		// ---- internal links: posts move to /posts/<slug>/ ----
		// The path capture must stop at markdown/HTML delimiters: ()[]<>"'
		// stops it from running through "](" when a link's *text* is a URL.
		const linkRe = /https?:\/\/(?:www\.)?brixel\.be(\/[^\s)\]"'()<>]*)?/g;
		md = md.replace(linkRe, (m, pathname) => {
			// Bare domain links point at the homepage.
			if (!pathname) return '/';
			// Old query-param permalinks: /?page_id=123, /?p=456
			if (pathname.includes('?')) {
				const params = new URLSearchParams(pathname.split('?')[1] ?? '');
				const id = params.get('page_id') ?? params.get('p');
				const target = id ? idToNew.get(Number(id)) : undefined;
				return target ?? m;
			}
			const clean = pathname.replace(/\/+$/, '');
			if (clean === '') return '/';
			// Author archives were dropped; the byline lives in frontmatter.
			if (/^\/author\//.test(clean)) return '/';
			// The old wp-admin is gone with WordPress.
			if (clean.startsWith('/wp-admin') || clean.startsWith('/wp-login')) return '/';
			if (clean.startsWith('/category/')) return `${clean}/`;
			const postNew = postOldToNew.get(clean);
			if (postNew) return postNew;
			const lastSegment = clean.split('/').filter(Boolean).pop() ?? '';
			if (postSlugs.has(lastSegment)) return `/posts/${lastSegment}/`;
			const pageNew = pageOldToNew.get(clean);
			if (pageNew) return pageNew;
			return m; // unknown target: leave untouched, review list catches it
		});

		if (kind === 'page' && slug in PAGE_NOTES) md = `${md.trim()}\n\n${PAGE_NOTES[slug]}\n`;

		// ---- spam scan ----
		const hits = SPAM_PATTERNS.filter((re) => re.test(wp.title.rendered) || re.test(md)).map(
			String
		);
		if (hits.length) reviewHits.push({ slug, kind, oldUrl, hits });

		// ---- frontmatter + file ----
		const author = wp._embedded?.author?.[0]?.name ?? null;
		const description = stripTags(wp.excerpt?.rendered ?? '').slice(0, 200) || null;
		const fields = {
			title: wp.title.rendered,
			// Posts derive their slug from the content/posts/<slug>/ folder
			// name (see src/lib/server/content.ts), so the field is omitted.
			...(kind === 'page' ? { slug } : {}),
			kind,
			date: wp.date_gmt,
			updated: wp.modified_gmt,
			author,
			categories: kind === 'post' ? catSlugsFor(wp.categories ?? []) : [],
			description,
			ogImage,
			oldUrl
		};
		// Pages with a custom `template` (locatie, fotos, projectenen) are
		// hand-maintained after the migration: a re-run of this export must
		// not clobber their template marker, their structured frontmatter
		// (e.g. the `locatie:` block) or their hand-written body.
		const outFile = path.join(dir, kind === 'post' ? 'post.md' : 'page.md');
		if (kind === 'page' && existsSync(outFile)) {
			const prevRaw = await readFile(outFile, 'utf8');
			const prevMatch = prevRaw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
			const prevFm = prevMatch ? parseYaml(prevMatch[1]) : null;
			if (prevFm?.template && prevFm.template !== 'default') {
				for (const [k, v] of Object.entries(prevFm)) {
					if (k === 'template' || !(k in fields)) fields[k] = v;
				}
				md = prevRaw.slice(prevMatch[0].length).trim();
			}
		}

		const fm = yamlFrontmatter(fields);
		await mkdir(dir, { recursive: true });
		await writeFile(outFile, `---\n${fm}\n---\n\n${md.trim()}\n`, 'utf8');
		manifest.push({ slug, kind, oldUrl, newUrl, title: wp.title.rendered, date: wp.date_gmt });
		console.log(`  ${kind} ${slug} (${hits.length ? 'REVIEW' : 'ok'})`);
	}

	// ---- redirect map ----
	const redirects = [];
	for (const m of manifest) {
		const oldClean = m.oldUrl.replace(/\/+$/, '') || '/';
		const newClean = m.newUrl.replace(/\/+$/, '') || '/';
		if (oldClean !== newClean) redirects.push({ from: oldClean, to: m.newUrl, status: 301 });
	}
	redirects.push({ from: '/feed', to: '/rss.xml', status: 301 });
	await writeFile(
		path.join(CONTENT, 'redirects.json'),
		JSON.stringify({ redirects, manifest }, null, '\t'),
		'utf8'
	);

	if (reviewHits.length) {
		const md = reviewHits
			.map((h) => `- [ ] ${h.kind} \`${h.slug}\` (${h.oldUrl}) — patterns: ${h.hits.join(', ')}`)
			.join('\n');
		await writeFile(
			path.join(CONTENT, 'REVIEW.md'),
			`# Human review needed\n\nFlagged by the export script; content was NOT altered.\n\n${md}\n`,
			'utf8'
		);
		console.log(`\n${reviewHits.length} pieces need review — see content/REVIEW.md`);
	}

	const summary = {
		posts: posts.length,
		pages: pages.length,
		media: usage.size,
		shared: sharedUrls.size,
		redirects: redirects.length,
		review: reviewHits.length
	};
	await writeFile(
		path.join(CONTENT, 'export-summary.json'),
		JSON.stringify(summary, null, '\t'),
		'utf8'
	);
	console.log('\nDone:', JSON.stringify(summary));
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
