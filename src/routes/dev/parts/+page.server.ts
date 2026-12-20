import type { PageServerLoad } from './$types';
import { laptopOnly } from '#lib/server/laptop.ts';

export const load: PageServerLoad = () => {
	laptopOnly();
	return {};
};
