/**
 * End-to-end migration verification. Run after `pnpm build`.
 *
 * 1. Redirect coverage: every migrated piece whose URL changed has a rule.
 * 2. Media: every /media/... reference in content/ exists in src/lib/assets/.
 * 3. Internal links: every same-origin href/src in the built HTML resolves
 *    to a file in .svelte-kit/cloudflare/client (or is a known redirect).
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = path.join(ROOT, '.svelte-kit', 'cloudflare', 'client');
const results = { errors: [], warnings: [], ok: 0 };

async function walk(dir, ext, out = []) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const p = path.join(dir, entry.name);
		if (entry.isDirectory()) await walk(p, ext, out);
		else if (entry.name.endsWith(ext)) out.push(p);
	}
	return out;
}

// ---- 1. redirect coverage ----
const { redirects, manifest } = JSON.parse(
	await readFile(path.join(ROOT, 'content', 'redirects.json'), 'utf8')
);
const rules = new Set(redirects.map((r) => r.from));
for (const m of manifest) {
	// The homepage renders at '/' (slug 'home' is not a route); its manifest
	// entry is an artifact of the slug-based newUrl, not a missing redirect.
	if (m.slug === 'home' && m.kind === 'page') {
		results.ok++;
		continue;
	}
	const oldClean = m.oldUrl.replace(/\/+$/, '');
	const newClean = m.newUrl.replace(/\/+$/, '');
	if (oldClean !== newClean && !rules.has(oldClean)) {
		results.errors.push(`no redirect rule for ${m.kind} ${m.slug}: ${m.oldUrl} -> ${m.newUrl}`);
	} else {
		results.ok++;
	}
}

// ---- 2. media references ----
const mdFiles = await walk(path.join(ROOT, 'content'), '.md');
const mediaRefs = new Set();
for (const file of mdFiles) {
	const md = await readFile(file, 'utf8');
	for (const m of md.matchAll(
		/\/media\/[a-z0-9\-_/.[%]\]() ]+?\.(?:jpe?g|png|webp|gif|pdf|svg)/gi
	)) {
		mediaRefs.add(m[0]);
	}
}
for (const ref of mediaRefs) {
	// /media/(posts|pages)/<slug>/<file> -> content/<kind>/<slug>/images/<file>
	// /media/shared/<file>               -> content/images/<file>
	const m = ref.match(/^\/media\/(posts|pages)\/([^/]+)\/(.+)$/);
	const target = m
		? path.join(ROOT, 'content', m[1], m[2], 'images', m[3])
		: path.join(ROOT, 'content', 'images', ref.replace(/^\/media\/shared\//, ''));
	if (!existsSync(target)) results.errors.push(`media referenced but missing: ${ref}`);
	else results.ok++;
}

// ---- 3. internal links in built HTML ----
// Routes served by the Worker at runtime (prerender = false), so they have
// no static file in the build output.
const workerRoutes = new Set(['/slack', '/slack/verify']);

const knownRedirects = new Set(
	(await readFile(path.join(ROOT, '_redirects'), 'utf8'))
		.split('\n')
		.filter((l) => l.startsWith('/'))
		.map((l) => l.split(' ')[0])
);

const htmlFiles = await walk(OUT, '.html');
for (const file of htmlFiles) {
	const html = await readFile(file, 'utf8');
	const refs = new Set();
	for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) refs.add(m[1]);
	for (const ref of refs) {
		// Skip framework assets and fragment-only links.
		if (ref.startsWith('/_app/') || ref === '/') {
			results.ok++;
			continue;
		}
		// Canonical URLs have no trailing slash; /foo/ would cost a redirect.
		if (/[^/]\/(?:[?#]|$)/.test(ref)) {
			results.errors.push(
				`trailing slash in internal link: ${ref} (linked from ${path.relative(OUT, file)})`
			);
			continue;
		}
		const clean = ref.replace(/[?].*$/, '').replace(/\/+$/, '');
		const candidates = [
			path.join(OUT, ref),
			path.join(OUT, ref, 'index.html'),
			path.join(OUT, `${clean}.html`),
			path.join(OUT, clean, 'index.html')
		];
		if (candidates.some((c) => existsSync(c))) {
			results.ok++;
			continue;
		}
		if (workerRoutes.has(clean)) {
			results.ok++;
			continue;
		}
		if (knownRedirects.has(clean)) {
			results.warnings.push(
				`redirects elsewhere: ${ref} (linked from ${path.relative(OUT, file)})`
			);
			continue;
		}
		// Media lost on the WordPress side: documented in content/missing-media.md.
		// They 404 in production; keep them as warnings, not build errors.
		if (ref.startsWith('/wp-content/uploads/')) {
			results.warnings.push(
				`dead media (documented): ${ref} (linked from ${path.relative(OUT, file)})`
			);
			continue;
		}
		results.errors.push(`broken internal link: ${ref} (linked from ${path.relative(OUT, file)})`);
	}
}

console.log(
	`checked: ${results.ok} OK, ${results.warnings.length} warnings, ${results.errors.length} errors`
);
for (const w of [...new Set(results.warnings)].slice(0, 20)) console.log('  WARN', w);
for (const e of [...new Set(results.errors)].slice(0, 40)) console.log('  ERR ', e);
if (results.errors.length) process.exit(1);
