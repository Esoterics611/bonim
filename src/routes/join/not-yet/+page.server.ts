import type { PageServerLoad } from './$types';
import { CLEAR_KEPT_PAGES } from '#lib/server/session.ts';

// Nothing of the visit stays on the device either.
export const load: PageServerLoad = ({ setHeaders }) => {
	setHeaders(CLEAR_KEPT_PAGES);
};
