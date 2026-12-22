// One thing being made in a workshop: its writer writes it, the team reads it and pins notes.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fieldOf } from '#lib/domain/path.ts';
import type { Card } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { renderMarkdown } from '#lib/server/render.ts';
import { findWorkshop, seen, wordsShown } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f || !/^[A-Z]{2,5}-\d{1,6}$/.test(params.card)) return missing();
	const card = (await db.doc(`cohorts/${f.cohort.id}/cards/${params.card}`).get()).data() as Card | undefined;
	const crew = card && f.cohort.crews.find((c) => c.id === card.crewId);
	const mine = !!card && card.ownerId === f.uid;
	// The team and guides, or its writer even after leaving. Someone else's draft only once it is shown.
	if (!card || !crew?.workshopId || !(mine || f.guide || crew.memberIds.includes(f.uid)) || !(mine || seen(card))) return missing();
	// What I wrote on the way here: my small works in this workshop's lessons.
	const ids = new Set(f.lessons.map((l) => `${f.course.id}/${l.id}`));
	const onWay = mine ? (await db.collection(`cohorts/${f.cohort.id}/cards`).where('ownerId', '==', f.uid).get()).docs.map((d) => d.data() as Card).filter((x) => x.small && x.piece?.md && ids.has(x.lessonId ?? '')).map((x) => ({ key: x.key, title: x.title, md: x.piece!.md })) : [];
	return {
		onWay,
		key: f.key, q: f.many ? `?c=${f.cohort.id}` : '', field: fieldOf(f.course), workshop: f.def.title, makes: f.def.makes, ship: f.lessons.at(-1)?.ship ?? '',
		cohortId: f.cohort.id, crewId: card.crewId, mine, guide: f.guide,
		keep: { ...(card.lessonId ? { lessonId: card.lessonId } : {}), ...(card.reviewerId ? { reviewerId: card.reviewerId } : {}) },
		card: { key: card.key, title: card.title, stage: card.stage, who: f.names[card.ownerId ?? ''] ?? '', md: mine ? (card.piece?.md ?? '') : '', html: card.piece?.md && (mine || wordsShown(card)) ? renderMarkdown(card.piece.md) : '', shown: !!card.piece?.shown, handedIn: !!card.piece?.handedIn, pr: card.pr?.url ?? '', back: mine ? (card.notYet?.why ?? '') : '' },
		notes: (card.notes ?? []).map((n) => ({ id: n.id, kind: n.kind, text: n.text, name: f.names[n.by] ?? '', i: f.w?.memberIds.indexOf(n.by) ?? -1 }))
	};
};
