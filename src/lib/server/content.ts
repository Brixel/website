/**
 * Build-time content loader. Reads content/ (the source of truth for all
 * site content) and returns typed objects with rendered HTML. Only
 * importable from server code: every route is prerendered, so this never
 * runs on the Worker.
 *
 * Content model (see content/README.md):
 *
 *   content/posts/<slug>/post.md    -> /posts/<slug>    (route posts/[slug])
 *   content/pages/<slug>/page.md    -> /<slug>
 *   content/<posts|pages>/<slug>/<image> -> /media/<posts|pages>/<slug>/<image>
 *     (referenced from the Markdown as ./<image>, see resolveBody/resolveData)
 *
 * A page's frontmatter `template` field decides which route renders it:
 * the default ('default') is the generic markdown route src/routes/[slug]/,
 * any other value names a custom route directory, e.g. `template: 'locatie'`
 * is rendered by src/routes/locatie/. Custom templates may carry their own
 * structured data in frontmatter (exposed as `data`), which is what their
 * route consumes; the markdown stays the single place where you can see
 * everything that ends up on the page.
 */
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { marked } from 'marked';

const CONTENT_DIR = path.resolve(process.cwd(), 'content');

export interface ContentMeta {
	title: string;
	slug: string;
	kind: 'post' | 'page';
	/**
	 * Which route renders this piece. 'default' = the generic markdown route
	 * src/routes/[slug]/ (posts always use posts/[slug]). Any other value names
	 * a custom route directory under src/routes/ (e.g. 'locatie' ->
	 * src/routes/locatie/), and that route is responsible for the URL.
	 */
	template: string;
	date: string;
	updated: string | null;
	author: string | null;
	categories: string[];
	description: string | null;
	ogImage: string | null;
	oldUrl: string;
}

export interface Piece extends ContentMeta {
	html: string;
	/** The Markdown body (authoring comments stripped), as written in the file. */
	markdown: string;
	/** The full parsed frontmatter, for template-specific structured data. */
	data: Record<string, unknown>;
}

export type Post = Piece;
export type Page = Piece;

marked.setOptions({ gfm: true });

/** Content is trusted (it comes from our own repo), but make images cheap. */
function withLazyImages(html: string): string {
	return html.replaceAll('<img ', '<img loading="lazy" decoding="async" ');
}

const IMG_ITEM = /(?:<a[^>]*>)?<img[^>]*>(?:<\/a>)?/g;

/**
 * Runs of image-only paragraphs (how marked renders consecutive `![..](..)`,
 * including several images in one paragraph) become a masonry grid via CSS
 * columns (see .prose .masonry in layout.css). A single image stays a normal
 * full-width paragraph.
 */
function groupImages(html: string): string {
	return html.replace(/(?:<p>(?:(?:<a[^>]*>)?<img[^>]*>(?:<\/a>)?\s*)+<\/p>\s*)+/g, (run) => {
		const items = [...run.matchAll(IMG_ITEM)].map((m) => m[0]);
		if (items.length < 2) return run;
		return `<div class="masonry">\n${items
			.map((it) => `<div class="masonry-item">${it}</div>`)
			.join('\n')}\n</div>`;
	});
}

function parseFrontmatter(raw: string): { fm: Record<string, unknown>; body: string } {
	// \r?\n: the repo may be checked out with CRLF line endings (Windows).
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n\r?\n?/);
	if (!match) throw new Error('missing frontmatter');
	const fm = parseYaml(match[1]) as Record<string, unknown>;
	// HTML comments are authoring notes (e.g. "rendered by route X"), never content.
	const body = raw.slice(match[0].length).replace(/<!--[\s\S]*?-->/g, '');
	return { fm, body };
}

function toDate(value: unknown): string {
	if (value instanceof Date) return value.toISOString();
	return String(value ?? '');
}

/**
 * Images live next to the piece's Markdown file and are referenced
 * relatively (`![](./foto.jpg)`, `ogImage: './foto.jpg'`). The Vite media
 * plugin publishes them at /media/<posts|pages>/<folder>/<file>; rewrite the
 * relative references to those URLs (page URLs have no trailing slash, so a
 * browser could not resolve `./` itself).
 */
function mediaBase(kind: 'post' | 'page', folder: string): string {
	return `/media/${kind === 'post' ? 'posts' : 'pages'}/${folder}/`;
}

function resolveBody(body: string, base: string): string {
	return body.replace(/(\]\(\s*<?|(?:src|href)=["'])\.\//g, `$1${base}`);
}

const RELATIVE_FILE = /^\.\/[^/]+\.[a-z0-9]+$/i;

/** Frontmatter values like './foto.jpg' (ogImage, template data) -> /media/... */
function resolveData(value: unknown, base: string): unknown {
	if (typeof value === 'string') {
		return RELATIVE_FILE.test(value) ? base + value.slice(2) : value;
	}
	if (Array.isArray(value)) return value.map((v) => resolveData(v, base));
	if (value && typeof value === 'object' && !(value instanceof Date)) {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveData(v, base)]));
	}
	return value;
}

async function readPiece(file: string, dirSlug: string, kind: 'post' | 'page'): Promise<Piece> {
	const raw = await readFile(file, 'utf8');
	const parsed = parseFrontmatter(raw);
	// JSON.stringify escapes only *lone* surrogates (e.g. a YAML "\ud835" left by
	// a truncated WordPress excerpt), which render as a broken character.
	if (/\\ud[89a-f][0-9a-f]{2}/i.test(JSON.stringify(parsed.fm))) {
		throw new Error(`${file}: frontmatter contains a broken character (lone \\uD8xx escape)`);
	}
	const base = mediaBase(kind, dirSlug);
	const fm = resolveData(parsed.fm, base) as Record<string, unknown>;
	const body = resolveBody(parsed.body, base);
	return {
		title: String(fm.title ?? ''),
		// Posts: the folder name is the slug (the `slug:` frontmatter line is
		// ignored and stripped on re-export). Pages keep their frontmatter slug.
		slug: kind === 'post' ? dirSlug : String(fm.slug ?? dirSlug),
		kind,
		template: String(fm.template ?? 'default'),
		date: toDate(fm.date),
		updated: fm.updated ? toDate(fm.updated) : null,
		author: fm.author ? String(fm.author) : null,
		categories: Array.isArray(fm.categories) ? fm.categories.map(String) : [],
		description: fm.description ? String(fm.description) : null,
		ogImage: fm.ogImage ? String(fm.ogImage) : null,
		oldUrl: String(fm.oldUrl ?? ''),
		html: groupImages(withLazyImages(marked.parse(body, { async: false }) as string)),
		markdown: body.trim(),
		data: fm
	};
}

async function readAll(kind: 'post' | 'page'): Promise<Piece[]> {
	const dir = path.join(CONTENT_DIR, kind === 'post' ? 'posts' : 'pages');
	if (!existsSync(dir)) return [];
	const out: Piece[] = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const file = path.join(dir, entry.name, kind === 'post' ? 'post.md' : 'page.md');
		if (existsSync(file)) out.push(await readPiece(file, entry.name, kind));
	}
	return out.sort((a, b) => b.date.localeCompare(a.date));
}

let postsCache: Piece[] | null = null;
let pagesCache: Piece[] | null = null;

/** During `vite dev` the cache would hide frontmatter edits until restart. */
const cacheable = !(import.meta.env as { DEV?: boolean }).DEV;

export async function allPosts(): Promise<Post[]> {
	if (!cacheable) return readAll('post');
	postsCache ??= await readAll('post');
	return postsCache;
}

export async function allPages(): Promise<Page[]> {
	if (!cacheable) return readAll('page');
	pagesCache ??= await readAll('page');
	return pagesCache;
}

/**
 * Pages rendered by the generic markdown route src/routes/[slug]/: every
 * page whose frontmatter does not declare a custom `template`. This is the
 * single source of truth for "which pages are standard"; routes, sitemap
 * and search all derive from it instead of hardcoding slugs.
 */
export async function standardPages(): Promise<Page[]> {
	return (await allPages()).filter((p) => p.template === 'default');
}

export async function getPost(slug: string): Promise<Post | null> {
	return (await allPosts()).find((p) => p.slug === slug) ?? null;
}

export async function getPage(slug: string): Promise<Page | null> {
	return (await allPages()).find((p) => p.slug === slug) ?? null;
}

export interface Category {
	slug: string;
	/** Number of posts assigned to this category (direct assignments only). */
	count: number;
}

export async function allCategories(): Promise<Category[]> {
	const counts = new Map<string, number>();
	for (const post of await allPosts()) {
		for (const cat of post.categories) counts.set(cat, (counts.get(cat) ?? 0) + 1);
	}
	return [...counts.entries()]
		.map(([slug, count]) => ({ slug, count }))
		.sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

export async function postsByCategory(slug: string): Promise<Post[]> {
	return (await allPosts()).filter((p) => p.categories.includes(slug));
}

/**
 * The "Nieuws" listing: every post that is not a project write-up.
 * Project posts live on /projecten/ instead, so no post is hidden.
 */
export async function newsPosts(): Promise<Post[]> {
	return (await allPosts()).filter((p) => !p.categories.includes('projects'));
}

/** Post/page summaries: the metadata, without the rendered body or raw frontmatter. */
export function summary(post: Piece): ContentMeta {
	const { html: _html, markdown: _markdown, data: _data, ...meta } = post;
	return meta;
}

const PHOTO_EXT = /\.(jpe?g|png|webp|gif)$/i;
const NOT_A_PHOTO = /(logo|icon|avatar|banner|sidebar|button|favicon|cropped)/i;
/** WordPress thumbnail variants like name-300x194.jpg; the original is kept. */
const WP_THUMBNAIL = /-\d{2,4}x\d{2,4}\.(jpe?g|png|webp)$/i;

const isPhotoFile = (file: string) =>
	PHOTO_EXT.test(file) && !NOT_A_PHOTO.test(file) && !WP_THUMBNAIL.test(file);

/**
 * The picture for a post card: the featured image if set, otherwise the
 * first usable photo in the post's folder (deterministic order).
 */
export async function postImage(post: ContentMeta): Promise<string | null> {
	if (post.ogImage) return post.ogImage;
	const dir = path.join(CONTENT_DIR, 'posts', post.slug);
	if (!existsSync(dir)) return null;
	const files = (await readdir(dir)).filter(isPhotoFile).sort();
	return files.length ? `${mediaBase('post', post.slug)}${files[0]}` : null;
}
