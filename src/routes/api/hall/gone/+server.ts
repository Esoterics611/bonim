// POST ?cohort=<id>, sent as the page closes: this person is gone from the hall at once,
// not a minute later. Their own presence only.
import { text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/firebase.ts';

export const POST: RequestHandler = async ({ url, locals }) => {
	const cohortId = url.searchParams.get('cohort') ?? '';
	if (!locals.actor || !/^[A-Za-z0-9-]{1,128}$/.test(cohortId)) return text('', { status: 204 });
	await db.doc(`cohorts/${cohortId}/presence/${locals.actor.uid}`).delete();
	return text('', { status: 204 });
};
