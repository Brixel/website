# Brixel.be rebuild — build plan

Source spec: the grilling session of 2026-12-06 (decisions summarized below).
Each phase is a ticket; check off when done. Phases 1–3 first, the rest in order.

## Decisions in one paragraph

SvelteKit 3 + Svelte 5 + Tailwind 4, deployed as a Cloudflare Worker with static assets
(`@sveltejs/adapter-cloudflare@9`). All 83 WordPress posts and 26 pages migrate verbatim
(no pruning) from the public `wp-json` REST API into `content/posts/<slug>/post.md` with
per-post `images/` folders; every referenced media file is downloaded into the repo.
Posts live at `/posts/<slug>/` (old flat slugs 301 via redirect map), pages stay 1:1,
category pages stay at `/category/<slug>/`, author pages are dropped (byline in frontmatter).
Dutch only. Redesign: terminal/retro-hacker accents on a clean makerspace base, light
light theme only. Space Grotesk + Inter + JetBrains Mono self-hosted,
existing logo kept. v1 features: open/closed header badge (client-side fetch of
`status.brixel.space`, fallback "meestal open" Tue/Fri from 19:00), client-side search at
`/zoek` (build-time JSON index), full-content RSS, sitemap.xml, OpenGraph, JSON-LD,
llms.txt/llms-full.txt, robots.txt with explicit AI-bot rules and
`Content-Signal: search=yes, ai-input=yes, ai-train=no`. Cloudflare Web Analytics,
no cookie banner. Out of scope: forms, calendar, CMS, English.

## Phase 1 — Scaffold

- [x] SvelteKit project scaffolded with `sv` (minimal template, TypeScript, npm)
- [x] Tailwind CSS 4 + design-token layer (colors, type scale, spacing as CSS custom properties)
- [x] Self-hosted fonts: Space Grotesk, Inter, JetBrains Mono (`font-display: swap`)
- [x] `@sveltejs/adapter-cloudflare@9` wired; everything prerendered; build passes

## Phase 2 — Content migration

- [x] Export script (`scripts/`): pull posts + pages from `brixel.be/wp-json`, strip SiteOrigin/Page-Builder markup, emit Markdown with YAML frontmatter (title, date, author, categories, slug, description, og-image)
- [x] Media download: all referenced images into `content/posts/<slug>/images/` (+ shared folder for site-wide images), URLs rewritten in Markdown
- [x] Suspicious/spam content flagged for human review, never silently rewritten
- [x] Redirect map generated: old flat post slugs -> `/posts/<slug>/`, `/author/*` -> `/`, exceptions (e.g. `/2287/`) covered

## Phase 3 — Routes and content pipeline

- [x] Content loader: read `content/` at build time; typed post/page objects
- [x] Page routes 1:1 (`/<slug>/`), post routes (`/posts/<slug>/`), post index `/posts/` with pagination, category pages `/category/<slug>/`
- [x] Homepage: hero + live status, newcomer block, recent posts, projects teaser, FAQ accordion (accessible markup)

## Phase 4 — v1 features

- [x] Open/closed badge in header (client-side fetch, fallback "meestal open" Tue/Fri from 19:00, neutral unknown state)
- [x] Build-time search index (JSON) + `/zoek` search page, client-side only
- [x] Full-content RSS feed; old `/feed/` redirected
- [x] sitemap.xml; robots.txt with AI-bot rules (disallow GPTBot, ClaudeBot, Google-Extended; allow OAI-SearchBot, Claude-SearchBot, PerplexityBot) + `Content-Signal`
- [x] OpenGraph + JSON-LD (Organization + BlogPosting); llms.txt + llms-full.txt; `_headers` with `Link: <llms.txt>; rel="describedby"`
- [x] Cloudflare Web Analytics snippet (token TODO post-deploy); slimmed cookie-policy page
- [x] Ledenactie-2024 page: dead form replaced with note (mail info@brixel.be)

## Phase 5 — Design polish

- [x] Component library: header (nav, status badge), footer (location, hours, socials, IBAN), post card, pagination, prose styles
- [x] Mobile-first pass
- [x] Accessibility pass: headings, focus states, contrast, reduced motion

## Phase 6 — Verification

- [x] `pnpm build` produces full static output + Worker assets; zero prerender errors
- [x] Redirect map reviewed (scripts/verify-migration.mjs: 0 errors) against the 83+26 source URLs
- [x] RSS/sitemap/llms/robots/headers checked against live build output
- [x] Manual review list handed to Brixel (DEPLOYMENT.md) to Brixel (content flagged in Phase 2 + post-deploy Cloudflare toggles)

## Deferred (not tickets)

Forms (SvelteKit server routes), event calendar, CMS layer, `/en`, sitemap ping, WXR fallback export.
