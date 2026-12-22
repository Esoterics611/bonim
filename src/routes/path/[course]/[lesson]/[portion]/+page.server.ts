import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Course } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { seatFor, seatsOf } from '#lib/server/lessons.ts';
import { tryPage } from '#lib/server/try.ts';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const load: PageServerLoad = async ({ params, url, locals, depends }) => {
	depends('try');
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	// The same answer for "no such try" and "not yours", as on the lesson page.
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (![params.course, params.lesson, params.portion].every((s) => SLUG.test(s))) missing();
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seatFor(seats, params.course, url.searchParams.get('cohort'));
	const course = seat && ((await db.doc(`courses/${params.course}`).get()).data() as Course | undefined);
	const found = course && (await tryPage(db, seat, course, params.lesson, params.portion, locals.locale, new Date().toISOString(), seats.length > 1));
	if (!found) return missing();
	return { found, uid: locals.actor.uid, q: seats.length > 1 ? `?cohort=${seat!.cohort.id}` : '' };
};
