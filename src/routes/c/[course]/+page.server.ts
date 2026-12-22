// A course, before joining it (atlas/ONBOARDING.md, screen 2), and for whoever is inside: the way to choose it.
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { courseBegun, orderWith } from '#lib/domain/path.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { seatFor, seatsOf } from '#lib/server/lessons.ts';
import { readPath } from '#lib/server/path.ts';
import { groupsOn } from '#lib/server/groups.ts';
import { waitCounts } from '#lib/server/waits.ts';
import { courseView } from '#lib/server/shelf.ts';

export const load: PageServerLoad = async ({ params, url, locals, setHeaders }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seatFor(seats, params.course);
	const found = await courseView(db, params.course, !!seat);
	if (!found) error(404, { message: translate(locals.locale, 'see.notFound') });
	if (!locals.actor) setHeaders({ 'cache-control': 'public, max-age=60' });
	const [groups, counts] = await Promise.all([groupsOn(db, new Date().toISOString(), params.course), waitCounts(db, params.course)]);
	// Theirs already: they go on. Open to their group: they choose it. Anyone else: they ask to join.
	const mine = seat && (seat.guide || courseBegun((await readPath(db, seat.cohort, locals.actor!.uid, new Date().toISOString())).input, params.course));
	return { view: found.view, groups, waiting: counts[params.course] ?? 0, oldLink: url.searchParams.get('link') === 'old', way: mine ? ('go' as const) : seat ? ('choose' as const) : groups.some((g) => g.left) ? ('groups' as const) : ('wait' as const), cohortId: seat?.cohort.id ?? '', requestId: newId(), signedIn: !!locals.actor };
};

export const actions: Actions = {
	choose: async ({ params, locals, request }) => {
		const seats = await seatsOf(db, locals.actor, locals.user);
		const seat = seatFor(seats, params.course);
		if (!locals.actor || seat?.me?.role !== 'member') redirect(303, `/c/${params.course}`);
		const { input } = await readPath(db, seat.cohort, locals.actor.uid, new Date().toISOString());
		const order = orderWith(input, params.course);
		if (order.length) {
			const ran = await act(locals, await request.formData(), () => parseCommand({ type: 'setPath', cohortId: seat.cohort.id, order }));
			if (isFailed(ran)) return ran;
		}
		// The section its author opened is the best one to begin with.
		const found = await courseView(db, params.course, true);
		const open = found?.course.face?.open;
		redirect(303, open && input.courses.some((c) => c.course.id === params.course && c.open.includes(open.split('/')[0])) ? `/path/${params.course}/${open}${seats.length > 1 ? `?cohort=${seat.cohort.id}` : ''}` : '/path');
	}
};
