import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
// The hall became Who is here (phase 23). Its talk stays at /hall/[channel].
export const load: PageServerLoad = ({ url }) => redirect(308, `/here${url.search}`);
