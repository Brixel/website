// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
		// adapter-cloudflare v9 doesn't pass `platform`: read Worker bindings and
		// secrets via `import { env } from 'cloudflare:workers'` instead.
	}
}

export {};
