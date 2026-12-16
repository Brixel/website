// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		interface Platform {
			// Cloudflare Worker bindings (wrangler.jsonc vars + secrets) plus the
			// custom keys used by the /slack/ Turnstile gate (see DEPLOYMENT.md).
			env: Env & {
				PUBLIC_TURNSTILE_SITE_KEY?: string;
				TURNSTILE_SECRET_KEY?: string;
				SLACK_INVITE_URL?: string;
			};
		}
	}
}

export {};
