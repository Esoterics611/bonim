// Opening a group, and changing one (atlas/ONBOARDING.md, 32). The owner opens; whoever guides it may change it.
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { isGroup, weekNow, type Group } from '#lib/domain/groups.ts';
import type { Application, Cohort, Course, Member, User } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { shelfOf } from '#lib/server/shelf.ts';
import { WAIT } from '#lib/domain/waits.ts';
import { waitIdsFor, waitsByCourse } from '#lib/server/waits.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;
/** The group to change, for someone who may. */
async function mine(locals: App.Locals, id: string | null): Promise<Group | null> {
	if (!locals.actor) redirect(303, '/sign-in?next=/desk/groups');
	const no = () => error(403, translate(locals.locale, 'refused.notGuide'));
	if (!id) return locals.actor.owner ? null : no();
	if (!ID.test(id)) return no();
	const [c, m] = await db.getAll(db.doc(`cohorts/${id}`), db.doc(`cohorts/${id}/members/${locals.actor.uid}`));
	const me = m.data() as Member | undefined;
	const cohort = c.data() as Cohort | undefined;
	if (!isGroup(cohort) || !(locals.actor.owner || (me?.active && me.role !== 'member'))) return no();
	return cohort;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const group = await mine(locals, url.searchParams.get('c'));
	const [courses, users, asked, waits] = await Promise.all([
		shelfOf(db),
		group ? [] : db.collection('users').get().then((s) => s.docs.map((d) => d.data() as User).filter((u) => u.ageBand === 'adult' && u.agreedAt).map((u) => ({ id: u.id, name: u.name })).sort((a, b) => a.name.localeCompare(b.name))),
		group ? [] : db.collection('applications').where('status', '==', 'new').limit(200).get().then((s) => s.docs.map((d) => d.data() as Application)),
		group ? {} : waitsByCourse(db)
	]);
	const by = waits as Awaited<ReturnType<typeof waitsByCourse>>;
	const own = group && !courses.some((c) => c.id === group.courseIds[0]) ? ((await db.doc(`courses/${group.courseIds[0]}`).get()).data() as Course | undefined) : undefined;
	return {
		requestId: newId(),
		uid: locals.actor!.uid,
		group: group ? { id: group.id, courseId: group.courseIds[0], firstEvening: group.startsOn, time: group.evening.time, minutes: group.evening.minutes, seats: group.seats, taken: group.seated.length, door: group.door, line: group.line ?? '', began: weekNow(group, new Date().toISOString()) > 0 } : null,
		courses, title: own?.title.he ?? '', users,
		// Who waits for which course, and when it suits most of them; and requests with no answer yet.
		wanted: courses.map((c) => ({ id: c.id, title: c.title, n: by[c.id]?.n ?? 0, days: by[c.id]?.days ?? [], hours: by[c.id]?.hours ?? [], asked: asked.filter((a) => a.courseId === c.id).length })).filter((w) => w.n || w.asked).sort((a, b) => b.n - a.n || b.asked - a.asked)
	};
};

export const actions: Actions = {
	default: async ({ request, locals, url }) => {
		const group = await mine(locals, url.searchParams.get('c'));
		const f = await request.formData();
		const said = (k: string) => String(f.get(k) ?? '').trim();
		const courseId = group?.courseIds[0] ?? said('courseId');
		const course = /^[a-z0-9-]{1,64}$/.test(courseId) ? ((await db.doc(`courses/${courseId}`).get()).data() as Course | undefined) : undefined;
		const day = new Date(`${said('firstEvening')}T00:00:00Z`);
		const weekday = Number.isNaN(day.getTime()) ? '' : new Intl.DateTimeFormat(locals.locale, { weekday: 'long', timeZone: 'UTC' }).format(day).replace(/^יום /, '');
		// Its name inside the app: the course and the evening, so two groups of one course are told apart.
		const name = translate(locals.locale, 'groups.name', { title: course?.title.he ?? '', day: weekday }).slice(0, 80);
		const tell = group || said('door') === 'link' ? [] : await waitIdsFor(db, courseId, WAIT.atOnce);
		const ran = await act(locals, f, () => {
			const cmd = parseCommand({
				...(group ? { type: 'changeGroup', cohortId: group.id } : { type: 'openGroup', courseId, guideId: said('guideId') || locals.actor!.uid }),
				name, firstEvening: said('firstEvening'), time: said('time').slice(0, 5), minutes: Number(said('minutes')), seats: Number(said('seats')), door: said('door'), line: said('line')
			});
			return cmd.type === 'openGroup' ? { ...cmd, tell } : cmd;
		});
		if (isFailed(ran)) return fail(ran.status, ran.data);
		const id = group?.id ?? ran.paths.map((p) => /^cohorts\/([^/]+)$/.exec(p)?.[1]).find(Boolean);
		redirect(303, `/desk?c=${id}&show=invite&group=${group ? 'saved' : 'opened'}`);
	}
};
