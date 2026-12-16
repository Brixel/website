import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const MEDIA_SOURCE = path.resolve('content');

const MIME: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.gif': 'image/gif',
	'.svg': 'image/svg+xml',
	'.avif': 'image/avif'
};

/**
 * Media lives next to the Markdown file it belongs to and is bundled by Vite:
 *
 *   content/posts/<slug>/<file> -> /media/posts/<slug>/<file>
 *   content/pages/<slug>/<file> -> /media/pages/<slug>/<file>
 *
 * (Only files with a MIME type below count as media; post.md/page.md don't.)
 */
const MEDIA_ROUTE = /^(posts|pages)\/([^/]+)\/(.+)$/;

/** content-relative path -> emitted fileName, or null for non-media files. */
function mediaNameFor(rel: string): string | null {
	return MEDIA_ROUTE.test(rel) ? rel.replace(MEDIA_ROUTE, 'media/$1/$2/$3') : null;
}

/** Public /media/... URL -> file in content/, or null (also guards traversal). */
function mediaPathFor(url: string): string | null {
	const m = url.match(/^\/?media\/(posts|pages)\/([^/]+)\/(.+)$/);
	if (!m || !MIME[path.extname(m[3]).toLowerCase()]) return null;
	const root = path.join(MEDIA_SOURCE, m[1], m[2]);
	const file = path.join(root, ...m[3].split('/'));
	return file.startsWith(root + path.sep) ? file : null;
}

/**
 * In dev there is no build output, so serve /media/... straight from
 * content/ (mirroring what mediaBundle() emits in production).
 */
function mediaDevServer(): Plugin {
	return {
		name: 'brixel-media-dev',
		apply: 'serve',
		configureServer(server) {
			return () => {
				server.middlewares.use((req, res, next) => {
					const url = req.url?.split('?')[0];
					if (!url?.startsWith('/media/')) return next();
					const file = mediaPathFor(decodeURIComponent(url));
					if (!file) return next();
					readFile(file)
						.then((buf) => {
							res.setHeader(
								'Content-Type',
								MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream'
							);
							res.end(buf);
						})
						.catch(() => next());
				});
			};
		}
	};
}

/**
 * Bundles the media files that live in content/ into the build output at
 * their public /media/... URLs. This replaces the old sync-media script:
 * content/ stays the single source of truth, nothing is mirrored anywhere.
 */
function mediaBundle(): Plugin {
	return {
		name: 'brixel-media-bundle',
		apply: 'build',
		async buildStart() {
			const walk = async (dir: string) => {
				for (const entry of await readdir(dir, { withFileTypes: true })) {
					const full = path.join(dir, entry.name);
					if (entry.isDirectory()) {
						await walk(full);
					} else if (MIME[path.extname(entry.name).toLowerCase()]) {
						const rel = path.relative(MEDIA_SOURCE, full).split(path.sep).join('/');
						const fileName = mediaNameFor(rel);
						if (fileName) {
							this.emitFile({ type: 'asset', fileName, source: await readFile(full) });
						}
					}
				}
			};
			await walk(MEDIA_SOURCE);
		}
	};
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		mediaDevServer(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			prerender: {
				handleHttpError: ({ status, path, message }) => {
					// Links to media that was permanently lost on the WordPress side
					// (see content/missing-media.md). They 404 in production too;
					// the crawler must not treat them as missing pages.
					if (path.replace(/\/+$/, '').startsWith('/wp-content/uploads/')) {
						console.warn(`skipping dead media link: ${path}`);
						return;
					}
					throw new Error(`prerender ${status} ${path}: ${message}`);
				}
			}
		}),
		// Bundles the media files from content/ into the build at /media/... URLs.
		mediaBundle()
	],
	build: {
		// Media is referenced by stable URLs (/media/...), never inlined.
		assetsInlineLimit: 0
	}
});
