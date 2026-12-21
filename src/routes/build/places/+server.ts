// GET /build/places?c=&key=  Where to ask about a card's change: the pull request's added lines,
// longest function first (suggestPlaces). Crew repositories are public, so GitHub answers without
// a key (60 requests an hour per server). Empty when GitHub does not answer: the guide types a place.
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { CARD_KEY, cardPath, suggestPlaces, type ChangedFile } from '#lib/domain/board.ts';
import { isGuide } from '#lib/domain/page.ts';
import { LEVEL_ORDER } from '#lib/domain/points.ts';
import type { Card, Cohort, Member } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const c = url.searchParams.get('c') ?? '';
	const key = url.searchParams.get('key') ?? '';
	if (!/^[A-Za-z0-9-]{1,128}$/.test(c) || !CARD_KEY.test(key)) error(400, { message: 'Bad request.' });
	const [co, ca, m] = await db.getAll(db.doc(`cohorts/${c}`), db.doc(cardPath(c, key)), db.doc(`cohorts/${c}/members/${locals.actor.uid}`));
	const cohort = co.data() as Cohort | undefined;
	const card = ca.data() as Card | undefined;
	const me = (m.data() as Member | undefined) ?? null;
	if (!cohort || !card || !(isGuide(me, locals.actor) || (me?.active && LEVEL_ORDER.indexOf(me.level) >= 2))) error(404, { message: 'Not found.' });
	const repo = cohort.crews.find((x) => x.id === card.crewId)?.repo ?? /github\.com\/([^/]+\/[^/]+)\/pull\//.exec(card.pr?.url ?? '')?.[1];
	if (!repo || !card.pr) return json({ places: [] });
	try {
		const res = await fetch(`https://api.github.com/repos/${repo}/pulls/${card.pr.number}/files?per_page=100`, {
			headers: { accept: 'application/vnd.github+json', 'user-agent': 'bonim' },
			signal: AbortSignal.timeout(6000)
		});
		if (!res.ok) return json({ places: [] });
		return json({ places: suggestPlaces((await res.json()) as ChangedFile[]) });
	} catch {
		return json({ places: [] });
	}
};
