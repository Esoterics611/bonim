import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
// Me became What I made (phase 22); its settings are at the bottom of it.
export const load: PageServerLoad = () => redirect(308, '/made');
