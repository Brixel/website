import { building } from '$app/env';
import type { Handle } from '@sveltejs/kit/hooks';

/** Internal href/src values ending in a slash (the homepage `/` is fine). */
const TRAILING_SLASH_LINK = /(?:href|src)="(\/[^"?#]*[^/"?#]\/)(?:[?#][^"]*)?"/g;

export const handle: Handle = async ({ event, resolve }) => {
	if (!building) return resolve(event);
	// The prerender crawler already fails on broken links and missing media
	// (see handleHttpError in vite.config.ts), but SvelteKit silently redirects
	// /foo/ to /foo. Canonical URLs have no trailing slash, so fail the build
	// on such links instead of shipping a redirect hop.
	return resolve(event, {
		transformPageChunk: ({ html }) => {
			const bad = [...new Set([...html.matchAll(TRAILING_SLASH_LINK)].map((m) => m[1]))];
			if (bad.length) {
				throw new Error(
					`${event.url.pathname} links with a trailing slash: ${bad.join(', ')} (drop the final /)`
				);
			}
			return html;
		}
	});
};
