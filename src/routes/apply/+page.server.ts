// The public page: what the network is, and a short application.
// The answer is the same whatever is sent, so it tells nobody whether an address is known.

import { createHash } from 'node:crypto';
import type { Actions, PageServerLoad } from './$types';
import { isLocale } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';

export const load: PageServerLoad = () => ({ requestId: newId() });

/**
 * One visitor, as far as the server can tell: a hash of their address, never the address.
 * Behind Render's proxy the address comes from the header the proxy sets.
 */
function visitorKey(request: Request, address: string): string {
	const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('true-client-ip') ?? address;
	return `visitor-${createHash('sha256').update(`bonim:${ip}`).digest('hex').slice(0, 32)}`;
}

export const actions: Actions = {
	default: async ({ request, locals, getClientAddress }) => {
		const form = await request.formData();
		const text = (k: string, max: number) => String(form.get(k) ?? '').slice(0, max);
		const ran = await act(
			locals,
			form,
			() => ({
				type: 'applyToJoin',
				name: text('name', 200),
				contact: text('contact', 300),
				link: text('link', 400),
				words: text('words', 5000),
				locale: isLocale(form.get('locale')) ? (form.get('locale') as 'en' | 'he') : locals.locale
			}),
			{ uid: visitorKey(request, getClientAddress()), owner: false }
		);
		if (isFailed(ran)) return ran;
		return { sent: true };
	}
};
