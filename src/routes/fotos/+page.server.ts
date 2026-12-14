import { mediaGallery } from '#lib/server/content';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const images = await mediaGallery();
	return {
		images,
		years: [...new Set(images.map((i) => i.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a))
	};
};
