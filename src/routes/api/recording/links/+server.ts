// GET /api/recording/links?cohort=&live=: links to a ready recording's files, for 20 minutes.
// Asked for again before they run out. The same door as the page: a member of the cohort,
// and the lesson open to them.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { livePath } from '#lib/domain/live.ts';
import { isGuide, isLessonOpen } from '#lib/domain/page.ts';
import type { Cohort, LiveSession, Member } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { maySit } from '#lib/server/workshop.ts';
import { anyLesson } from '#lib/server/lessons.ts';
import { linksFor } from '#lib/server/recordings.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const cohortId = url.searchParams.get('cohort') ?? '';
	const liveId = url.searchParams.get('live') ?? '';
	const missing = () => error(404, { message: 'Not found.' });
	if (!ID.test(cohortId) || !ID.test(liveId)) missing();

	const [cohort, me, liveDoc] = await Promise.all([db.doc(`cohorts/${cohortId}`).get(), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`).get(), db.doc(livePath(cohortId, liveId)).get()]);
	const member = me.data() as Member | undefined;
	const live = liveDoc.data() as LiveSession | undefined;
	const guide = isGuide(member, locals.actor);
	if (!cohort.exists || (!guide && !member?.active) || !live || live.state !== 'ended' || live.recording?.state !== 'ready') missing();
	if (!guide && live!.workshopId) {
		if (!(await maySit(db, cohortId, locals.actor.uid, live!.workshopId, false))) missing();
	} else if (!guide) {
		const lesson = await anyLesson(db, live!.courseId, live!.lessonId);
		if (!lesson || !isLessonOpen(cohort.data() as Cohort, live!.courseId, lesson, new Date().toISOString())) missing();
	}
	return json(linksFor(locals.actor.uid, cohortId, live!, Math.floor(Date.now() / 1000)), { headers: { 'cache-control': 'private, no-store' } });
};
