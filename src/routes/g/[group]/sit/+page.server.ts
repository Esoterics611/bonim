// The one page between "sit here" and the seat: a name, 18 or over, and the rules (atlas/ONBOARDING.md, 4b).
// Where the guide is asked, a line about why. Nothing is stored until it is sent, and nothing at all for
// someone under 18.
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { CODE, hashOf } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { auth, db } from '#lib/server/firebase.ts';
import { githubLoginOf } from '#lib/server/github.ts';
import { groupView } from '#lib/server/groups.ts';
import { endSession } from '#lib/server/session.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const code = url.searchParams.get('k');
	const here = `/g/${params.group}`;
	if (!locals.actor) redirect(303, `/sign-in?next=${code && CODE.test(code) ? `/join/${code}` : `${here}/sit`}`);
	const view = await groupView(db, params.group, locals.actor.uid, code, new Date().toISOString());
	if (!view) error(404, { message: translate(locals.locale, 'group.unknown') });
	// Already in, waiting, or no way to sit now: the group's own page says it.
	// A full group: the same page, for a place in its line.
	const line = !('hidden' in view) && view.me === 'out' && view.problem === 'group.full';
	if ('hidden' in view || view.me !== 'out' || (view.problem && !line)) redirect(303, here);
	const asks = view.card.door === 'ask' && !view.key && !line;
	// Nothing is left to ask someone with an account: one press on the group's page.
	if (locals.user && !asks) redirect(303, `${here}${view.key ? `?k=${view.key}` : ''}`);
	return { requestId: newId(), card: view.card, key: view.key, asks, line, known: locals.user?.name ?? '' };
};

export const actions: Actions = {
	default: async ({ params, request, locals, cookies }) => {
		if (!locals.actor) redirect(303, `/g/${params.group}`);
		const form = await request.formData();
		const said = (k: string, max: number) => String(form.get(k) ?? '').slice(0, max);
		// Anything but a plain yes counts as no. Someone under 18 leaves no trace: the account made when
		// they signed in is deleted, and nothing was written.
		if (!locals.user && form.get('adult') !== 'yes') {
			await auth.deleteUser(locals.actor.uid).catch(() => {});
			endSession(cookies);
			redirect(303, '/join/not-yet');
		}
		const account = await auth.getUser(locals.actor.uid).catch(() => null);
		const githubLogin = await githubLoginOf(auth, locals.actor.uid).catch(() => undefined);
		const code = said('k', 64);
		const ran = await act(locals, form, () => ({
			type: 'sitDown', cohortId: params.group, name: said('name', 200), locale: locals.locale, agree: true, adult: true, letter: form.get('letter') === 'yes', ...(form.get('line') === 'yes' ? { line: true } : {}), words: said('words', 2000),
			...(CODE.test(code) ? { codeHash: hashOf(code) } : {}),
			...(account?.email && account.emailVerified ? { email: account.email } : {}),
			...(githubLogin ? { githubLogin } : {})
		}));
		if (isFailed(ran)) return fail(ran.status, { ...ran.data, name: said('name', 80), words: said('words', 400) });
		redirect(303, `/g/${params.group}`);
	}
};
