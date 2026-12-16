/**
 * Bus stops and lines near Brixel, from De Lijn open data (Open Data Kern
 * API, https://data.delijn.be, licence ODC-BY: attribution required).
 *
 * Fetched at build time: the Locatie page is prerendered, so this runs once
 * per build and never on the Worker. Needs DELIJN_API_KEY (free "Open Data
 * Free" subscription). Without a key, local builds replay the recorded real
 * responses in delijn.fixture.json; CI builds fail instead, so mock data can
 * never reach production.
 */
import { CI, DELIJN_API_KEY } from '$app/env/private';
import fixture from './delijn.fixture.json';

const BASE = 'https://api.delijn.be/DLKernOpenData/api/v1';

export interface BusLine {
	/** Public line number as shown on the bus, e.g. "35c" or "Flex". */
	number: string;
	description: string;
	flex: boolean;
}

export interface BusStop {
	name: string;
	/** Walking-ish distance in metres (straight line, per De Lijn). */
	distance: number;
	url: string;
	lines: BusLine[];
}

interface NearbyResponse {
	haltes: { type: string; id: string; naam: string; afstand: number }[];
}
interface LineDirectionsResponse {
	lijnrichtingen: { entiteitnummer: string; lijnnummer: string }[];
}
interface LineResponse {
	lijnnummerPubliek: string;
	omschrijving: string;
	bedieningtype: string;
	publiek: boolean;
}

type Get = <T>(path: string) => Promise<T>;

function apiGet(key: string): Get {
	return async (path) => {
		const res = await fetch(BASE + path, { headers: { 'Ocp-Apim-Subscription-Key': key } });
		if (!res.ok) throw new Error(`De Lijn API ${res.status} for ${path}`);
		return res.json();
	};
}

const fixtureGet: Get = async (path) => {
	const hit = (fixture as Record<string, unknown>)[path];
	if (hit === undefined) throw new Error(`delijn.fixture.json has no response for ${path}`);
	return hit as never;
};

/** "35c" < "91" < "414" < "Flex": numeric part first, then the rest. */
const byLineNumber = (a: BusLine, b: BusLine) =>
	Number(a.flex) - Number(b.flex) ||
	(parseInt(a.number) || Infinity) - (parseInt(b.number) || Infinity) ||
	a.number.localeCompare(b.number);

export async function busStopsNear(lat: number, lon: number, radius = 600): Promise<BusStop[]> {
	const key = DELIJN_API_KEY;
	if (!key && CI) {
		throw new Error('DELIJN_API_KEY is not set: refusing to build with mock De Lijn data in CI');
	}
	if (!key)
		console.warn('DELIJN_API_KEY not set: using recorded De Lijn data (delijn.fixture.json)');
	const get = key ? apiGet(key) : fixtureGet;

	const nearby = await get<NearbyResponse>(
		`/haltes/indebuurt/${lat},${lon}?radius=${radius}&maxAantalHaltes=20`
	);
	// A stop has one platform (id) per direction under the same name: merge them.
	const byName = new Map<string, { ids: string[]; distance: number }>();
	for (const h of nearby.haltes.filter((h) => h.type === 'DELIJN')) {
		const stop = byName.get(h.naam) ?? { ids: [], distance: h.afstand };
		stop.ids.push(h.id);
		stop.distance = Math.min(stop.distance, h.afstand);
		byName.set(h.naam, stop);
	}

	const lineDirections = new Map<string, string[]>();
	for (const { ids } of byName.values()) {
		for (const id of ids) {
			const res = await get<LineDirectionsResponse>(`/haltes/4/${id}/lijnrichtingen`);
			lineDirections.set(
				id,
				res.lijnrichtingen.map((l) => `${l.entiteitnummer}/${l.lijnnummer}`)
			);
		}
	}

	const lineInfo = new Map<string, BusLine | null>();
	for (const ref of new Set([...lineDirections.values()].flat())) {
		const l = await get<LineResponse>(`/lijnen/${ref}`);
		lineInfo.set(
			ref,
			l.publiek
				? {
						number: l.lijnnummerPubliek,
						description: l.omschrijving,
						flex: l.bedieningtype === 'FLEX'
					}
				: null
		);
	}

	return [...byName]
		.map(([name, { ids, distance }]) => {
			const lines = new Map<string, BusLine>();
			for (const ref of ids.flatMap((id) => lineDirections.get(id) ?? [])) {
				const line = lineInfo.get(ref);
				if (line) lines.set(`${line.number} ${line.description}`, line);
			}
			return {
				name,
				distance,
				// The closest platform's page on delijn.be (timetables, real-time).
				url: `https://www.delijn.be/nl/haltes/${ids[0]}/`,
				lines: [...lines.values()].sort(byLineNumber)
			};
		})
		.filter((s) => s.lines.length)
		.sort((a, b) => a.distance - b.distance);
}
