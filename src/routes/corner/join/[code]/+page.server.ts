// A supporter's link: sign in with their own email, say their name, accept. Nothing else opens.
import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { SupportInvite } from '#lib/domain/types.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { CODE, hashOf } from '#lib/server/codes.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';

const find = async (code: string) => (CODE.test(code) ? ((await db.doc(`supportInvites/${hashOf(code)}`).get()).data() as SupportInvite | undefined) : undefined);

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const invite = await find(params.code);
	const now = new Date().toISOString();
	const problem = !invite ? 'corner.unknown' : invite.revoked || invite.usedBy || invite.expiresAt < now ? 'corner.used' : invite.memberId === locals.actor?.uid ? 'corner.self' : null;
	return { problem, memberName: invite?.memberName ?? '', signedIn: !!locals.actor, next: url.pathname, name: locals.user?.name ?? '', requestId: newId() };
};

export const actions: Actions = {
	accept: async ({ request, locals, params }) => {
		const f = await request.formData();
		const invite = await find(params.code);
		const ran = await act(locals, f, () => parseCommand({ type: 'acceptSupport', codeHash: hashOf(params.code), memberId: invite?.memberId ?? 'none', name: String(f.get('name') ?? '') }));
		if (isFailed(ran)) return ran;
		const id = ran.paths.map((p) => /^supports\/([^/]+)$/.exec(p)?.[1]).find(Boolean);
		redirect(303, id ? `/corner/${id}` : '/corner');
	}
};
