// The last step of joining: which try to begin with (atlas/PATH.md section 8, Joining). One from
// each workshop that has an open try. It puts that workshop first on my path, and opens the try.
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { firstTries, isFirstDay, orderOf, pathOf } from '#lib/domain/path.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { readPath } from '#lib/server/path.ts';

/** With more than one course, what one begins with is a course (atlas/ONBOARDING.md), and it is chosen by its question. */
const manyCourses = (c: Awaited<ReturnType<typeof choices>>) => !!c && c.input.courses.length > 1;

async function choices(locals: App.Locals, asked: string | null) {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seats.find((s) => s.cohort.id === asked) ?? seats.find((s) => s.me?.role === 'member') ?? seats[0];
	if (!locals.actor || seat?.me?.role !== 'member') return null;
	const { input } = await readPath(db, seat.cohort, locals.actor.uid, new Date().toISOString());
	return { cohort: seat.cohort, many: seats.length > 1, input, tries: isFirstDay(pathOf(input)) ? firstTries(input) : [] };
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const c = await choices(locals, url.searchParams.get('c'));
	if (manyCourses(c) && c!.tries.length > 1) redirect(303, '/courses');
	// Already on the way, or nothing to choose between: the path itself.
	if (!c || c.tries.length < 2) redirect(303, '/path');
	return { requestId: newId(), cohortId: c.cohort.id, cohortName: c.cohort.name, tries: c.tries };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const f = await request.formData();
		const c = await choices(locals, String(f.get('cohortId') ?? ''));
		const pick = c?.tries.find((t) => t.workshop === f.get('workshop'));
		if (!c || !pick) return fail(400, { error: translate(locals.locale, 'refused.badInput') });
		const ran = await act(locals, f, () => parseCommand({ type: 'setPath', cohortId: c.cohort.id, order: [pick.workshop, ...orderOf(c.input).filter((k) => k !== pick.workshop)] }));
		if (isFailed(ran)) return ran;
		redirect(303, `/path/${pick.key}${c.many ? `?cohort=${c.cohort.id}` : ''}`);
	}
};
