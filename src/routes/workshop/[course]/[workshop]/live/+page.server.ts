import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { localDate } from '#lib/domain/page.ts';
import { pairOn } from '#lib/domain/pairs.ts';
import { fieldOf } from '#lib/domain/path.ts';
import type { Pair } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { findWorkshop, openNow, pageBlocks } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f) error(404, { message: translate(locals.locale, 'page.notFound') });
	const q = f.many ? `?c=${f.cohort.id}` : '';
	const seated = f.guide || !!f.w?.memberIds.includes(f.uid);
	// Looking in: the guide opened this evening to the cohort.
	if (!f.w || (!seated && !(await openNow(f)))) redirect(303, `/workshop/${f.key}${q}`);
	const pairs = (await db.collection(`cohorts/${f.cohort.id}/pairs`).where('memberIds', 'array-contains', f.uid).get()).docs.map((d) => d.data() as Pair);
	const pair = pairOn(pairs, f.uid, localDate(new Date().toISOString(), f.cohort.timeZone));
	// The pages of its lessons, as anyone may read them: one can be opened for everyone.
	const lessons = seated ? f.lessons.map((l) => ({ id: l.id, title: f.course.lessons.find((x) => x.id === l.id)?.title ?? l.title, blocks: pageBlocks(l, f.course.id) })) : [];
	return {
		lessons,
		listener: !seated,
		cohortId: f.cohort.id, workshopId: f.w.id, crewId: f.w.crewId, key: f.key, title: f.def.title, field: fieldOf(f.course), guide: f.guide, uid: f.uid, voice: locals.user?.voiceMayBeRecorded === true, timeZone: f.cohort.timeZone, q,
		pair: pair ? { id: pair.id, partners: pair.memberIds.filter((m) => m !== f.uid).map((m) => f.names[m] ?? '') } : null
	};
};
