// The one section of a course that anyone may read. Its author picked it (`face.open`).
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { courseView, openSection } from '#lib/server/shelf.ts';

export const load: PageServerLoad = async ({ params, locals, setHeaders }) => {
	const found = await courseView(db, params.course, false);
	if (!found) error(404, { message: translate(locals.locale, 'see.notFound') });
	const section = await openSection(db, found.course);
	if (!section) redirect(307, `/c/${params.course}`);
	if (!locals.actor) setHeaders({ 'cache-control': 'public, max-age=300' });
	return { found: section, poster: found.view.poster };
};
