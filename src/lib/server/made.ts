// What I made (phase 22, atlas/PATH.md 6.8): my shipped works on the line I walked, newest first,
// across every cohort I am in. Everything here already existed: cards, tries, voices, the book.
import type { Firestore } from 'firebase-admin/firestore';
import { fieldOf, triesOf } from '#lib/domain/path.ts';
import { workPath, type Work } from '#lib/domain/work.ts';
import { lessonsOf } from './kept-lessons.ts';
import type { Card, Cohort, Course, Field, Member, Reading, User, Voice } from '#lib/domain/types.ts';

/** A small picture of the work itself: the numbers in its table, or the lengths of its lines. */
export type Thumb = { bars: number[] } | { lines: number[] };
export function thumbOf(card: Pick<Card, 'piece' | 'title'>): Thumb {
	const md = card.piece?.md ?? '';
	const cells = md.split('\n').filter((l) => l.trim().startsWith('|')).map((l) => Number(l.trim().replace(/^\||\|$/g, '').split('|').at(-1)?.replace(/[^\d.-]/g, '') || NaN)).filter((n) => Number.isFinite(n) && n > 0).slice(0, 6);
	const top = Math.max(...cells, 0);
	if (cells.length > 1) return { bars: cells.map((n) => n / top) };
	const lines = md.split(/\n+/).filter((l) => l.trim() && !l.trim().startsWith('|')).map((l) => Math.min(1, Math.max(0.3, l.length / 90))).slice(0, 8);
	return { lines: lines.length ? lines : [...card.title.split(/\s+/)].slice(0, 6).map((w) => Math.min(1, 0.35 + w.length / 12)) };
}

export interface Made {
	key: string;
	cohortId: string;
	title: string;
	why: string;
	at: string;
	field: Field;
	reader: string;
	voiced: boolean;
	thumb: Thumb;
	/** Tries finished between the work before it and this one. */
	tries: number;
	/** Where anyone may see it, if I opened such a place. */
	address: string | null;
}

export async function madeBy(db: Firestore, user: User) {
	const cohortIn = new Map<string, boolean>();
	const seats = (await Promise.all(user.cohortIds.map(async (id) => {
		const [co, me] = await db.getAll(db.doc(`cohorts/${id}`), db.doc(`cohorts/${id}/members/${user.id}`));
		cohortIn.set(id, (me.data() as Member | undefined)?.active === true);
		return co.exists && (me.data() as Member | undefined)?.role === 'member' ? (co.data() as Cohort) : null;
	}))).filter((c) => !!c);
	const all = await Promise.all(seats.map(async (cohort) => {
		const c = `cohorts/${cohort.id}`;
		const [cards, members, reading, voices, book, ...courses] = await Promise.all([
			db.collection(`${c}/cards`).where('ownerId', '==', user.id).get(),
			db.collection(`${c}/members`).get(),
			db.doc(`${c}/reading/${user.id}`).get(),
			db.collection(`${c}/voices`).where('userId', '==', user.id).get(),
			db.doc(workPath(cohort.id, user.id)).get(),
			...cohort.courseIds.map((id) => db.doc(`courses/${id}`).get())
		]);
		const field = new Map(courses.filter((d) => d.exists).map((d) => [d.id, fieldOf(d.data() as Course)]));
		const work = book.data() as Work | undefined;
		// A lesson finished as a whole counts all its tries, as on the path.
		const read = reading.data() as Reading | undefined;
		const done = new Map(Object.entries(read?.tries ?? {}).map(([k, v]) => [k, v.at]));
		await Promise.all(Object.entries(read?.done ?? {}).map(async ([key, at]) => {
			const [courseId, lessonId] = key.split('/');
			const lesson = field.has(courseId) ? (await lessonsOf(db, courseId)).filter((l) => l.id === lessonId).sort((a, b) => Number(b.locale === 'he') - Number(a.locale === 'he'))[0] : null;
			for (const t of lesson ? triesOf(lesson) : []) if (!done.has(t.key)) done.set(t.key, at);
		}));
		const shipped = cards.docs.map((d) => d.data() as Card).filter((x) => x.stage === 'shipped');
		return {
			work: work ? { title: work.title, link: work.link, on: work.on, library: work.library, shelf: !!work.shelf } : null,
			thanks: voices.docs.reduce((n, d) => n + (d.data() as Voice).thanks.length, 0),
			tries: [...done].map(([k, at]) => ({ at, field: field.get(k.split('/')[0]) ?? ('stat' as Field) })),
			works: shipped.map((x): Made => ({
				key: x.key, cohortId: cohort.id, title: x.title, why: x.why, at: x.movedAt,
				field: field.get(x.lessonId?.split('/')[0] ?? cohort.courseIds[0]) ?? 'stat',
				// Someone who left keeps their work, without the others' names.
				reader: !cohortIn.get(cohort.id) ? '' : String(members.docs.find((d) => d.id === (x.reviewerId ?? x.pr?.approvedBy))?.get('name') ?? '').split(/\s+/)[0],
				voiced: Object.keys(x.explanation?.answers ?? {}).length > 0,
				thumb: thumbOf(x), tries: 0,
				address: work?.on && work.chapters.includes(x.key) ? `/w/${work.link}` : user.record?.on ? `/r/${user.record.address}` : (x.pr?.url ?? null)
			}))
		};
	}));
	const works = all.flatMap((x) => x.works).sort((a, b) => b.at.localeCompare(a.at));
	const tries = all.flatMap((x) => x.tries);
	works.forEach((w, i) => (w.tries = tries.filter((t) => t.at <= w.at && t.at > (works[i + 1]?.at ?? '')).length));
	return {
		works,
		tries: tries.length,
		fields: new Set([...works.map((w) => w.field), ...tries.map((t) => t.field)]).size,
		thanks: all.reduce((n, x) => n + x.thanks, 0),
		books: all.flatMap((x) => (x.work ? [x.work] : [])),
		courseIds: [...new Set(seats.flatMap((c) => c.courseIds))]
	};
}
