// One try, for the person who does it (phase 20, atlas/PATH.md 6.3): its own blocks, who is here,
// what I said, and what my partner said once I have. The lesson's own page decides who may read.

import type { Firestore } from 'firebase-admin/firestore';
import { fieldOf, triesOf } from '#lib/domain/path.ts';
import type { Course, Field, Locale, PairLine, Reading } from '#lib/domain/types.ts';
import type { PageData } from '#lib/app/lesson/types.ts';
import { lessonPage, readLesson, type Seat } from './lessons.ts';
import { readPath, stopsFor } from './path.ts';

export interface TryPage {
	page: PageData;
	try: { at: string; title: string; minutes: number; ask: string | null };
	field: Field;
	/** Who is at this try now, my partner first. */
	here: string[];
	partner: string;
	mine: { said: string; at: string } | null;
	/** My partner's sentence. Sent only after mine. */
	theirs: string | null;
	/** Guides: everyone's, with names. */
	everyone: { name: string; said: string }[] | null;
	next: { href: string; title: string; field: Field } | null;
}

export async function tryPage(db: Firestore, seat: Seat, course: Course, lessonId: string, portionId: string, locale: Locale, now: string, many: boolean): Promise<TryPage | null> {
	const [page, found] = await Promise.all([lessonPage(db, seat, course, lessonId, locale, now), readLesson(db, course.id, lessonId, locale)]);
	const own = found && triesOf(found.lesson).find((t) => t.at === portionId);
	if (!page || !own) return null;
	const c = seat.cohort.id;
	const base = { page: { ...page, blocks: page.blocks.filter((b) => own.blocks.includes(b.id)), lesson: { ...page.lesson, explain: [], home: '' } }, try: { at: own.at, title: own.title, minutes: own.minutes, ask: own.ask ?? null }, field: fieldOf(course) };
	const nobody = { here: [], partner: '', mine: null, theirs: null, everyone: null, next: null };
	if (!page.open && !seat.guide) return { ...base, ...nobody };

	if (seat.guide) {
		const readings = (await db.collection(`cohorts/${c}/reading`).get()).docs.map((d) => d.data() as Reading);
		const everyone = readings.flatMap((r) => (r.tries?.[own.key]?.said ? [{ name: page.names[r.userId] ?? '', said: r.tries[own.key].said!, at: r.tries[own.key].at }] : []));
		return { ...base, ...nobody, everyone: everyone.sort((a, b) => a.at.localeCompare(b.at)).map(({ name, said }) => ({ name, said })) };
	}
	const uid = seat.me!.userId;
	const read = await readPath(db, seat.cohort, uid, now);
	const other = read.input.partners[0];
	const line = own.ask ? page.pairLines.filter((l) => l.blockId === own.ask) : [];
	const kept = read.input.reading?.tries?.[own.key];
	const before = line.find((l) => l.by === uid);
	const mine = kept ? { said: kept.said ?? '', at: kept.at } : before ? { said: before.text, at: before.at } : read.input.reading?.done[own.lessonKey] ? { said: '', at: read.input.reading.done[own.lessonKey] } : null;
	let theirs: string | null = null;
	if (mine?.said && other) {
		theirs = ((await db.doc(`cohorts/${c}/reading/${other}`).get()).data() as Reading | undefined)?.tries?.[own.key]?.said ?? (line.find((l) => l.by === other) as Pick<PairLine, 'text'> | undefined)?.text ?? null;
	}
	const at = stopsFor(read, seat.cohort, many).find((s) => s.state === 'now');
	const there = (read.input.here?.[own.key] ?? []).sort((a, b) => Number(b === other) - Number(a === other));
	return {
		...base,
		here: there.map((u) => read.names[u] ?? '').filter(Boolean),
		partner: other ? (read.names[other] ?? '') : '',
		mine,
		theirs,
		everyone: null,
		// The pair's lines hold what my partner wrote: not before I have written mine.
		page: { ...base.page, pairLines: [] },
		next: at && at.key !== own.key ? { href: at.act === 'rest' ? '/path' : at.href, title: at.title, field: at.field } : null
	};
}
