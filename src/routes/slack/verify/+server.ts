import { json } from '@sveltejs/kit';

import type { RequestHandler } from './$types';

// Runs on the Worker (not prerendered): verifies the Turnstile token with
// Cloudflare and only then hands out the Slack invite URL. The secret and the
// invite URL come from Worker env (see DEPLOYMENT.md):
//   wrangler secret put TURNSTILE_SECRET_KEY
//   wrangler secret put SLACK_INVITE_URL
// PUBLIC_TURNSTILE_SITE_KEY goes in wrangler.jsonc `vars`.
export const prerender = false;

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Fallback so the gate works before the secret is configured; override with
// the SLACK_INVITE_URL env var (a re-generated invite link).
const FALLBACK_INVITE_URL =
	'https://join.slack.com/t/brixel/shared_invite/zt-2xdgxf1k2-lFrJmpvv0x2HqSXyxmS1Qw';

export const POST: RequestHandler = async ({ request, platform }) => {
	const secret = platform?.env.TURNSTILE_SECRET_KEY ?? '';
	const inviteUrl = platform?.env.SLACK_INVITE_URL ?? FALLBACK_INVITE_URL;

	const body = (await request.json().catch(() => null)) as { token?: string } | null;
	const token = body?.token ?? '';
	if (!secret || !token) {
		return json({ ok: false, error: 'Verificatie mislukt, probeer het opnieuw.' }, { status: 400 });
	}

	try {
		const res = await fetch(SITEVERIFY, {
			method: 'POST',
			headers: { 'content-type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({ secret, response: token })
		});
		const result = (await res.json()) as { success?: boolean };
		if (result.success) return json({ ok: true, url: inviteUrl });
		return json({ ok: false, error: 'Verificatie mislukt, probeer het opnieuw.' }, { status: 403 });
	} catch {
		return json({ ok: false, error: 'Verificatie-endpoint onbereikbaar.' }, { status: 502 });
	}
};
