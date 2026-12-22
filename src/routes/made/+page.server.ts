import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Card, OpenNight, User } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';
import { nowOf } from '#lib/server/night.ts';
import { recordView } from '#lib/server/record.ts';
import { madeBy } from '#lib/server/made.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) redirect(303, '/sign-in?next=/made');
	const user = locals.user;
	// All that does not wait for each other, at once.
	const [{ courseIds, ...made }, record, asks] = await Promise.all([madeBy(db, user), recordView(db, user, true, locals.locale), asksOf(user)]);
	// Nothing yet: what an earlier group made, from the course's library.
	const before = made.works.length || !courseIds.length ? [] : (await db.collection('works').where('courseId', 'in', courseIds.slice(0, 30)).get()).docs.map((d) => d.data() as Work).filter((w) => w.on && w.library).slice(0, 4).map((w) => ({ title: w.title, author: w.authorName, link: w.link }));
	return { reviews: record.reviews, average: record.average, asks, made, before, name: user.name, record: user.record?.on ? user.record.address : null, adult: user.ageBand === 'adult' };
};

// Open nights that ask for a work of mine, or hold one.
async function asksOf(user: User) {
	const nights = (await Promise.all(user.cohortIds.map(async (c) => ((await db.doc(`cohorts/${c}/members/${user.id}`).get()).get('active') !== true ? [] : (await db.collection(`cohorts/${c}/nights`).where('state', 'in', ['planned', 'open']).get()).docs.map((d) => ({ c, n: d.data() as OpenNight })))))).flat().filter(({ n }) => nowOf(n) !== 'done');
	return Promise.all(nights.flatMap(({ c, n }) => n.works.filter((w) => w.uid === user.id).map(async (w) => {
		const card = (await db.doc(`cohorts/${c}/cards/${w.key}`).get()).data() as Card | undefined;
		return { cohortId: c, nightId: n.id, link: n.link, night: n.title, startsAt: n.startsAt, open: n.state === 'open', key: w.key, state: w.state, q: w.q, title: card?.title ?? '', voices: (card?.explanation?.questions ?? []).flatMap((q, i) => (card!.explanation!.answers?.[i] ? [{ q: i, text: q.text }] : [])) };
	})));
}
