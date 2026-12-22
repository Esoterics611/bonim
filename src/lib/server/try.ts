// One try, for the person who does it (phase 20, atlas/PATH.md 6.3): its own blocks, who is here,
// what I said, and what my partner said once I have. The lesson's own page decides who may read.

import type { Firestore } from 'firebase-admin/firestore';
import { playTimes } from '#lib/domain/recording.ts';
import { fieldOf, isReading, smallLessons, triesOf, workshopsOf } from '#lib/domain/path.ts';
import type { Course, Field, Locale, Reading } from '#lib/domain/types.ts';
import type { PageData } from '#lib/app/lesson/types.ts';
import { lessonPage, readLesson, type Seat } from './lessons.ts';
import { readPath, stopsFor } from './path.ts';
import { renderMarkdown } from './render.ts';
import { voicesAt, type HeardVoice } from './voices.ts';

export interface TryPage {
	page: PageData;
	try: { at: string; title: string; minutes: number; ask: string | null };
	field: Field;
	/** Who is at this try now, my partners first. */
	here: string[];
	/** My partners now: one, or two in a group of three. Each of them may see my sentence, once they have written theirs. */
	partners: string[];
	mine: { said: string; at: string } | null;
	/** What my partners said. Sent only after mine. */
	theirs: { name: string; said: string }[];
	/** Guides: everyone's, with names. */
	everyone: { name: string; said: string }[] | null;
	next: { href: string; title: string; field: Field } | null;
	/** Left here by whoever explained at this stop. Sent only after my own sentence. */
	voices: HeardVoice[];
	/** Pages of a book (Reading.svelte), and not one idea with something in the hands. */
	reading: boolean;
	/** What the chapter asks to write, and where it is written. */
	work: { html: string; href: string } | null;
	/** Where the lesson's recording speaks about this try, in seconds. */
	hear: { liveId: string; at: number } | null;
}

/** The first moment the guide moved the lesson to one of this try's paragraphs. */
export function hearOf(replay: PageData['replay'], blocks: string[]): TryPage['hear'] {
	const rec = replay?.live.recording;
	if (rec?.state !== 'ready' || !rec.sound) return null;
	const times = playTimes(replay!.live.marks, rec.pieces);
	const at = blocks.flatMap((b) => times.get(b) ?? []);
	return at.length ? { liveId: replay!.live.id, at: Math.floor(Math.min(...at)) } : null;
}

export async function tryPage(db: Firestore, seat: Seat, course: Course, lessonId: string, portionId: string, locale: Locale, now: string, many: boolean): Promise<TryPage | null> {
	const [page, found] = await Promise.all([lessonPage(db, seat, course, lessonId, locale, now), readLesson(db, course.id, lessonId, locale)]);
	const own = found && triesOf(found.lesson).find((t) => t.at === portionId);
	if (!page || !own) return null;
	const c = seat.cohort.id;
	const reading = isReading(page.blocks.filter((b) => own.blocks.includes(b.id)));
	const w = workshopsOf(course).find((w) => w.lessons.includes(found.lesson.n));
	const where = many ? `?c=${c}` : '';
	const work = found.lesson.ship && w ? { html: renderMarkdown(found.lesson.ship), href: smallLessons(course).includes(lessonId) ? `/path/small/${course.id}/${lessonId}${where}` : `/workshop/${course.id}/${w.id}${where}` } : null;
	const base = {
		reading,
		work,
		 page: { ...page, blocks: page.blocks.filter((b) => own.blocks.includes(b.id)), lesson: { ...page.lesson, explain: [], home: '' } }, try: { at: own.at, title: own.title, minutes: own.minutes, ask: own.ask ?? null }, field: fieldOf(course) };
	const hear = hearOf(page.replay, own.blocks);
	const nobody = { here: [], partners: [], mine: null, theirs: [], everyone: null, next: null, voices: [], hear: page.open || seat.guide ? hear : null };
	if (!page.open && !seat.guide) return { ...base, ...nobody };

	if (seat.guide) {
		const readings = (await db.collection(`cohorts/${c}/reading`).get()).docs.map((d) => d.data() as Reading);
		const everyone = readings.flatMap((r) => (r.tries?.[own.key]?.said ? [{ name: page.names[r.userId] ?? '', said: r.tries[own.key].said!, at: r.tries[own.key].at }] : []));
		return { ...base, ...nobody, everyone: everyone.sort((a, b) => a.at.localeCompare(b.at)).map(({ name, said }) => ({ name, said })) };
	}
	const uid = seat.me!.userId;
	const read = await readPath(db, seat.cohort, uid, now);
	const others = read.input.partners;
	const line = own.ask ? page.pairLines.filter((l) => l.blockId === own.ask) : [];
	const kept = read.input.reading?.tries?.[own.key];
	const before = line.find((l) => l.by === uid);
	const mine = kept ? { said: kept.said ?? '', at: kept.at } : before ? { said: before.text, at: before.at } : read.input.reading?.done[own.lessonKey] ? { said: '', at: read.input.reading.done[own.lessonKey] } : null;
	let theirs: TryPage['theirs'] = [];
	if (mine?.said && others.length) {
		const readings = await db.getAll(...others.map((u) => db.doc(`cohorts/${c}/reading/${u}`)));
		theirs = others.flatMap((u, i) => {
			const said = (readings[i].data() as Reading | undefined)?.tries?.[own.key]?.said ?? line.find((l) => l.by === u)?.text;
			return said ? [{ name: read.names[u] ?? '', said }] : [];
		});
	}
	const at = stopsFor(read, seat.cohort, many).find((s) => s.state === 'now');
	const there = (read.input.here?.[own.key] ?? []).sort((a, b) => Number(others.includes(b)) - Number(others.includes(a)));
	return {
		...base,
		here: there.map((u) => read.names[u] ?? '').filter(Boolean),
		partners: others.map((u) => read.names[u] ?? '').filter(Boolean),
		mine,
		theirs,
		everyone: null,
		hear,
		voices: await voicesAt(db, own.key, seat.cohort, seat.me!, read.input.reading),
		// The pair's lines hold what my partner wrote: not before I have written mine.
		// Questions inside a book's section are answered together, on one line of the pair's.
		page: { ...base.page, pairLines: reading ? base.page.pairLines.filter((l) => own.blocks.includes(l.blockId)) : [] },
		next: at && at.key !== own.key ? { href: at.act === 'rest' ? '/path' : at.href, title: at.title, field: at.field } : null
	};
}
