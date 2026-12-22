// A work of mine, with everything around it: who read it, my voice, its marks, the notes on it.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { CARD_KEY, cardPath } from '#lib/domain/board.ts';
import { fieldOf } from '#lib/domain/path.ts';
import type { Card, Course, Voice } from '#lib/domain/types.ts';
import { voiceId } from '#lib/domain/voice.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { renderMarkdown } from '#lib/server/render.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.user) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const uid = locals.user.id;
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	if (!CARD_KEY.test(params.card)) return missing();
	const asked = url.searchParams.get('c');
	for (const c of locals.user.cohortIds.filter((id) => !asked || id === asked)) {
		const card = (await db.doc(cardPath(c, params.card)).get()).data() as Card | undefined;
		if (card?.ownerId !== uid) continue;
		const [members, voices, course] = await Promise.all([
			db.collection(`cohorts/${c}/members`).get(),
			db.collection(`cohorts/${c}/voices`).where('userId', '==', uid).get(),
			card.lessonId ? db.doc(`courses/${card.lessonId.split('/')[0]}`).get() : null
		]);
		// Someone who left keeps their work, without the others' names and notes.
		const active = members.docs.find((d) => d.id === uid)?.get('active') === true;
		const name = (u?: string) => (u && active ? String(members.docs.find((d) => d.id === u)?.get('name') ?? '') : '');
		const left = new Map(voices.docs.map((d) => [d.id, d.data() as Voice]));
		return {
			cohortId: c, key: card.key, title: card.title, why: card.why, done: card.stage === 'shipped', at: card.movedAt,
			field: course?.exists ? fieldOf(course.data() as Course) : ('stat' as const),
			html: card.piece?.md ? renderMarkdown(card.piece.md) : '', pr: card.pr?.url ?? '',
			reader: name(card.reviewerId ?? card.pr?.approvedBy), written: !!card.piece && !card.pr,
			answers: (card.explanation?.questions ?? []).flatMap((q, i) => {
				const v = left.get(voiceId(card.key, i));
				return card.explanation?.answers?.[i] ? [{ i, text: q.text, left: v?.keep ?? null, thanks: v?.thanks.length ?? 0 }] : [];
			}),
			// A voice left before a "not yet" may stand with no answer beside it: it can still come down.
			others: [...left.values()].filter((v) => v.cardKey === card.key && !card.explanation?.answers?.[Number(v.id.split('-').at(-1))]).map((v) => ({ id: v.id, question: v.question })),
			score: card.score ? { works: card.score.works, clear: card.score.clear, tested: card.score.tested, explained: card.score.explained, note: card.score.note, by: name(card.score.by) } : null,
			notes: (active ? (card.notes ?? []) : []).map((n) => ({ id: n.id, kind: n.kind, text: n.text, name: name(n.by), i: Math.max(0, members.docs.findIndex((d) => d.id === n.by)) }))
		};
	}
	return missing();
};
