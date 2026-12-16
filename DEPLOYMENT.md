# Deployment & handoff — brixel.be on SvelteKit

## What this is

A fully static-generated SvelteKit site (SvelteKit 3, Svelte 5, Tailwind CSS 4)
deployed as a Cloudflare Worker with static assets. Content lives as Markdown
in `content/` — the source of truth — and everything is prerendered at build
time. Server routes exist for future features (forms), not for rendering.

## Build & check commands

```bash
pnpm install        # once
pnpm build          # typecheck -> prerender (fails on broken or trailing-slash links) -> worker
pnpm check          # wrangler types + svelte-check (0 errors expected)
pnpm dev            # local dev server
```

## Deploying

Deployment runs from **GitHub Actions** (`.github/workflows/deploy.yml`), not from
the Cloudflare dashboard:

- **push to `main`** → `pnpm check` → `pnpm build` → `wrangler deploy` (Worker `website`, assets from `.svelte-kit/cloudflare/client`).
- **pull request** → same checks/build → `wrangler preview`: a Worker Preview of
  `website` named after the branch, at `https://<branch>-website.<account>.workers.dev`
  (e.g. `feat/add-test-page` → `feat-add-test-page-website.brixel.workers.dev`).
  Production is not touched. The URL is posted as a PR comment, and the Preview
  is deleted when the PR is closed. Preview settings come from the `previews`
  block in `wrangler.jsonc`; Worker secrets are **not** inherited, set them once
  in the Preview base config so `/slack/verify` works on previews:
  `npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY` and
  `npx wrangler preview base-config secret put SLACK_INVITE_URL`.

### One-time setup

1. The repo `Brixel/website` exists; push this directory.
2. Create a Cloudflare **API token** (My Profile → API Tokens → "Edit Cloudflare
   Workers" template, scoped to account `6a7d1bea7575d0a8cc47852e466eb6ea` — the
   `account_id` in `wrangler.jsonc`) and add it as GitHub repo secret
   **`CLOUDFLARE_API_TOKEN`** (Settings → Secrets and variables → Actions).
   The workflow authenticates wrangler with it.
3. Worker secrets are **not** synced by CI — set them once per Worker with
   `npx wrangler secret put TURNSTILE_SECRET_KEY` and
   `npx wrangler secret put SLACK_INVITE_URL` (see Turnstile below).
   3b. Add GitHub repo secret **`DELIJN_API_KEY`** (free "Open Data Free" key from
   https://data.delijn.be). The build fetches the bus stops and lines near
   Brixel for `/locatie` with it (`src/lib/server/delijn.ts`) and fails in CI
   without it. Locally it is optional: put it in `.env`, or leave it out and
   the build uses the recorded responses in `src/lib/server/delijn.fixture.json`.
4. Bind the custom domain `www.brixel.be` to the Worker `website`
   (Worker → Settings → Domains & Routes). The zone is already on Cloudflare.
5. Redirect the apex: a Cloudflare Bulk/Dynamic Redirect or Page Rule
   `brixel.be/*` → `https://www.brixel.be/$1` (301).
6. Set `SITE_ORIGIN: https://www.brixel.be` in `.github/workflows/deploy.yml`
   (it points at `https://website.brixel.workers.dev` until the domain switch).
   It is the origin of every absolute URL: canonical, `og:url`/`og:image`,
   sitemap, RSS, `robots.txt` and `llms.txt` (declared in `src/env.ts`).

Local equivalent: `pnpm build && pnpm exec wrangler deploy` (production) or
`pnpm build && pnpm exec wrangler preview --name <name>` (a Preview),
`pnpm preview` for a local `wrangler dev`.

## Post-deploy (Cloudflare dashboard)

- **Web Analytics**: enable for the zone, copy the token into the beacon
  snippet in `src/app.html` (search for `YOUR_WEB_ANALYTICS_TOKEN`), redeploy.
- **Turnstile (Slack invite gate on `/slack`)**:
  1. Cloudflare dashboard → Turnstile → Add site, copy the **sitekey** into
     `PUBLIC_TURNSTILE_SITE_KEY` in `wrangler.jsonc` `vars` and push (the deploy
     workflow ships it). The `/slack` page is prerendered, so the sitekey is
     baked into its HTML at build time; changing it needs a rebuild.
  2. Set the widget's secret on the Worker once:
     `npx wrangler secret put TURNSTILE_SECRET_KEY`.
  3. Add **`SLACK_INVITE_URL`** the same way, with a fresh
     `https://join.slack.com/t/brixel/shared_invite/...` link (rotate the old one
     in Slack admin). Without it, a fallback link baked into the Worker is used.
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
5. The `/fotos/` gallery and `/meme-kitchen/` page were removed in 2026-12
   (301 → `/` and `/locatie/#food` respectively). Photos now live only in
   their post folders; food info lives on the Locatie page.

## Writing a new post

Create `content/posts/<my-slug>/post.md`:

```markdown
---
title: 'Mijn titel'
kind: 'post'
date: '2026-12-06T20:00:00'
updated: null
author: 'jouw-naam'
categories: ['berichten']
description: 'Korte samenvatting voor kaarten, RSS en zoekindex.'
ogImage: './foto.jpg'
oldUrl: null
---

Tekst in Markdown. Afbeeldingen: zet ze naast `post.md` in
`content/posts/my-slug/` en verwijs ernaar met `![](./foto.jpg)`. Vite bundelt
ze mee in de build (op `/media/posts/my-slug/foto.jpg`, zie de `mediaBundle`
plugin in `vite.config.ts`).
```

The folder name (`content/posts/my-slug/`) **is** the slug — there is no `slug:`
frontmatter field for posts. Then run `pnpm build` — search index, sitemap, RSS
and llms files all pick the post up automatically. Commit and push.

## Route map

| URL                                                                      | Source                                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `/`                                                                      | custom homepage (FAQ lives in the component)                      |
| `/posts`, `/posts?page=<n>`                                              | Nieuws index (posts without the `projects` category), 12 per page |
| `/posts/<slug>`                                                          | `content/posts/<slug>/post.md`                                    |
| `/category/<slug>`                                                       | derived from post categories                                      |
| `/<slug>`                                                                | `content/pages/<slug>/page.md`                                    |
| `/locatie`                                                               | custom page (map, parking, food) from `page.md` frontmatter       |
| `/projecten`                                                             | custom timeline: project posts by year, newest first              |
| `/slack`                                                                 | Turnstile invite gate, prerendered; `/slack/verify` on the Worker |
| `/zoek`                                                                  | client-side search over `/search-index.json`                      |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt` | generated                                                         |
| `_redirects`                                                             | hand-edited, project root (old WordPress URLs)                    |
| `_headers`                                                               | project root, `Link: describedby` + security headers              |
