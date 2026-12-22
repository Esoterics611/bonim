// GET /api/guess?cohort&course&lesson&block: how the group split on a guess, as counts and never
// names, to someone who has answered (or a guide). The same answer for "no" of every kind.
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isGuide } from '#lib/domain/page.ts';
import type { Member } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { splitOf } from '#lib/server/guesses.ts';
import { anyLesson } from '#lib/server/lessons.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;

export const GET: RequestHandler = async ({ url, locals }) => {
	const [cohort, course, lesson, block] = ['cohort', 'course', 'lesson', 'block'].map((k) => url.searchParams.get(k) ?? '');
	const no = () => json({ ok: false }, { status: 404 });
	if (!locals.actor || ![cohort, course, lesson, block].every((s) => ID.test(s))) return no();
	const me = (await db.doc(`cohorts/${cohort}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
	const guide = isGuide(me ?? null, locals.actor);
	if (!guide && !me?.active) return no();
	const play = (await anyLesson(db, course, lesson))?.blocks.find((b) => b.id === block)?.play;
	const split = play?.tool === 'guess' ? await splitOf(db, cohort, course, lesson, block, play, locals.actor.uid, guide) : null;
	return split ? json(split) : no();
};
