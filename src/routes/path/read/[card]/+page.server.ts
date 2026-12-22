// My partner's small work, for me to read, ask about once, and hear explained.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { CARD_KEY, cardPath } from '#lib/domain/board.ts';
import { fieldOf } from '#lib/domain/path.ts';
import type { Card, Course } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { renderMarkdown } from '#lib/server/render.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (!CARD_KEY.test(params.card)) return missing();
	const asked = url.searchParams.get('c');
	for (const s of (await seatsOf(db, locals.actor, locals.user)).filter((s) => !asked || s.cohort.id === asked)) {
		const card = (await db.doc(cardPath(s.cohort.id, params.card)).get()).data() as Card | undefined;
		// The reader and guides, and only once it was handed on.
		if (!card?.small || card.ownerId === locals.actor.uid || (card.reviewerId !== locals.actor.uid && !s.guide) || !card.piece?.handedIn || card.stage === 'building') continue;
		const [owner, course] = await db.getAll(db.doc(`cohorts/${s.cohort.id}/members/${card.ownerId}`), db.doc(`courses/${card.lessonId!.split('/')[0]}`));
		return {
			cohortId: s.cohort.id, key: card.key, title: card.title, stage: card.stage, who: String(owner.get('name') ?? ''), field: course.exists ? fieldOf(course.data() as Course) : ('stat' as const), html: renderMarkdown(card.piece.md),
			works: card.review?.works ?? '', question: card.explanation?.questions[0]?.text ?? '', answered: !!card.explanation?.answers?.[0], live: card.explanation?.mode === 'live'
		};
	}
	return missing();
};
