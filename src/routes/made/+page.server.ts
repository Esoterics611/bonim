import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';
import { madeBy } from '#lib/server/made.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) redirect(303, '/sign-in?next=/made');
	const user = locals.user;
	const { courseIds, ...made } = await madeBy(db, user);
	// Nothing yet: what an earlier group made, from the course's library.
	const before = made.works.length || !courseIds.length ? [] : (await db.collection('works').where('courseId', 'in', courseIds.slice(0, 30)).get()).docs.map((d) => d.data() as Work).filter((w) => w.on && w.library).slice(0, 4).map((w) => ({ title: w.title, author: w.authorName, link: w.link }));
	return { made, before, name: user.name, record: user.record?.on ? user.record.address : null, adult: user.ageBand === 'adult' };
};
