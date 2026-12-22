// Bonim's public shelf (phase 17): חיבורים their writers chose to put here, for anyone. Each
// is the writer's own published page (/w/…); the shelf is a separate choice from the course's library.
import type { PageServerLoad } from './$types';
import type { Course } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';

export const load: PageServerLoad = async ({ setHeaders }) => {
	// A public page: if the database does not answer, say so (never "no works yet").
	const read = await db.collection('works').where('shelf', '==', true).get().catch(() => null);
	if (!read) return { works: [], failed: true };
	const works = read.docs.map((d) => d.data() as Work).filter((w) => w.on && w.shelf);
	const courseIds = [...new Set(works.map((w) => w.courseId))];
	const titles = new Map((await Promise.all(courseIds.map(async (id) => [id, ((await db.doc(`courses/${id}`).get()).data() as Course | undefined)?.title.he ?? ''] as const))));
	setHeaders({ 'cache-control': 'public, max-age=300' });
	return {
		failed: false,
		works: works
			.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
			.map((w) => ({ link: w.link, title: w.title, author: w.authorName, course: titles.get(w.courseId) ?? '', chapters: w.chapters.length, opening: w.opening.slice(0, 220) }))
	};
};
