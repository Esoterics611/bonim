// A group: with whom, and when. Open to anyone who has its address (atlas/ONBOARDING.md, screens 3 and 5).
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad, RequestEvent } from './$types';
import { parseCommand, type Command } from '#lib/domain/commands.ts';
import { googleLink } from '#lib/domain/calendar.ts';
import { LIVE_TIME_ZONE } from '#lib/domain/live.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { CODE, hashOf } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { groupView } from '#lib/server/groups.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const view = await groupView(db, params.group, locals.actor?.uid ?? null, url.searchParams.get('k'), new Date().toISOString());
	if (!view) error(404, { message: translate(locals.locale, 'group.unknown') });
	const cal = 'hidden' in view ? null : view.calendar;
	const site = url.origin;
	return {
		// Three ways into a calendar: Google's own page, an address that a calendar follows, and a file.
		calendar: cal && !('hidden' in view)
			? { google: googleLink({ title: view.card.title, text: `${translate(locals.locale, 'calendar.enter')}\n${site}/path?c=${params.group}`, minutes: view.card.minutes, timeZone: LIVE_TIME_ZONE }, cal.evenings), follow: `${site.replace(/^https?:/, 'webcal:')}${cal.path}`, file: `${cal.path}?file`, n: cal.evenings.length }
			: null,
		requestId: newId(), signedIn: !!locals.user, voiceSaid: !!locals.user?.voiceSaidAt, voice: !!locals.user?.voiceMayBeRecorded, ...('hidden' in view ? { view: null, hidden: view.hidden } : { view, hidden: null })
	};
};

/** One command about this group, as whoever pressed. */
async function run({ locals, request, params }: RequestEvent, build: (f: FormData) => Command) {
	if (!locals.actor) redirect(303, `/g/${params.group}`);
	const form = await request.formData();
	const ran = await act(locals, form, () => build(form));
	return isFailed(ran) ? ran : null;
}

export const actions: Actions = {
	// Someone with an account sits with one press. Without one, or where the guide is asked, there is a page for it.
	sit: async (e) => {
		if (!e.locals.actor || !e.locals.user) redirect(303, `/g/${e.params.group}/sit`);
		const account = await auth.getUser(e.locals.actor.uid).catch(() => null);
		const no = await run(e, (f) => {
			const code = String(f.get('k') ?? '');
			return {
				type: 'sitDown', cohortId: e.params.group, name: '', locale: e.locals.locale, agree: true, adult: true, letter: false,
				...(CODE.test(code) ? { codeHash: hashOf(code) } : {}),
				...(f.get('line') === 'yes' ? { line: true } : {}),
				...(account?.email && account.emailVerified ? { email: account.email } : {})
			};
		});
		if (no) return no;
		redirect(303, `/g/${e.params.group}`);
	},
	up: async (e) => (await run(e, () => parseCommand({ type: 'getUp', cohortId: e.params.group }))) ?? { up: true },
	takeBack: async (e) => (await run(e, () => parseCommand({ type: 'takeBackAsk', cohortId: e.params.group }))) ?? { taken: true },
	voice: async (e) => (await run(e, (f) => parseCommand({ type: 'setVoice', voiceMayBeRecorded: f.get('voice') === 'yes' }))) ?? { voiced: true }
};
