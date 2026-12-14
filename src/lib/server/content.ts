/**
 * Build-time content loader. Reads content/ (the migration source of truth)
 * and returns typed objects with rendered HTML. Only importable from server
 * code: every route is prerendered, so this never runs on the Worker.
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
	date: string;
	updated: string | null;
	author: string | null;
	categories: string[];
	description: string | null;
	ogImage: string | null;
	oldUrl: string;
}

export interface Post extends ContentMeta {
	html: string;
}

export type Page = Post;

marked.setOptions({ gfm: true });

/** Content is trusted (it comes from our own repo), but make images cheap. */
function withLazyImages(html: string): string {
	return html.replaceAll('<img ', '<img loading="lazy" decoding="async" ');
}

function parseFrontmatter(raw: string): { fm: Record<string, unknown>; body: string } {
	const match = raw.match(/^---\n([\s\S]*?)\n---\n\n?/);
	if (!match) throw new Error('missing frontmatter');
	const fm = parseYaml(match[1]) as Record<string, unknown>;
	return { fm, body: raw.slice(match[0].length) };
}

function toDate(value: unknown): string {
	if (value instanceof Date) return value.toISOString();
	return String(value ?? '');
}

async function readPiece(file: string): Promise<Post> {
	const raw = await readFile(file, 'utf8');
	const { fm, body } = parseFrontmatter(raw);
	return {
		title: String(fm.title ?? ''),
		slug: String(fm.slug ?? ''),
		kind: fm.kind === 'page' ? 'page' : 'post',
		date: toDate(fm.date),
		updated: fm.updated ? toDate(fm.updated) : null,
		author: fm.author ? String(fm.author) : null,
		categories: Array.isArray(fm.categories) ? fm.categories.map(String) : [],
		description: fm.description ? String(fm.description) : null,
		ogImage: fm.ogImage ? String(fm.ogImage) : null,
		oldUrl: String(fm.oldUrl ?? ''),
		html: withLazyImages(marked.parse(body, { async: false }) as string)
	};
}

async function readAll(kind: 'post' | 'page'): Promise<Post[]> {
	const dir = path.join(CONTENT_DIR, kind === 'post' ? 'posts' : 'pages');
	if (!existsSync(dir)) return [];
	const out: Post[] = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const file = path.join(dir, entry.name, kind === 'post' ? 'post.md' : 'page.md');
		if (existsSync(file)) out.push(await readPiece(file));
	}
	return out.sort((a, b) => b.date.localeCompare(a.date));
}

let postsCache: Post[] | null = null;
let pagesCache: Post[] | null = null;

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

export async function postsPage(
	page: number,
	perPage = 12
): Promise<{ posts: Post[]; total: number; pages: number }> {
	const posts = await newsPosts();
	return {
		posts: posts.slice((page - 1) * perPage, page * perPage),
		total: posts.length,
		pages: Math.ceil(posts.length / perPage)
	};
}

/** Post summaries: everything except the rendered body. */
export function summary(post: Post): ContentMeta {
	const { html: _html, ...meta } = post;
	return meta;
}

export interface GalleryImage {
	src: string;
	/** Title of the post/page the image belongs to. */
	title: string;
	/** Link to the post/page the image belongs to. */
	link: string;
	date: string;
}

const PHOTO_EXT = /\.(jpe?g|png|webp|gif)$/i;
const NOT_A_PHOTO = /(logo|icon|avatar|banner|sidebar|button|favicon|cropped)/i;
/** WordPress thumbnail variants like name-300x194.jpg — the original is kept. */
const WP_THUMBNAIL = /-\d{2,4}x\d{2,4}\.(jpe?g|png|webp)$/i;

const isPhotoFile = (file: string) =>
	PHOTO_EXT.test(file) && !NOT_A_PHOTO.test(file) && !WP_THUMBNAIL.test(file);

/**
 * The picture for a post card: the featured image if set, otherwise the
 * first usable photo in the post's images/ folder (deterministic order).
 */
export async function postImage(post: ContentMeta): Promise<string | null> {
	if (post.ogImage) return post.ogImage;
	const dir = path.join(CONTENT_DIR, 'posts', post.slug, 'images');
	if (!existsSync(dir)) return null;
	const files = (await readdir(dir)).filter(isPhotoFile).sort();
	return files.length ? `/media/posts/${post.slug}/${files[0]}` : null;
}

/**
 * Every usable photo in content/, newest first, each linked to the piece it
 * belongs to. Powers the /fotos/ gallery page.
 */
export async function mediaGallery(): Promise<GalleryImage[]> {
	const out: GalleryImage[] = [];
	const seen = new Set<string>();
	const add = (item: GalleryImage) => {
		if (seen.has(item.src)) return;
		seen.add(item.src);
		out.push(item);
	};

	for (const kind of ['post', 'page'] as const) {
		const root = path.join(CONTENT_DIR, kind === 'post' ? 'posts' : 'pages');
		if (!existsSync(root)) continue;
		for (const entry of await readdir(root, { withFileTypes: true })) {
			if (!entry.isDirectory()) continue;
			const imagesDir = path.join(root, entry.name, 'images');
			if (!existsSync(imagesDir)) continue;
			const piece = kind === 'post' ? await getPost(entry.name) : await getPage(entry.name);
			if (!piece) continue;
			for (const file of await readdir(imagesDir)) {
				if (!isPhotoFile(file)) continue;
				add({
					src: `/media/${kind === 'post' ? 'posts' : 'pages'}/${entry.name}/${file}`,
					title: piece.title,
					link: kind === 'post' ? `/posts/${piece.slug}/` : `/${piece.slug}/`,
					date: piece.date
				});
			}
		}
	}

	// Shared images (used by several pieces): attribute them to the newest
	// piece that references them in its rendered HTML.
	const sharedRoot = path.join(CONTENT_DIR, 'images');
	if (existsSync(sharedRoot)) {
		const sharedFiles = new Set(
			(await readdir(sharedRoot)).filter((f) => isPhotoFile(f)).map((f) => `/media/shared/${f}`)
		);
		if (sharedFiles.size) {
			const pieces = [...(await allPosts()), ...(await allPages())];
			for (const piece of pieces) {
				for (const match of piece.html.matchAll(/\/media\/shared\/[^"')\s]+/g)) {
					if (!sharedFiles.has(match[0])) continue;
					add({
						src: match[0],
						title: piece.title,
						link: piece.kind === 'post' ? `/posts/${piece.slug}/` : `/${piece.slug}/`,
						date: piece.date
					});
				}
			}
		}
	}

	return out.sort((a, b) => b.date.localeCompare(a.date));
}
