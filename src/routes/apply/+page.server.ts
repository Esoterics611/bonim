// The public page: what the network is, and a short application.
// The answer is the same whatever is sent, so it tells nobody whether an address is known.

import type { Actions, PageServerLoad } from './$types';
import { isLocale } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { courseView } from '#lib/server/shelf.ts';
import { visitorKey } from '#lib/server/visitor.ts';

/** The course they chose, if it is one anyone can see. */
const chosen = async (id: string | null) => (id ? ((await courseView(db, id, false).catch(() => null))?.view.poster ?? null) : null);

export const load: PageServerLoad = async ({ url }) => ({ requestId: newId(), course: await chosen(url.searchParams.get('course')) });

export const actions: Actions = {
	default: async ({ request, locals, getClientAddress }) => {
		const form = await request.formData();
		const text = (k: string, max: number) => String(form.get(k) ?? '').slice(0, max);
		const course = await chosen(text('course', 64) || null);
		const ran = await act(
			locals,
			form,
			() => ({
				type: 'applyToJoin',
				name: text('name', 200),
				contact: text('contact', 300),
				link: text('link', 400),
				words: text('words', 5000),
				...(course ? { courseId: course.id } : {}),
				locale: isLocale(form.get('locale')) ? (form.get('locale') as 'en' | 'he') : locals.locale
			}),
			{ uid: visitorKey(request, getClientAddress()), owner: false }
		);
		if (isFailed(ran)) return ran;
		return { sent: true };
	}
};
