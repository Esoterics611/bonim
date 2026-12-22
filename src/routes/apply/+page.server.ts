// The public page: what the network is, and a short application.
// The answer is the same whatever is sent, so it tells nobody whether an address is known.

import type { Actions, PageServerLoad } from './$types';
import { isLocale } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { visitorKey } from '#lib/server/visitor.ts';

export const load: PageServerLoad = () => ({ requestId: newId() });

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
