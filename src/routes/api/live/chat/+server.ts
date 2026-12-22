// POST /api/live/chat { cohortId, liveId, body, picture? }: a message in the session's chat.
// Chat is not a command (CLAUDE.md rule 1), but the server still writes it, after the same checks.
// Kept with the live session: cohorts/{c}/channels/live_{l}/messages/{id}.

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { ID } from '#lib/domain/doors.ts';
import { chatBody, livePath } from '#lib/domain/live.ts';
import { isGuide, isLessonOpen } from '#lib/domain/page.ts';
import { Refused, type Cohort, type LiveSession, type Member, type Message } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { maySit } from '#lib/server/workshop.ts';
import { anyLesson } from '#lib/server/lessons.ts';

export const POST: RequestHandler = async ({ request, locals }) => {
	const refuse = (status: number, key: string, vars?: Record<string, number>) => json({ ok: false, error: key, message: translate(locals.locale, key, vars) }, { status });
	if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) return refuse(415, 'refused.badInput');
	if (!locals.actor) return refuse(401, 'refused.signIn');
	const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
	const { cohortId, liveId, body, picture } = b ?? {};
	if (typeof cohortId !== 'string' || typeof liveId !== 'string' || !ID.test(cohortId) || !ID.test(liveId) || typeof body !== 'string' || body.length > 4000) return refuse(400, 'refused.badInput');
	if (picture !== undefined && (typeof picture !== 'string' || !/^[A-Za-z0-9]{20}$/.test(picture))) return refuse(400, 'refused.badInput');

	const [c, m, l] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`), db.doc(livePath(cohortId, liveId)));
	const cohort = c.data() as Cohort | undefined;
	const me = m.data() as Member | undefined;
	const live = l.data() as LiveSession | undefined;
	const guide = isGuide(me, locals.actor);
	if (!cohort || !live || (!me?.active && !guide)) return refuse(403, 'refused.notInCohort');
	if (!guide && live.workshopId) {
		if (!(await maySit(db, cohortId, locals.actor.uid, live.workshopId, false))) return refuse(403, 'refused.notSeated');
	} else if (!guide) {
		const lesson = await anyLesson(db, live.courseId, live.lessonId);
		if (!lesson || !isLessonOpen(cohort, live.courseId, lesson, new Date().toISOString())) return refuse(403, 'refused.lessonClosed');
	}
	if (live.state === 'ended') return refuse(403, 'refused.liveEnded');
	try {
		const id = newId();
		const message: Message = {
			id,
			authorId: locals.actor.uid,
			body: picture && !body.trim() ? '' : chatBody(body),
			at: new Date().toISOString(),
			...(picture ? { files: [{ path: `cohorts/${cohortId}/pictures/${picture}.jpg`, kind: 'image' as const, name: picture }] } : {})
		};
		await db.doc(`cohorts/${cohortId}/channels/live_${liveId}/messages/${id}`).create(message);
		return json({ ok: true, id });
	} catch (e) {
		if (e instanceof Refused) return refuse(400, e.key, e.vars as Record<string, number>);
		throw e;
	}
};
