// Desk → מערכת: whether this server is set up, for the owner. Names and codes, never values.
import type { PageServerLoad } from './$types';
import { ownerOnly } from '#lib/server/authoring.ts';
import { checks, release } from '#lib/server/system.ts';

export const load: PageServerLoad = async ({ locals, depends }) => {
	ownerOnly(locals, '/desk/system');
	depends('app:system');
	return { checks: await checks(), release, stage: process.env.STAGE ?? 'laptop' };
};
