import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Course } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { readLesson } from '#lib/server/lessons.ts';
import { renderBlock } from '#lib/server/render.ts';

// The public page (phase 11): a stranger understands it on a phone in ten seconds and applies in
// three minutes. It shows the opening of a real lesson, and claims nothing we cannot show.
// Someone signed in goes straight to Today.
export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (locals.actor) redirect(307, '/today');
	let sample: { course: string; title: string; blocks: string[] } | null = null;
	// The page stands without the sample: a stranger must always see it.
	try {
		sample = await firstPage();
	} catch (e) {
		console.error('[front] no sample:', (e as Error)?.name);
	}
	setHeaders({ 'cache-control': 'public, max-age=300' });
	return { sample };
};

async function firstPage() {
	const courses = (await db.collection('courses').get()).docs.map((d) => d.data() as Course).sort((a, b) => a.id.localeCompare(b.id));
	for (const c of courses) {
		const first = c.lessons.filter((l) => l.id).sort((a, b) => a.n - b.n)[0];
		const found = first ? await readLesson(db, c.id, first.id!, 'he') : null;
		if (!found || found.lesson.locale !== 'he') continue;
		// The opening paragraphs only: words, no code or pictures, so it reads before anything loads.
		const blocks = found.lesson.blocks.filter((b) => b.kind === 'text').slice(0, 3).map((b) => renderBlock(b, c.id));
		if (blocks.length) return { course: c.title.he ?? c.title.en, title: found.lesson.title, blocks };
	}
	return null;
}
