// A member's path as they see it, for a guide of their cohort (phase 19, P-G1). Read only.
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { BANDS } from '#lib/app/path/draw.ts';
import { isGuide } from '#lib/domain/page.ts';
import { fieldOf, isFirstDay, pathOf } from '#lib/domain/path.ts';
import type { Cohort, Member } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { readPath } from '#lib/server/path.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const c = url.searchParams.get('c') ?? '';
	const no = () => error(404, { message: 'Not found.' });
	if (!locals.actor || !ID.test(c) || !ID.test(params.uid)) no();
	const [co, mine, theirs] = await db.getAll(db.doc(`cohorts/${c}`), db.doc(`cohorts/${c}/members/${locals.actor!.uid}`), db.doc(`cohorts/${c}/members/${params.uid}`));
	const cohort = co.data() as Cohort | undefined;
	const member = theirs.data() as Member | undefined;
	if (!cohort || !member || !isGuide((mine.data() as Member | undefined) ?? null, locals.actor!)) return no();
	const read = await readPath(db, cohort, params.uid, new Date().toISOString());
	const stops = pathOf(read.input);
	const taught = new Set(read.input.courses.map((x) => fieldOf(x.course)));
	return { cohortId: c, name: member.name, away: read.input.away, first: isFirstDay(stops), stops, bands: BANDS.filter((f) => taught.has(f)), timeZone: cohort.timeZone };
};
