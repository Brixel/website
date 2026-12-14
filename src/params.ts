import { defineParams } from '@sveltejs/kit/params';

/**
 * Route param matchers (Kit 3 style). Used by dynamic route segments like
 * /posts/[page=integer]/. A matcher returns the parsed param value, or
 * undefined when the segment must not match.
 */
export const params = defineParams({
	/** Positive integers without a leading zero, e.g. 2, 10, 42. */
	integer: (value) => (/^\d+$/.test(value) && !/^0\d/.test(value) ? Number(value) : undefined)
});
