# Content

All site content lives in this directory as Markdown with YAML frontmatter.
It is the single source of truth: `src/lib/server/content.ts` reads it at
build time and every route is prerendered from it.

## Layout

```
content/
  posts/<slug>/post.md          -> /posts/<slug>/   (route src/routes/posts/[slug]/)
  posts/<slug>/images/          -> /media/posts/<slug>/
  pages/<slug>/page.md          -> /<slug>/
  pages/<slug>/images/          -> /media/pages/<slug>/
  images/                       -> /media/shared/   (images used by several pieces)
  redirects.json                -> _redirects (scripts/generate-redirects.mjs)
  missing-media.md              -> media that 404s on the old site, kept for reference
```

## Frontmatter

Standard keys (written by `scripts/export-wordpress.mjs`):

| key           | meaning                                                      |
| ------------- | ------------------------------------------------------------ |
| `title`       | page/post title                                              |
| `slug`        | URL slug (pages only — posts derive it from the folder name) |
| `kind`        | `post` or `page`                                             |
| `template`    | which route renders the page — see below                     |
| `date`        | published date                                               |
| `updated`     | last-modified date (feeds sitemap `lastmod`)                 |
| `author`      | byline                                                       |
| `categories`  | post categories (feed `/category/<slug>/` pages)             |
| `description` | meta description / search snippet                            |
| `ogImage`     | OpenGraph image (`/media/...`), optional                     |
| `oldUrl`      | WordPress URL, for the redirect map                          |

## The `template` field — where a page ends up

`template: 'default'` (or absent) means the page is rendered as plain
Markdown by the generic route `src/routes/[slug]/+page.svelte`.

Any other value names a **custom route directory** under `src/routes/`:

```yaml
template: 'locatie' # rendered by src/routes/locatie/
```

Custom-template pages are excluded from the generic route automatically
(`standardPages()` in `src/lib/server/content.ts`), and their route loads the
same `page.md` via `getPage(slug)` — using the frontmatter for `<head>` meta
and body intro, plus any extra frontmatter block for structured content.
Example: `pages/locatie/page.md` keeps address, coordinates, parking, bus
stops and available material in a `locatie:` frontmatter block, which
`src/routes/locatie/+page.server.ts` passes to the Svelte template.

Current custom templates: `locatie`, `projecten`, `slack` (the Slack page is
gated behind Cloudflare Turnstile — the invite URL lives only in the
`SLACK_INVITE_URL` Worker env var, never in this file).

So: to change what a page says, edit its Markdown file. If the page has a
`template:` field, the body is the intro paragraph and any extra frontmatter
block is the structured data — both rendered by the route named by the
template.

## Editing rules

- Posts and standard pages: edit the Markdown body directly.
- Custom-template pages: edit the body and/or the extra frontmatter block;
  never edit the generated HTML by hand (there is none — the route renders it).
- Do not re-run `scripts/export-wordpress.mjs` to "refresh" a custom-template
  page: the export preserves `template` and the custom body/frontmatter of
  those pages by design.
- Images referenced from Markdown must live under the piece's `images/`
  folder or in `content/images/` (shared); URLs are `/media/...` and are
  bundled into the build by the `mediaBundle` plugin in `vite.config.ts`.
