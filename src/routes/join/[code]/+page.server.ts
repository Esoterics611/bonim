// Joining from an invite, in four short steps:
//   1 sign in   2 name and language   3 the rules, 18 or over, voice   4 connect GitHub.
// Steps 2 and 3 are plain forms, so they work before any script. Nothing is stored
// until step 3 is sent, and nothing at all for someone under 18.

import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { inviteProblem } from '#lib/domain/doors.ts';
import { isGroup } from '#lib/domain/groups.ts';
import type { Cohort, Invite, Locale, Member } from '#lib/domain/types.ts';
import { isLocale, translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { CODE, hashOf } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { githubLoginOf } from '#lib/server/github.ts';
import { endSession } from '#lib/server/session.ts';
import { webConfig } from '#lib/server/web-config.ts';

async function find(code: string) {
	if (!CODE.test(code)) return { invite: null, cohort: null };
	const invite = ((await db.doc(`invites/${hashOf(code)}`).get()).data() as Invite | undefined) ?? null;
	const cohort = invite ? (((await db.doc(`cohorts/${invite.cohortId}`).get()).data() as Cohort | undefined) ?? null) : null;
	return { invite, cohort };
}

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const { invite, cohort } = await find(params.code);
	// An invite into a group: the group's own page, with this link as the key. One that no longer works leads to its course.
	if (isGroup(cohort) && invite?.role === 'member') {
		if (inviteProblem(invite, new Date().toISOString()) && !invite.uses.some((u) => u.userId === locals.actor?.uid)) redirect(303, cohort.door === 'link' ? `/c/${cohort.courseIds[0]}?link=old` : `/g/${cohort.id}`);
		redirect(303, `/g/${cohort.id}${locals.actor && !locals.user ? '/sit' : ''}?k=${params.code}`);
	}
	const base = { requestId: newId(), code: params.code, cohortName: cohort?.name ?? '', config: webConfig() };

	if (locals.actor && invite) {
		const member = (await db.doc(`cohorts/${invite.cohortId}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
		if (member?.active && url.searchParams.get('step') === 'github') {
			return { ...base, step: 'github' as const, problem: null };
		}
		if (member?.active) redirect(303, '/path');
		if (member) return { ...base, step: 'problem' as const, problem: 'join.removed' };
	}

	const problem = !cohort ? 'invite.unknown' : inviteProblem(invite, new Date().toISOString());
	if (problem) return { ...base, step: 'problem' as const, problem };
	if (!locals.actor) return { ...base, step: 'signIn' as const, problem: null };

	// Someone who already has an account skips step 2.
	const locale: Locale = locals.locale;
	if (!locals.user) return { ...base, step: 'about' as const, problem: null, name: '', locale };
	return { ...base, step: 'rules' as const, problem: null, name: locals.user.name, locale };
};

export const actions: Actions = {
	// Step 2 is posted, not put in the address, so the name never sits in a log. Nothing is stored.
	about: async ({ request }) => {
		const form = await request.formData();
		const chosen = String(form.get('locale') ?? '');
		return { about: true, name: String(form.get('name') ?? '').trim().slice(0, 80), locale: isLocale(chosen) ? chosen : null };
	},
	join: async ({ request, params, locals, cookies, url }) => {
		const form = await request.formData();
		// Anything but a plain yes counts as no. Someone under 18 leaves no trace:
		// the account made when they signed in is deleted, and nothing was written.
		if (form.get('adult') !== 'yes') {
			if (locals.actor && !locals.user) await auth.deleteUser(locals.actor.uid).catch(() => {});
			endSession(cookies);
			redirect(303, '/join/not-yet');
		}
		const { invite } = await find(params.code);
		if (!invite) error(404, translate(locals.locale, 'invite.unknown'));
		const account = locals.actor ? await auth.getUser(locals.actor.uid) : null;
		const githubLogin = locals.actor ? await githubLoginOf(auth, locals.actor.uid) : undefined;
		const locale = String(form.get('locale') ?? '');

		const ran = await act(locals, form, () => ({
			type: 'joinCohort',
			cohortId: invite.cohortId,
			codeHash: hashOf(params.code),
			name: String(form.get('name') ?? '').slice(0, 200),
			locale: isLocale(locale) ? locale : locals.locale,
			agree: form.get('agree') === 'yes',
			adult: true,
			voiceMayBeRecorded: form.get('voice') === 'yes',
			// Only a proved address can match an invite made for one email.
			...(account?.email && account.emailVerified ? { email: account.email } : {}),
			...(githubLogin ? { githubLogin } : {})
		}));
		// Refused: stay on step 3, with what was given, and say why.
		if (isFailed(ran)) {
			return fail(ran.status, { ...ran.data, about: true, name: String(form.get('name') ?? ''), locale: isLocale(locale) ? locale : null });
		}
		redirect(303, githubLogin || locals.user?.githubLogin ? '/path/first' : `${url.pathname}?step=github`);
	}
};
