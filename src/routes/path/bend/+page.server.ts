// Bend: change direction (phase 19, atlas/PATH.md 6.2, design/path/bend.png).

import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { forBrowser, readPath } from '#lib/server/path.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seats.find((s) => s.cohort.id === url.searchParams.get('c')) ?? seats.find((s) => s.me?.role === 'member') ?? seats[0];
	// The path is a member's own. A guide's is not one.
	if (!seat?.me || !locals.actor) redirect(303, '/path');
	const read = await readPath(db, seat.cohort, locals.actor.uid, new Date().toISOString());
	return { requestId: newId(), cohortId: seat.cohort.id, q: seats.length > 1 ? `?cohort=${seat.cohort.id}` : '', timeZone: seat.cohort.timeZone, input: forBrowser(read.input) };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'setPath', cohortId: String(f.get('cohortId') ?? ''), order: f.getAll('order').map(String) }));
		if (isFailed(ran)) return ran;
		redirect(303, `/path?c=${String(f.get('cohortId'))}`);
	}
};
