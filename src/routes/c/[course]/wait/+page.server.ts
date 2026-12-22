// "Tell me when there is a group": an address and good hours, with no account (atlas/ONBOARDING.md, 21).
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { HOURS } from '#lib/domain/hall.ts';
import { waitIdOf } from '#lib/domain/waits.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { hashOf, newCode } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { groupsOn } from '#lib/server/groups.ts';
import { shelfOf } from '#lib/server/shelf.ts';
import { visitorKey } from '#lib/server/visitor.ts';
import { dropWait, keepWait, myWait, waitCounts } from '#lib/server/waits.ts';

export const load: PageServerLoad = async ({ params, locals, cookies }) => {
	const course = (await shelfOf(db)).find((c) => c.id === params.course);
	if (!course) error(404, { message: translate(locals.locale, 'see.notFound') });
	const [mine, counts, groups] = await Promise.all([myWait(db, course.id, locals.user ? locals.actor!.uid : null, cookies), waitCounts(db, course.id), groupsOn(db, new Date().toISOString(), course.id)]);
	return { requestId: newId(), course, mine: mine && { email: mine.email, days: mine.days, hours: mine.hours }, count: counts[course.id] ?? 0, groups: groups.length, email: locals.user?.email ?? '' };
};

export const actions: Actions = {
	wait: async ({ params, request, locals, cookies, getClientAddress }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').slice(0, 300);
		const days = form.getAll('day').map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
		const hours = HOURS.filter((h) => form.getAll('hour').includes(h));
		const code = newCode();
		if (!(await shelfOf(db)).some((c) => c.id === params.course)) error(404, { message: translate(locals.locale, 'see.notFound') });
		// From this browser before: that one is replaced, so nobody waits twice.
		const before = locals.user ? null : await myWait(db, params.course, null, cookies);
		const who = locals.user ? locals.actor! : { uid: visitorKey(request, getClientAddress()), owner: false };
		const ran = await act(locals, form, () => ({ type: 'waitFor', courseId: params.course, email, days, hours, keyHash: hashOf(code) }), who);
		if (isFailed(ran)) return { ...ran.data, email, days, hours };
		if (!locals.user && !ran.repeated) {
			const id = ran.paths.map((p) => /^waits\/(.+)$/.exec(p)?.[1]).find(Boolean);
			if (id) keepWait(cookies, params.course, id, code);
			if (before) {
				form.set('requestId', newId());
				await act(locals, form, () => ({ type: 'stopWaiting', waitId: before.id, keyHash: hashOf(before.code) }), who);
			}
		}
		redirect(303, `/c/${params.course}/wait`);
	},
	stop: async ({ params, request, locals, cookies, getClientAddress }) => {
		const form = await request.formData();
		const uid = locals.user ? locals.actor!.uid : null;
		const mine = await myWait(db, params.course, uid, cookies);
		if (mine) {
			const own = uid && mine.id === waitIdOf(params.course, uid);
			const ran = await act(locals, form, () => ({ type: 'stopWaiting', waitId: mine.id, ...(own ? {} : { keyHash: hashOf(mine.code) }) }), own ? locals.actor : { uid: visitorKey(request, getClientAddress()), owner: false });
			if (isFailed(ran)) return ran.data;
		}
		dropWait(cookies, params.course);
		redirect(303, `/c/${params.course}`);
	}
};
