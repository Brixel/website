import { getPage, summary } from '#lib/server/content';
import { busStopsNear } from '#lib/server/delijn';

import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

/**
 * Structured content of content/pages/locatie/page.md: the `locatie:` block
 * in its frontmatter. The markdown file is the single place to edit address,
 * coordinates, parking, public transport and available material.
 */
export interface LocatieData {
	lat: number;
	lon: number;
	w3w: { label: string; url: string };
	pluscode: { label: string; url: string };
	address: string[];
	firstVisit: string;
	train: { name: string; url: string; note: string };
	parking: { name: string; lat: number; lon: number; note: string }[];
	funTransport: { title: string; body: string }[];
	materiaal: string[];
	photo: { src: string; alt: string };
	food: {
		intro: string[];
		takeout: {
			title: string;
			places: {
				name: string;
				type?: string;
				address: string;
				url: string;
				distance?: string;
				phone?: string;
				website?: string;
				note?: string;
			}[];
		}[];
	};
}

export const load: PageServerLoad = async () => {
	const page = await getPage('locatie');
	if (!page || page.template !== 'locatie') error(404, 'Pagina niet gevonden');
	const locatie = page.data.locatie as LocatieData;
	return {
		page: { ...summary(page), html: page.html },
		locatie,
		// Live from De Lijn open data at build time (see src/lib/server/delijn.ts).
		busStops: await busStopsNear(locatie.lat, locatie.lon)
	};
};
