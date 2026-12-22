// Today became the path (phase 19). Old links, installed apps and notices still arrive here.
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => redirect(307, `/path${url.search}`);
