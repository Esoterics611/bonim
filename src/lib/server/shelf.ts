// The courses as someone sees them before joining, and as a member finds them inside (atlas/ONBOARDING.md).
// What a stranger gets from here is a course's face, the names of its lessons, and one section its author
// opened. Nothing else of a lesson leaves this file.

import type { Firestore } from 'firebase-admin/firestore';
import { PLAIN_DRAWING } from '#lib/domain/face.ts';
import { lessonKey, lessonOpensOn } from '#lib/domain/page.ts';
import { courseBegun, fieldOf, isReading, triesOf, workshopsOf, type PathInput } from '#lib/domain/path.ts';
import type { Course, Field, Lesson } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import type { PageData } from '#lib/app/lesson/types.ts';
import { isGroup } from '#lib/domain/groups.ts';
import { groupsOn, type GroupCard } from './groups.ts';
import { coursesWaited } from './waits.ts';
import { lessonsOf } from './kept-lessons.ts';
import type { Seat } from './lessons.ts';
import { readPath } from './path.ts';
import { renderBlock } from './render.ts';
import type { TryPage } from './try.ts';

export interface PosterData {
	id: string;
	title: string;
	question: string;
	weeks: number;
	english: boolean;
	field: Field;
	tone: 'full' | 'pale' | 'ink';
	drawing: string[];
}
const titleOf = (c: Course) => c.title.he ?? c.title.en;
/** A course with no face of its own still has one inside, for those who take it: its name and a plain drawing. */
export const posterOf = (c: Course): PosterData => ({
	id: c.id, title: titleOf(c), question: c.face?.question ?? titleOf(c), weeks: c.weeks, english: c.language === 'en', field: fieldOf(c), tone: c.face?.tone ?? 'full', drawing: c.face?.drawing ?? PLAIN_DRAWING
});
/** On the shelf: it has a face, and every lesson it promises is written. */
const shown = (c: Course) => !!c.face && c.lessons.every((l) => l.id);
export async function shelfOf(db: Firestore): Promise<PosterData[]> {
	const all = (await db.collection('courses').get()).docs.map((d) => d.data() as Course).filter(shown);
	return all.sort((a, b) => (a.face!.order ?? 99) - (b.face!.order ?? 99) || a.id.localeCompare(b.id)).map(posterOf);
}

const pagesOf = async (db: Firestore, courseId: string): Promise<Lesson[]> => {
	const all = await lessonsOf(db, courseId);
	return all.filter((l) => l.locale === 'he' || !all.some((o) => o.id === l.id && o.locale === 'he'));
};
/** The one section anyone may read. */
function openOf(course: Course, pages: Lesson[]) {
	const [lessonId, at] = course.face?.open?.split('/') ?? [];
	const lesson = pages.find((l) => l.id === lessonId);
	const section = lesson && triesOf(lesson).find((t) => t.at === at);
	return lesson && section ? { lesson, section } : null;
}

export interface CourseView {
	poster: PosterData;
	about: string;
	hold: string;
	holdLine: string;
	needs: string;
	hours: string;
	lessons: number;
	/** Minutes of reading in a week, on average. 0 when it is too little to say anything. */
	minutes: number;
	parts: { id: string; title: string; line: string; lab: boolean; lessons: { n: number; title: string }[] }[];
	/** `lesson`: a section called "What it is" says nothing without the name of its chapter. */
	open: { lesson: string; title: string; minutes: number } | null;
	works: { link: string; title: string; author: string }[];
}
/** A course's page. `inside`: for someone whose group takes it, also when it is not on the shelf. */
export async function courseView(db: Firestore, id: string, inside: boolean): Promise<{ course: Course; view: CourseView } | null> {
	const course = /^[a-z0-9-]{1,64}$/.test(id) ? ((await db.doc(`courses/${id}`).get()).data() as Course | undefined) : undefined;
	if (!course || (!shown(course) && !inside)) return null;
	const [pages, made] = await Promise.all([pagesOf(db, id), db.collection('works').where('courseId', '==', id).get()]);
	const open = openOf(course, pages);
	const read = course.lessons.filter((l) => !l.shelf).reduce((n, l) => n + (pages.find((p) => p.id === l.id)?.minutes ?? 0), 0);
	return {
		course,
		view: {
			poster: posterOf(course),
			about: course.face?.about ?? course.for ?? '',
			hold: course.face?.hold ?? '', holdLine: course.face?.holdLine ?? '', needs: course.face?.needs ?? '', hours: course.face?.hours ?? '',
			lessons: course.lessons.filter((l) => !l.shelf).length,
			minutes: read / course.weeks < 18 ? 0 : Math.round(read / course.weeks / 5) * 5,
			parts: workshopsOf(course).map((w) => ({ id: w.id, title: w.title, line: course.face?.parts?.[w.id] ?? '', lab: w.kind === 'lab', lessons: w.lessons.flatMap((n) => course.lessons.filter((l) => l.n === n).map((l) => ({ n, title: l.title }))) })),
			open: open ? { lesson: course.lessons.find((l) => l.id === open.lesson.id)?.title ?? open.lesson.title, title: open.section.title, minutes: open.section.minutes } : null,
			// Their makers put these on the public shelf; what is shown to the group alone stays there.
			works: made.docs.map((d) => d.data() as Work).filter((w) => w.on && w.shelf).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, 6).map((w) => ({ link: w.link, title: w.title, author: w.authorName }))
		}
	};
}

/** The open section, as the page that reads a book shows it: its words, with nobody's questions and no way further in. */
export async function openSection(db: Firestore, course: Course): Promise<TryPage | null> {
	const found = shown(course) ? openOf(course, await pagesOf(db, course.id)) : null;
	if (!found) return null;
	const { lesson, section } = found;
	const page = {
		course: { id: course.id, title: titleOf(course) }, field: fieldOf(course), guide: false, open: true,
		fallback: lesson.locale === 'en', notYet: false, tries: triesOf(lesson).map((t) => ({ at: t.at, title: t.title, minutes: t.minutes, done: false })),
		lesson: { id: lesson.id, n: lesson.n, week: lesson.week, title: course.lessons.find((l) => l.id === lesson.id)?.title ?? lesson.title, minutes: lesson.minutes, version: lesson.version, home: '', explain: [] },
		blocks: lesson.blocks
			.filter((b) => section.blocks.includes(b.id) && b.kind !== 'guide' && b.kind !== 'part' && b.kind !== 'ship')
			// The book's own links lead to sections that are closed here: their words stay.
			.map((b) => ({ id: b.id, kind: b.kind, html: renderBlock(b, course.id).replace(/<a href="\/(?:path|learn)\/[^"]*">([\s\S]*?)<\/a>/g, '$1') })),
		pair: null, pairLines: [], names: {}, questions: [], notes: [], kept: []
	} as unknown as PageData;
	return { page, try: { at: section.at, title: section.title, minutes: section.minutes, ask: null }, field: fieldOf(course), reading: isReading(lesson), work: null, here: [], partners: [], mine: null, theirs: [], everyone: null, next: null, voices: [], hear: null };
}

// ── Inside ───────────────────────────────────────────────────────────

export interface MyLesson {
	n: number;
	title: string;
	state: 'done' | 'now' | 'open' | 'closed' | 'unwritten';
	href: string | null;
	opensOn: string;
}
export interface MyCourse {
	poster: PosterData;
	cohortId: string;
	group: string;
	/** Whoever guides it has every lesson, and no progress of their own. */
	guide: boolean;
	done: number;
	of: number;
	/** Where to go on. None: all that is open is done. */
	next: string | null;
	parts: { id: string; title: string; lessons: MyLesson[] }[];
	/** Its group, and the next evening: for a cohort that is one. */
	seat: { id: string; next: string | null } | null;
	/** A glossary and the like. */
	shelf: MyLesson[];
	library: { link: string; title: string; author: string; chapters: number }[];
}
/** My courses, whole, and the others: first those open to my group. */
export async function coursesInside(db: Firestore, seats: Seat[], uid: string, now: string): Promise<{ mine: MyCourse[]; more: (PosterData & { ours: boolean; next?: GroupCard; waits?: boolean })[] }> {
	const many = seats.length > 1;
	const mine: MyCourse[] = [];
	const ours: Course[] = [];
	for (const seat of seats) {
		const member = seat.me?.role === 'member';
		const { input } = await readPath(db, seat.cohort, uid, now);
		for (const c of input.courses) {
			// A guide has them all; a member, those chosen or begun. With one course there is nothing to choose.
			if (member && input.courses.length > 1 && !courseBegun(input, c.course.id)) {
				ours.push(c.course);
				continue;
			}
			mine.push(await myCourse(db, seat, now, input, c, many));
		}
	}
	const have = new Set(mine.map((m) => m.poster.id));
	const [shelf, groups, waited] = await Promise.all([shelfOf(db), groupsOn(db, now), coursesWaited(db, uid)]);
	const mineToo = ours.filter((c) => !have.has(c.id)).sort((a, b) => (a.face?.order ?? 99) - (b.face?.order ?? 99)).map((c) => ({ ...posterOf(c), ours: true }));
	return { mine, more: [...mineToo, ...shelf.filter((p) => !have.has(p.id) && !mineToo.some((o) => o.id === p.id)).map((p) => ({ ...p, ours: false, next: groups.find((g) => g.courseId === p.id), waits: waited.includes(p.id) }))] };
}

async function myCourse(db: Firestore, seat: Seat, now: string, input: PathInput, { course, tries, open }: PathInput['courses'][number], many: boolean): Promise<MyCourse> {
	const q = many ? `?cohort=${seat.cohort.id}` : '';
	const doneTry = (key: string, lesson: string) => !!input.reading?.tries?.[key] || !!input.reading?.done[lesson];
	let next: string | null = null;
	const row = (l: Course['lessons'][number]): MyLesson => {
		const key = l.id ? lessonKey(course.id, l.id) : '';
		const own = (l.id && tries[l.id]) || [];
		const left = own.find((t) => !doneTry(t.key, key));
		const isOpen = !!l.id && open.includes(l.id);
		const whole = l.id ? `/learn/${course.id}/${l.id}${q}` : null;
		const at = l.shelf || seat.guide ? whole : l.id ? `/path/${course.id}/${l.id}/${(left ?? own[0])?.at}${q}` : null;
		const done = own.length > 0 && !left;
		const first = !l.shelf && isOpen && !!left && !next;
		if (first) next = at;
		return { n: l.n, title: l.title, state: !l.id ? 'unwritten' : done ? 'done' : first && !seat.guide ? 'now' : isOpen ? 'open' : 'closed', href: isOpen || seat.guide ? at : null, opensOn: lessonOpensOn(seat.cohort, l.week) };
	};
	const parts = workshopsOf(course).map((w) => ({ id: w.id, title: w.title, lessons: w.lessons.flatMap((n) => course.lessons.filter((l) => l.n === n).map(row)) }));
	const all = parts.flatMap((p) => p.lessons);
	const [made, planned] = await Promise.all([
		db.collection('works').where('courseId', '==', course.id).get().then((s) => s.docs.map((d) => d.data() as Work)),
		isGroup(seat.cohort) ? db.collection(`cohorts/${seat.cohort.id}/live`).where('state', '==', 'planned').get().then((s) => s.docs.map((d) => String(d.get('startsAt'))).filter((at) => at > now).sort()[0] ?? null) : null
	]);
	return {
		poster: posterOf(course), cohortId: seat.cohort.id, group: seat.cohort.name, guide: seat.guide,
		done: all.filter((l) => l.state === 'done').length, of: all.length, next: seat.guide ? null : next, parts,
		seat: isGroup(seat.cohort) ? { id: seat.cohort.id, next: planned } : null,
		shelf: course.lessons.filter((l) => l.shelf).map(row),
		library: made.filter((w) => w.on && w.library).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).map((w) => ({ link: w.link, title: w.title, author: w.authorName, chapters: w.chapters.length }))
	};
}
