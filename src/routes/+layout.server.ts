import type { LayoutServerLoad } from './$types';
import { DEMO_PEOPLE } from '#lib/server/demo.ts';

export const load: LayoutServerLoad = ({ locals }) => ({
	locale: locals.locale,
	stage: locals.stage,
	me: locals.actor
		? { uid: locals.actor.uid, owner: locals.actor.owner, name: locals.user?.name ?? '', voice: locals.user?.voiceMayBeRecorded === true }
		: null,
	demo:
		locals.stage === 'laptop'
			? DEMO_PEOPLE.map(({ uid, name, role, crew }) => ({ uid, name, role, crew }))
			: null
});
