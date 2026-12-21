import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Course } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { lessonPage, seatFor, seatsOf } from '#lib/server/lessons.ts';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	// The same answer for "no such lesson" and "not yours": nothing tells an outsider it exists.
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (!SLUG.test(params.course) || !SLUG.test(params.lesson)) missing();

	const seat = seatFor(await seatsOf(db, locals.actor, locals.user), params.course, url.searchParams.get('cohort'));
	if (!seat) missing();
	const course = (await db.doc(`courses/${params.course}`).get()).data() as Course | undefined;
	if (!course) missing();
	const page = await lessonPage(db, seat!, course!, params.lesson, locals.locale, new Date().toISOString());
	if (!page) missing();
	// `me` is the layout's (name, voice): the page keeps only the id, under its own name.
	return { page: page!, uid: locals.actor.uid };
};
