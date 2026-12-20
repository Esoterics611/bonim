// The guide desk: people, crews, paid by hand, remove; invites; applications.
// Every change is a Command through the one writer. Removing someone also ends
// every session they have, so they are out at once, everywhere.

import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad, RequestEvent } from './$types';
import { parseCommand, type Command } from '#lib/domain/commands.ts';
import { inviteProblem } from '#lib/domain/doors.ts';
import type { Application, Cohort, Course, Invite, LiveSession, Member, MemberPrivate } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { hashOf, inviteLink, newCode } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { afterCommand } from '#lib/server/livekit.ts';
import { auth, db } from '#lib/server/firebase.ts';

/** The cohorts this person may guide: all of them for the owner. */
async function guided(locals: App.Locals): Promise<Cohort[]> {
	const actor = locals.actor!;
	if (actor.owner) return (await db.collection('cohorts').get()).docs.map((d) => d.data() as Cohort);
	const out: Cohort[] = [];
	for (const id of locals.user?.cohortIds ?? []) {
		const me = (await db.doc(`cohorts/${id}/members/${actor.uid}`).get()).data() as Member | undefined;
		if (!me?.active || me.role === 'member') continue;
		const cohort = (await db.doc(`cohorts/${id}`).get()).data() as Cohort | undefined;
		if (cohort) out.push(cohort);
	}
	return out;
}

const docs = async <T>(path: string) => (await db.collection(path).get()).docs.map((d) => d.data() as T);

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor) redirect(303, '/sign-in?next=/desk');
	const cohorts = await guided(locals);
	if (!cohorts.length && !locals.actor.owner) error(403, translate(locals.locale, 'refused.notGuide'));
	const cohort = cohorts.find((c) => c.id === url.searchParams.get('c')) ?? cohorts[0] ?? null;
	const now = new Date().toISOString();
	const base = {
		requestId: newId(),
		owner: locals.actor.owner,
		cohorts: cohorts.map(({ id, name }) => ({ id, name })),
		courses: locals.actor.owner ? (await docs<Course>('courses')).map(({ id, title }) => ({ id, title })) : []
	};
	if (!cohort) return { ...base, cohort: null, members: [], invites: [], applications: [], lessons: [], live: [] };

	const [members, privates, invites, applications, live, taken] = await Promise.all([
		docs<Member>(`cohorts/${cohort.id}/members`),
		docs<MemberPrivate>(`cohorts/${cohort.id}/private`),
		db.collection('invites').where('cohortId', '==', cohort.id).get(),
		db.collection('applications').where('status', '==', 'new').limit(50).get(),
		docs<LiveSession>(`cohorts/${cohort.id}/live`),
		Promise.all(cohort.courseIds.map(async (id) => (await db.doc(`courses/${id}`).get()).data() as Course | undefined))
	]);
	const paid = new Set(privates.filter((p) => p.paid).map((p) => p.userId));
	return {
		...base,
		cohort,
		members: members
			.filter((m) => m.active)
			.map((m) => ({ ...m, paid: paid.has(m.userId) }))
			.sort((a, b) => a.name.localeCompare(b.name)),
		invites: invites.docs
			.map((d) => d.data() as Invite)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map((i) => ({ ...i, state: inviteProblem(i, now) ?? 'invite.open' })),
		applications: applications.docs.map((d) => d.data() as Application).sort((a, b) => a.at.localeCompare(b.at)),
		// Lessons that have a page, for planning a live session.
		lessons: taken.flatMap((c) => (c ? c.lessons.filter((l) => l.id).map((l) => ({ courseId: c.id, lessonId: l.id!, title: `${c.title[locals.locale]} · ${l.week}.${l.n} ${l.title}` })) : [])),
		live: live.filter((l) => l.state !== 'ended').sort((a, b) => a.startsAt.localeCompare(b.startsAt))
	};
};

/** Run what a desk form asks, as the signed-in person. */
async function desk(
	event: RequestEvent,
	fields: (f: FormData) => Record<string, unknown>,
	options: { code?: boolean; after?: (cmd: Command) => Promise<void> } = {}
) {
	const form = await event.request.formData();
	const code = options.code ? newCode() : '';
	let command: Command | null = null;
	let makesInvite = false;
	const ran = await act(event.locals, form, () => {
		const cmd = parseCommand(fields(form));
		makesInvite = cmd.type === 'createInvite' || (cmd.type === 'decideApplication' && cmd.accept);
		if (makesInvite && 'codeHash' in cmd) cmd.codeHash = hashOf(code);
		return (command = cmd);
	});
	if (isFailed(ran)) return ran;
	if (command && options.after && !ran.repeated) await options.after(command);
	// The code is shown once, here, and never stored.
	return { done: true, link: makesInvite && !ran.repeated ? inviteLink(event.url.origin, code) : null };
}

const s = (f: FormData, k: string) => String(f.get(k) ?? '');
const cohortId = (f: FormData) => s(f, 'cohortId');

export const actions: Actions = {
	cohort: (e) =>
		desk(e, (f) => ({
			type: 'createCohort',
			name: s(f, 'name'),
			courseIds: [s(f, 'course')],
			startsOn: s(f, 'startsOn'),
			timeZone: s(f, 'timeZone') || 'Asia/Jerusalem',
			cardPrefix: s(f, 'cardPrefix').toUpperCase()
		})),
	invite: (e) =>
		desk(
			e,
			(f) => ({
				type: 'createInvite',
				cohortId: cohortId(f),
				role: s(f, 'role'),
				email: s(f, 'email').trim(),
				many: f.get('many') === 'yes',
				days: Number(s(f, 'days'))
			}),
			{ code: true }
		),
	revoke: (e) => desk(e, (f) => ({ type: 'revokeInvite', cohortId: cohortId(f), inviteId: s(f, 'inviteId') })),
	remove: (e) =>
		desk(e, (f) => ({ type: 'removeMember', cohortId: cohortId(f), userId: s(f, 'userId') }), {
			// Every session of theirs ends now, on every device.
			after: async (cmd) => {
				if (cmd.type === 'removeMember') await auth.revokeRefreshTokens(cmd.userId);
				await afterCommand(cmd);
			}
		}),
	paid: (e) =>
		desk(e, (f) => ({ type: 'setPaid', cohortId: cohortId(f), userId: s(f, 'userId'), paid: f.get('paid') === 'yes' })),
	crew: (e) => desk(e, (f) => ({ type: 'createCrew', cohortId: cohortId(f), name: s(f, 'name') })),
	plan: (e) =>
		desk(e, (f) => {
			const [courseId, lessonId] = s(f, 'lesson').split('/');
			return { type: 'planLive', cohortId: cohortId(f), courseId, lessonId, startsLocal: s(f, 'startsLocal'), minutes: Number(s(f, 'minutes')) };
		}),
	cancelLive: (e) => desk(e, (f) => ({ type: 'cancelLive', cohortId: cohortId(f), liveId: s(f, 'liveId') })),
	assign: (e) =>
		desk(e, (f) => ({
			type: 'assignCrew',
			cohortId: cohortId(f),
			userId: s(f, 'userId'),
			crewId: s(f, 'crewId') || null
		})),
	decide: (e) =>
		desk(
			e,
			(f) => ({
				type: 'decideApplication',
				cohortId: cohortId(f),
				applicationId: s(f, 'applicationId'),
				accept: f.get('accept') === 'yes'
			}),
			{ code: true }
		)
};
