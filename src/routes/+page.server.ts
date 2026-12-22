import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fieldOf, workshopsOf } from '#lib/domain/path.ts';
import type { Card, Course, Field } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { db } from '#lib/server/firebase.ts';
import { readLesson } from '#lib/server/lessons.ts';
import { renderBlock } from '#lib/server/render.ts';
import { thumbOf, type Thumb } from '#lib/server/made.ts';

// The public page (phases 11 and 24): a stranger understands it on a phone in ten seconds, walks
// along what people really made, and applies in three minutes. It claims nothing we cannot show:
// works stand here only by their maker's choice of the public shelf, and what the courses make is
// said to be ahead. Someone signed in goes straight to their path.
export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (locals.actor) redirect(307, '/path');
	// The page stands without them: a stranger must always see it.
	const [works, ahead, sample] = await Promise.all([shelf(), workshops(), opening()].map((p) => p.catch((e) => (console.error('[front]', (e as Error)?.name), [])))) as [Shown[], Ahead[], Sample[]];
	setHeaders({ 'cache-control': 'public, max-age=300' });
	return { works, ahead, sample: sample[0] ?? null };
};

interface Shown {
	key: string;
	field: Field;
	title: string;
	author: string;
	opening: string;
	thumb: Thumb;
}
interface Sample {
	course: string;
	title: string;
	field: Field;
	blocks: string[];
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

/** The course whose opening stands on the front page. */
const OPENS = 'decentralized-investment-banking';
/** The opening words of a real lesson: no code or pictures, so it reads before anything loads. */
async function opening(): Promise<Sample[]> {
	const courses = (await db.collection('courses').get()).docs.map((d) => d.data() as Course).sort((a, b) => Number(b.id === OPENS) - Number(a.id === OPENS) || a.id.localeCompare(b.id));
	for (const c of courses) {
		const first = c.lessons.filter((l) => l.id).sort((a, b) => a.n - b.n)[0];
		const found = first ? await readLesson(db, c.id, first.id!, 'he') : null;
		if (!found || (found.lesson.locale !== 'he' && c.language !== 'en')) continue;
		const blocks = found.lesson.blocks.filter((b) => b.kind === 'text').slice(0, 2).map((b) => renderBlock(b, c.id));
		if (blocks.length) return [{ course: c.title.he ?? c.title.en, title: found.lesson.title, field: fieldOf(c), blocks }];
	}
	return [];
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
