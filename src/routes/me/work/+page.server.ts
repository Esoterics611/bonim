import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Card, Cohort, Course, Member } from '#lib/domain/types.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import { workPath, type Work } from '#lib/domain/work.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';

// My חיבור (phase 12): the course's last phase. My shipped cards become chapters.
export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor || !locals.user) redirect(303, '/sign-in?next=/me/work');
	const uid = locals.actor.uid;
	const seats: { id: string; name: string }[] = [];
	for (const c of locals.user.cohortIds) {
		const [co, m] = await db.getAll(db.doc(`cohorts/${c}`), db.doc(`cohorts/${c}/members/${uid}`));
		const me = m.data() as Member | undefined;
		if (co.exists && me?.active && me.role === 'member') seats.push({ id: c, name: String(co.get('name') ?? '') });
	}
	const cid = seats.find((s) => s.id === url.searchParams.get('c'))?.id ?? seats[0]?.id;
	if (!cid) return { seats, cohort: null, work: null, shipped: [], courses: [], requestId: newId() };
	const cohort = (await db.doc(`cohorts/${cid}`).get()).data() as Cohort;
	const [cards, w, ...cs] = await Promise.all([
		db.collection(`cohorts/${cid}/cards`).where('ownerId', '==', uid).get(),
		db.doc(workPath(cid, uid)).get(),
		...cohort.courseIds.map((id) => db.doc(`courses/${id}`).get())
	]);
	const shipped = cards.docs
		.map((d) => d.data() as Card)
		.filter((c) => c.stage === 'shipped')
		.sort((a, b) => a.movedAt.localeCompare(b.movedAt))
		.map((c) => ({ key: c.key, title: c.title, written: !!c.piece, words: c.piece ? c.piece.md.trim().split(/\s+/).length : 0 }));
	return {
		seats,
		cohort: { id: cid, name: cohort.name },
		work: (w.data() as Work | undefined) ?? null,
		shipped,
		courses: cs.map((d) => d.data() as Course | undefined).filter((c): c is Course => !!c).map((c) => ({ id: c.id, title: c.title.he ?? c.title.en })),
		requestId: newId()
	};
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const form = await request.formData();
		const ran = await act(locals, form, () =>
			parseCommand({
				type: 'saveWork',
				cohortId: String(form.get('cohortId') ?? ''),
				courseId: String(form.get('courseId') ?? ''),
				title: String(form.get('title') ?? ''),
				opening: String(form.get('opening') ?? ''),
				chapters: form.getAll('chapters').map(String),
				on: form.get('on') === 'true',
				library: form.get('library') === 'on',
				shelf: form.get('shelf') === 'on'
			})
		);
		return isFailed(ran) ? ran : { saved: form.get('on') === 'true' ? 'on' : 'off' };
	}
};
