// POST /api/live/token { cohortId, liveId }: a room token, if the room rules allow it now.
// Checked every time: an active member of this cohort, the session open, and what they may publish.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { ID } from '#lib/domain/doors.ts';
import { liveGrant, livePath } from '#lib/domain/live.ts';
import { lessonDocPath } from '#lib/domain/page.ts';
import { Refused, type Cohort, type Lesson, type LiveSession, type Member } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { livekitReady, livekitUrl, roomToken } from '#lib/server/livekit.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	const refuse = (status: number, key: string) => json({ ok: false, error: key, message: translate(locals.locale, key) }, { status });
	if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) return refuse(415, 'refused.badInput');
	if (!locals.actor) return refuse(401, 'refused.signIn');
	if (!livekitReady) return refuse(503, 'live.noVideo');
	const body = (await request.json().catch(() => null)) as { cohortId?: unknown; liveId?: unknown } | null;
	const { cohortId, liveId } = body ?? {};
	if (typeof cohortId !== 'string' || typeof liveId !== 'string' || !ID.test(cohortId) || !ID.test(liveId)) return refuse(400, 'refused.badInput');

	const [c, m, l] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`), db.doc(livePath(cohortId, liveId)));
	const cohort = c.data() as Cohort | undefined;
	const live = l.data() as LiveSession | undefined;
	// The same answer for "no such session" and "not yours".
	if (!cohort || !live) return refuse(403, 'refused.notInCohort');
	try {
		const lesson = ((await db.doc(lessonDocPath(live.courseId, live.lessonId)).get()).data() as Lesson | undefined) ?? null;
		const grant = liveGrant({ cohort, member: (m.data() as Member | undefined) ?? null, live, lesson }, locals.actor, new Date().toISOString());
		return json({ ok: true, url: livekitUrl, token: await roomToken(grant, locals.user?.name ?? '') });
	} catch (e) {
		if (e instanceof Refused) return refuse(403, e.key);
		throw e;
	}
};
