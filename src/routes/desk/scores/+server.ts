// GET /desk/scores?c=<cohort>: every scored card of the cohort as a spreadsheet file (CSV, UTF-8
// with a byte-order mark so spreadsheet programs read the Hebrew). Guides of that cohort only.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isGuide } from '#lib/domain/page.ts';
import type { Card, Cohort, Member } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';

const cell = (v: unknown) => {
	const s = String(v ?? '');
	return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const c = url.searchParams.get('c') ?? '';
	if (!/^[A-Za-z0-9-]{1,128}$/.test(c)) error(400, { message: 'Bad request.' });
	const [co, m] = await db.getAll(db.doc(`cohorts/${c}`), db.doc(`cohorts/${c}/members/${locals.actor.uid}`));
	const cohort = co.data() as Cohort | undefined;
	if (!cohort || !isGuide((m.data() as Member | undefined) ?? null, locals.actor)) error(404, { message: 'Not found.' });
	const [cards, members] = await Promise.all([db.collection(`cohorts/${c}/cards`).where('stage', '==', 'shipped').get(), db.collection(`cohorts/${c}/members`).get()]);
	const name = (uid?: string) => (members.docs.find((d) => d.id === uid)?.get('name') as string | undefined) ?? '';
	const crew = (id: string) => cohort.crews.find((x) => x.id === id)?.name ?? id;
	const rows = [['card', 'title', 'crew', 'member', 'works', 'clear', 'tested', 'explained', 'note', 'scored by', 'scored at', 'pull request']];
	for (const card of cards.docs.map((d) => d.data() as Card).sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }))) {
		const s = card.score;
		if (!s) continue;
		rows.push([card.key, card.title, crew(card.crewId), name(card.ownerId), String(s.works), String(s.clear), String(s.tested), String(s.explained), s.note, name(s.by), s.at.slice(0, 10), card.pr?.url ?? '']);
	}
	const csv = '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
	return new Response(csv, {
		headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="scores-${c}.csv"`, 'cache-control': 'private, no-store' }
	});
};
