import { SITE_ORIGIN } from '$app/env/public';

export const prerender = true;

// Prerendered (not a static/ file) so the Sitemap URL follows SITE_ORIGIN.
const body = `# Brixel | Hackerspace Hasselt (${SITE_ORIGIN})
# Search crawlers, including AI search assistants, are welcome.
# Training crawlers are excluded: search=yes, ai-input=yes, ai-train=no.

User-agent: *
Allow: /

# AI search/answer assistants: allowed (they fetch pages for answers)
User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

# Model training crawlers: not allowed (does not affect AI search answers)
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Google-Extended
Disallow: /

# Content usage signals (draft-romm-aipref-contentsignals)
Content-Signal: search=yes, ai-input=yes, ai-train=no

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;

export function GET(): Response {
	return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
