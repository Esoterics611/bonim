// The courses, from inside (atlas/ONBOARDING.md, screen 6): mine, whole, and what else there is to choose.
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { coursesInside } from '#lib/server/shelf.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.actor) redirect(303, '/');
	const seats = await seatsOf(db, locals.actor, locals.user);
	return { ...(await coursesInside(db, seats, locals.actor.uid, new Date().toISOString())), groups: seats.length };
};
