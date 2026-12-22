import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fieldOf, workshopsOf } from '#lib/domain/path.ts';
import type { Card, Course, Field } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';
import { thumbOf, type Thumb } from '#lib/server/made.ts';

// The public page (phases 11 and 24): a stranger understands it on a phone in ten seconds, walks
// along what people really made, and applies in three minutes. It claims nothing we cannot show:
// works stand here only by their maker's choice of the public shelf, and what the courses make is
// said to be ahead. Someone signed in goes straight to their path.
export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (locals.actor) redirect(307, '/path');
	// The page stands without them: a stranger must always see it.
	const [works, ahead] = await Promise.all([shelf(), workshops()].map((p) => p.catch((e) => (console.error('[front]', (e as Error)?.name), [])))) as [Shown[], Ahead[]];
	setHeaders({ 'cache-control': 'public, max-age=300' });
	return { works, ahead };
};

interface Shown {
	key: string;
	field: Field;
	title: string;
	author: string;
	opening: string;
	thumb: Thumb;
}
interface Ahead {
	key: string;
	field: Field;
	title: string;
	makes: string;
	course: string;
}

async function shelf(): Promise<Shown[]> {
	const all = (await db.collection('works').where('shelf', '==', true).get()).docs.map((d) => d.data() as Work).filter((w) => w.on && w.shelf).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, 5);
	return Promise.all(all.map(async (w) => {
		const [course, card] = await db.getAll(db.doc(`courses/${w.courseId}`), db.doc(`cohorts/${w.cohortId}/cards/${w.chapters[0]}`));
		return { key: w.link, field: course.exists ? fieldOf(course.data() as Course) : 'stat', title: w.title, author: w.authorName, opening: w.opening.replace(/[#*_>`]/g, '').slice(0, 120), thumb: thumbOf((card.data() as Card | undefined) ?? { title: w.title }) };
	}));
}

/** One workshop from each course, a different field each time: what is made in it. */
async function workshops(): Promise<Ahead[]> {
	const courses = (await db.collection('courses').get()).docs.map((d) => d.data() as Course).filter((c) => c.lessons.some((l) => l.id)).sort((a, b) => a.id.localeCompare(b.id));
	const seen = new Set<Field>();
	return courses.flatMap((c) => {
		const w = workshopsOf(c)[0];
		if (!w || seen.has(fieldOf(c))) return [];
		seen.add(fieldOf(c));
		return [{ key: `${c.id}-${w.id}`, field: fieldOf(c), title: w.title, makes: w.makes, course: c.title.he ?? c.title.en }];
	}).slice(0, 5);
}
