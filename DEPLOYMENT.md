# Deployment & handoff — brixel.be on SvelteKit

## What this is

A fully static-generated SvelteKit site (SvelteKit 3, Svelte 5, Tailwind CSS 4)
deployed as a Cloudflare Worker with static assets. Content lives as Markdown
in `content/` — the source of truth — and everything is prerendered at build
time. Server routes exist for future features (forms), not for rendering.

## Build & check commands

```bash
pnpm install        # once
pnpm build          # redirects -> llms -> typecheck -> prerender -> worker
pnpm check          # wrangler types + svelte-check (0 errors expected)
node scripts/verify-migration.mjs   # end-to-end link/redirect/media check (run after build)
pnpm dev            # local dev server
```

## Deploying

1. Create the GitHub repo (`Brixel/website`), push this directory.
2. Deploy with Wrangler: `npx wrangler deploy` (needs `wrangler.jsonc` +
   Cloudflare auth), or connect the repo in the Cloudflare dashboard
   (Workers & Pages → Create → Workers with static assets) with build
   command `pnpm build` and output directory `.svelte-kit/cloudflare/client`.
   Deploy previews per branch come for free with CI mode.
3. Bind the custom domain `www.brixel.be` to the Worker
   (Worker → Settings → Domains & Routes). The zone is already on Cloudflare.
4. Redirect the apex: a Cloudflare Bulk/Dynamic Redirect or Page Rule
   `brixel.be/*` → `https://www.brixel.be/$1` (301).

## Post-deploy (Cloudflare dashboard)

- **Web Analytics**: enable for the zone, copy the token into the beacon
  snippet in `src/app.html` (search for `YOUR_WEB_ANALYTICS_TOKEN`), redeploy.
- **Agent Readiness → Markdown for Agents**: switch on. This serves
  `text/markdown` to agents that ask for it (HTTP content negotiation).
- **Search for Agents**: switch on (informational for AI discoverability).
- Purge any leftover caches for the old WordPress site when decommissioning.

## Open items for a human

1. **Publish dates**: cross-checked against archived WordPress feeds on the
   Wayback Machine — 21 of 21 verifiable posts match their original dates,
   so the 2018–2021 dates (including a cluster of five project posts on
   2019-11-02) are genuine. The three 2025-event posts
   (opendeurdag-2025, autoloze-zondag-2025, soldeerkit-autoloze-zondag)
   plausibly carry their real 2025-08-28 timestamps. The four secret-santa
   posts (2019–2023) were provably backfilled into WordPress in 2025 with
   2025-08-28 timestamps; their original publish dates are unrecoverable.
   We set each to 15 December of its event year so they sort correctly in
   the timeline (an approximation, not the original date); the `updated`
   timestamp still records the 2025 backfill.
2. **24 media files are permanently lost** (deleted from WordPress before any
   backup we have). Full list in `content/missing-media.md`. The affected
   pages carry links that 404 — remove them or leave them as historical.
3. **`bekende-belgen`** was affected by the casino spam injection; it was
   cleaned in WordPress before export. Worth a human read-through.
4. **`sample-page`** is WordPress's default placeholder page ("Sample Page").
   Kept per the "migrate everything" decision — delete
   `content/pages/sample-page/` if you want it gone.
5. The old `/fotos/` gallery plugin was already broken on WordPress; the new
   gallery is auto-generated from post images. Add future photos via posts.

## Writing a new post

Create `content/posts/<my-slug>/post.md`:

```markdown
---
title: 'Mijn titel'
slug: 'my-slug'
kind: 'post'
date: '2026-12-06T20:00:00'
updated: null
author: 'jouw-naam'
categories: ['berichten']
description: 'Korte samenvatting voor kaarten, RSS en zoekindex.'
ogImage: '/media/posts/my-slug/foto.jpg'
oldUrl: null
---

Tekst in Markdown. Afbeeldingen: stop ze in `content/posts/my-slug/images/`
en verwijs naar `/media/posts/my-slug/<bestand>`. Vite bundelt ze mee in de
build en serveert ze op die URL (zie de `mediaBundle` plugin in
`vite.config.ts`).
```

Then run `pnpm build` — search index, sitemap, RSS, llms files and the
gallery all pick the post up automatically. Commit and push.

## Route map

| URL                                                                      | Source                                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `/`                                                                      | custom homepage (FAQ lives in the component)                      |
| `/posts/`, `/posts/<page>/`                                              | Nieuws index (posts without the `projects` category), 12 per page |
| `/posts/<slug>/`                                                         | `content/posts/<slug>/post.md`                                    |
| `/category/<slug>/`                                                      | derived from post categories                                      |
| `/<slug>/`                                                               | `content/pages/<slug>/page.md`                                    |
| `/fotos/`                                                                | auto gallery over all content images                              |
| `/locatie/`                                                              | custom page with embedded OpenStreetMap                           |
| `/projecten/`                                                            | custom timeline: project posts by year, newest first              |
| `/zoek/`                                                                 | client-side search over `/search-index.json`                      |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt` | generated                                                         |
| `_redirects`                                                             | project root, from `content/redirects.json` (90 rules)            |
| `_headers`                                                               | project root, `Link: describedby` + security headers              |
