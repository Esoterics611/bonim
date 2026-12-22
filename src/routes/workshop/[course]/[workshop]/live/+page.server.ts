import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { localDate } from '#lib/domain/page.ts';
import { pairOn } from '#lib/domain/pairs.ts';
import { fieldOf } from '#lib/domain/path.ts';
import type { Pair } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { findWorkshop } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f) error(404, { message: translate(locals.locale, 'page.notFound') });
	const q = f.many ? `?c=${f.cohort.id}` : '';
	if (!f.w || (!f.guide && !f.w.memberIds.includes(f.uid))) redirect(303, `/workshop/${f.key}${q}`);
	const pairs = (await db.collection(`cohorts/${f.cohort.id}/pairs`).where('memberIds', 'array-contains', f.uid).get()).docs.map((d) => d.data() as Pair);
	const pair = pairOn(pairs, f.uid, localDate(new Date().toISOString(), f.cohort.timeZone));
	return {
		cohortId: f.cohort.id, workshopId: f.w.id, crewId: f.w.crewId, key: f.key, title: f.def.title, field: fieldOf(f.course), guide: f.guide, uid: f.uid, voice: locals.user?.voiceMayBeRecorded === true, timeZone: f.cohort.timeZone, q,
		pair: pair ? { id: pair.id, partners: pair.memberIds.filter((m) => m !== f.uid).map((m) => f.names[m] ?? '') } : null
	};
};
