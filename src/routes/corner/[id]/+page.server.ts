// The week page of one support: for the supporter, or for the member to see exactly what they see.
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Support } from '#lib/domain/types.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { weekView } from '#lib/server/corner.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
	const support = /^[A-Za-z0-9-]{1,128}$/.test(params.id) ? ((await db.doc(`supports/${params.id}`).get()).data() as Support | undefined) : undefined;
	const uid = locals.actor.uid;
	if (!support || (support.supporterId !== uid && support.memberId !== uid)) error(404, 'Not found');
	return { view: await weekView(support), preview: support.memberId === uid, requestId: newId() };
};

export const actions: Actions = {
	try: async ({ request, locals, params }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'tryWork', supportId: params.id, cohortId: String(f.get('cohortId') ?? ''), cardKey: String(f.get('cardKey') ?? ''), line: String(f.get('line') ?? '') }));
		return isFailed(ran) ? ran : { tried: true };
	}
};
