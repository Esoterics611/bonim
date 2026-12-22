import { randomBytes } from 'node:crypto';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { GuestCommand } from '#lib/domain/night.ts';
import type { NightLine } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { findNight, nightNow, nowOf, worksOf } from '#lib/server/night.ts';
import { visitorKey } from '#lib/server/visitor.ts';

/** A guest's own number, for this browser: it counts them once and holds them to the pace. */
const GUEST = 'night_guest';

export const load: PageServerLoad = async ({ params, locals, url, cookies, setHeaders }) => {
	const f = await findNight(params.link, locals.actor);
	if (!f) return error(404, { message: translate(locals.locale, 'page.notFound') });
	setHeaders({ 'cache-control': 'no-store' });
	const state = nowOf(f.night);
	const inside = f.guide || f.maker;
	if (!inside && !cookies.get(GUEST)) cookies.set(GUEST, randomBytes(12).toString('hex'), { path: '/night', httpOnly: true, sameSite: 'lax', secure: url.protocol === 'https:', maxAge: 24 * 3600 });
	// Before it opens and after it ends a guest sees only when it is.
	const works = state === 'open' || (inside && state === 'planned') ? await worksOf(f, locals.actor?.uid ?? null) : [];
	const lines = works.length ? (await db.collection(`cohorts/${f.c}/nights/${f.night.id}/lines`).get()).docs.map((d) => d.data() as NightLine) : [];
	return {
		link: f.night.link, title: f.night.title, startsAt: f.night.startsAt, endsAt: f.night.endsAt, timeZone: f.cohort.timeZone,
		guide: f.guide, maker: f.maker, ...(inside ? { cohortId: f.c, nightId: f.night.id } : { cohortId: '', nightId: '' }), requestId: newId(),
		// Who sent the link: only a maker whose work is here.
		by: works.find((w) => w.key === url.searchParams.get('by'))?.maker ?? '',
		first: works.find((w) => w.key === url.searchParams.get('by'))?.key ?? works[0]?.key ?? '',
		works, now: nightNow(f.night, lines, [], inside ? 0 : 1, new Set(f.night.works.filter((w) => works.some((x) => x.key === w.key)).map((w) => w.uid)))
	};
};

export const actions: Actions = {
	line: async ({ request, locals, params, cookies, getClientAddress }) => {
		const form = await request.formData();
		const f = await findNight(params.link, null);
		const guest = cookies.get(GUEST);
		if (!f || !guest || !/^[a-f0-9]{24}$/.test(guest)) return fail(400, { error: translate(locals.locale, 'refused.nightClosed') });
		const text = (k: string, max: number) => String(form.get(k) ?? '').slice(0, max);
		const ran = await act(locals, form, (): GuestCommand => ({ type: 'leaveLine', cohortId: f.c, nightId: f.night.id, key: text('key', 20), name: text('name', 200), text: text('text', 2000), ask: form.get('ask') === 'yes', address: visitorKey(request, getClientAddress()) }), { uid: `guest-${guest}`, owner: false });
		return isFailed(ran) ? ran : { left: true };
	}
};
