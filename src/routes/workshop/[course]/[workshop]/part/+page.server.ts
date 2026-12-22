import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Timestamp } from 'firebase-admin/firestore';
import { fieldOf } from '#lib/domain/path.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { doorOf, findWorkshop, piecesOf } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f) error(404, { message: translate(locals.locale, 'page.notFound') });
	const q = f.many ? `?c=${f.cohort.id}` : '';
	// Only the team and guides have pieces to read.
	if (!f.w || (!f.guide && !f.w.memberIds.includes(f.uid))) redirect(303, `/workshop/${f.key}${q}`);
	const beats = await db.collection(`cohorts/${f.cohort.id}/presence`).where('table', '==', `crew-${f.w.crewId}`).get();
	const waiting = beats.docs.filter((d) => d.id !== f.uid && Date.now() - ((d.get('at') as Timestamp | undefined)?.toMillis?.() ?? 0) < 60_000).length;
	const door = await doorOf(f);
	return { pieces: piecesOf(f), people: door.people, evening: door.evening, waiting, field: fieldOf(f.course), key: f.key, title: f.def.title, uid: f.uid, guide: f.guide, cohortId: f.cohort.id, workshopId: f.w.id, crewId: f.w.crewId, q };
};
