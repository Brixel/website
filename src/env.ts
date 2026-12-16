import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	// Public + static: inlined, so components and prerendered files can use it.
	SITE_ORIGIN: {
		public: true,
		static: true,
		schema: (value) => (value || 'https://www.brixel.be').replace(/\/+$/, ''),
		description:
			'Origin for absolute URLs (canonical, og:url/og:image, sitemap, RSS, llms.txt). CI sets the workers.dev URL until www.brixel.be points to this site.'
	},
	// Not `static`: read from the environment when the build starts, never
	// inlined into the bundle that is deployed to the Worker.
	DELIJN_API_KEY: {
		schema: optional,
		description:
			'De Lijn open data key (data.delijn.be, "Open Data Free"). Used at build time for the bus stops on /locatie; without it, recorded data is used (except in CI).'
	},
	CI: {
		schema: optional,
		description: 'Set by CI runners (GitHub Actions sets CI=true).'
	}
});
