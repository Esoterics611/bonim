// לצידך (design/before/Corner.png): who is in my corner, what each gets, invite, end, and see what they see.
import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Support, SupportItem } from '#lib/domain/types.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import { CORNER, SUPPORTER_SHARES } from '#lib/domain/corner.ts';
import { db } from '#lib/server/firebase.ts';
import { triesFor, weekView } from '#lib/server/corner.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { hashOf, newCode } from '#lib/server/codes.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.actor || !locals.user) redirect(303, '/sign-in?next=/me/corner');
	const ids = locals.user.corner ?? [];
	const supports = ids.length ? (await db.getAll(...ids.map((id) => db.doc(`supports/${id}`)))).map((d) => d.data() as Support | undefined).filter((s): s is Support => !!s && !s.endedAt) : [];
	// This week's "ask this at home", as a supporter with the week turned on would see it.
	const mine = await weekView({ id: '', memberId: locals.actor.uid, supporterId: '', kind: 'supporter', shares: ['week'], from: '', supporterName: '', memberName: locals.user.name });
	return {
		requestId: newId(),
		adult: locals.user.ageBand === 'adult',
		max: CORNER.max,
		items: SUPPORTER_SHARES,
		supports: supports.map(({ id, supporterName, shares, from }) => ({ id, name: supporterName, shares, from })),
		home: mine.home,
		cohortId: mine.cohortId,
		tries: (await triesFor(supports)).map(({ id, name, line, cardKey, at }) => ({ id, name, line, cardKey, at }))
	};
};

const items = (f: FormData) => f.getAll('shares').map(String) as SupportItem[];

export const actions: Actions = {
	invite: async ({ request, locals, url }) => {
		const f = await request.formData();
		const code = newCode();
		const ran = await act(locals, f, () => parseCommand({ type: 'inviteSupporter', codeHash: hashOf(code), shares: items(f) }));
		// The link is shown once, here, and never stored.
		return isFailed(ran) ? ran : { link: ran.repeated ? null : `${url.origin}/corner/join/${code}` };
	},
	shares: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'setShares', supportId: String(f.get('supportId') ?? ''), shares: items(f) }));
		return isFailed(ran) ? ran : { saved: String(f.get('supportId')) };
	},
	end: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'endSupport', supportId: String(f.get('supportId') ?? ''), memberId: locals.actor?.uid ?? '' }));
		return isFailed(ran) ? ran : { ended: true };
	},
	home: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'setHomeQuestion', cohortId: String(f.get('cohortId') ?? ''), lessonKey: String(f.get('lessonKey') ?? ''), text: String(f.get('text') ?? '') }));
		return isFailed(ran) ? ran : { homeSaved: true };
	}
};
