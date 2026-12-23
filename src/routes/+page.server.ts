import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fieldOf } from '#lib/domain/path.ts';
import type { Card, Course, Field } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';
import { thumbOf, type Thumb } from '#lib/server/made.ts';
import { groupsOn, type GroupCard } from '#lib/server/groups.ts';
import { waitCounts } from '#lib/server/waits.ts';
import { shelfOf, type PosterData } from '#lib/server/shelf.ts';

// The public page (atlas/ONBOARDING.md, screen 1): what one can learn here, each course by its question,
// and under it what people really made. It claims nothing we cannot show: a course stands here when all of
// its lessons are written, and a work by its maker's choice of the public shelf. Someone signed in goes
// straight to their path.
export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (locals.actor) redirect(307, '/path');
	// The page stands without them: a stranger must always see it.
	// Whether the courses could be read: with no answer from the database, the page says that, and never that there are none.
	let failed = false;
	const [courses, works, groups] = (await Promise.all([shelfOf(db).catch((e) => ((failed = true), Promise.reject(e))), made(), groupsOn(db, new Date().toISOString())].map((p) => (p as Promise<unknown[]>).catch((e) => (console.error('[front]', (e as Error)?.name), []))))) as [PosterData[], Shown[], GroupCard[]];
	// Seats change: the page is kept for a minute.
	if (!failed) setHeaders({ 'cache-control': 'public, max-age=60' });
	return { failed, courses, works, groups, waiting: await waitCounts(db).catch(() => ({}) as Record<string, number>) };
};

interface Shown {
	key: string;
	field: Field;
	title: string;
	author: string;
	opening: string;
	thumb: Thumb;
}

async function made(): Promise<Shown[]> {
	const all = (await db.collection('works').where('shelf', '==', true).get()).docs.map((d) => d.data() as Work).filter((w) => w.on && w.shelf).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, 5);
	return Promise.all(all.map(async (w) => {
		const [course, card] = await db.getAll(db.doc(`courses/${w.courseId}`), db.doc(`cohorts/${w.cohortId}/cards/${w.chapters[0]}`));
		return { key: w.link, field: course.exists ? fieldOf(course.data() as Course) : 'stat', title: w.title, author: w.authorName, opening: w.opening.replace(/[#*_>`]/g, '').slice(0, 120), thumb: thumbOf((card.data() as Card | undefined) ?? { title: w.title }) };
	}));
}
