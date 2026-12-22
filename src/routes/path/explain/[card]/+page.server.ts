// Explain, no notes: my own card, its questions, and what became of my answers.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { CARD_KEY, cardPath } from '#lib/domain/board.ts';
import { triesOf } from '#lib/domain/path.ts';
import type { Card, Voice } from '#lib/domain/types.ts';
import { voiceId } from '#lib/domain/voice.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { anyLesson, seatsOf } from '#lib/server/lessons.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const uid = locals.actor.uid;
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (!CARD_KEY.test(params.card)) return missing();
	const seats = (await seatsOf(db, locals.actor, locals.user)).filter((s) => s.me);
	const asked = url.searchParams.get('c');
	for (const { cohort } of asked ? seats.filter((s) => s.cohort.id === asked) : seats) {
		const card = (await db.doc(cardPath(cohort.id, params.card)).get()).data() as Card | undefined;
		if (card?.ownerId !== uid) continue;
		const ex = card.explanation;
		const [courseId, lessonId] = card.lessonId?.split('/') ?? [];
		const [lesson, members, voices] = await Promise.all([
			courseId ? anyLesson(db, courseId, lessonId) : null,
			db.collection(`cohorts/${cohort.id}/members`).get(),
			db.collection(`cohorts/${cohort.id}/voices`).where('userId', '==', uid).get()
		]);
		const name = (u?: string) => (u ? String(members.docs.find((d) => d.id === u)?.get('name') ?? '') : '');
		const left = new Map(voices.docs.map((d) => [d.id, (d.data() as Voice).keep]));
		return {
			cohortId: cohort.id, key: card.key, title: card.title, stage: card.stage, mode: ex?.mode ?? 'recorded', by: name(ex?.by), reader: name(card.reviewerId),
			work: `/made/${card.key}?c=${cohort.id}`, board: `/build?c=${cohort.id}&crew=${card.crewId}&card=${card.key}`,
			back: card.notYet?.why ?? '',
			questions: (ex?.questions ?? []).map((q, i) => ({ text: q.text, file: q.file ? `${q.file}${q.lines ? `:${q.lines}` : ''}` : '', answered: !!ex?.answers?.[i], left: left.get(voiceId(card.key, i)) ?? null })),
			stop: lesson ? (triesOf(lesson).at(-1)?.title ?? '') : '',
			adult: locals.user?.ageBand === 'adult'
		};
	}
	return missing();
};
