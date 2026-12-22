// A workshop, as one person may see it. The workshop's document knows who holds which piece, so it
// is read here and only here; a piece's words leave the server for its holder, for guides, and for
// everyone seated once it was told (mayRead in src/lib/domain/workshop.ts).

import type { Firestore } from 'firebase-admin/firestore';
import { isGuide } from '#lib/domain/page.ts';
import { fieldOf } from '#lib/domain/path.ts';
import { defOf, lessonIdsOf, mayRead, missingTries, onPage, partsOf } from '#lib/domain/workshop.ts';
import type { Card, Cohort, Course, CourseWorkshop, Lesson, LiveSession, Member, Reading, Stage, Workshop } from '#lib/domain/types.ts';
import { db } from './firebase.ts';
import { anyLesson, seatsOf } from './lessons.ts';
import { thumbOf, type Thumb } from './made.ts';
import type { Work } from '#lib/domain/work.ts';
import { renderBlock, renderMarkdown } from './render.ts';

export interface Found {
	cohort: Cohort;
	me: Member | null;
	guide: boolean;
	uid: string;
	course: Course;
	def: CourseWorkshop;
	key: string;
	lessons: Lesson[];
	/** The one I sit in, or the newest. None: no guide opened it yet. */
	w: Workshop | null;
	names: Record<string, string>;
	members: Member[];
	many: boolean;
}

/** The workshop behind an address, for someone of a cohort that takes its course. */
export async function findWorkshop(locals: App.Locals, courseId: string, workshopId: string, cohortId: string | null): Promise<Found | null> {
	if (!locals.actor || !/^[a-z0-9-]{1,64}$/.test(courseId) || !/^[a-z0-9-]{1,64}$/.test(workshopId)) return null;
	const seats = (await seatsOf(db, locals.actor, locals.user)).filter((s) => s.cohort.courseIds.includes(courseId));
	const seat = seats.find((s) => s.cohort.id === cohortId) ?? seats[0];
	const course = seat && ((await db.doc(`courses/${courseId}`).get()).data() as Course | undefined);
	const key = `${courseId}/${workshopId}`;
	const def = defOf(course, key);
	if (!seat || !course || !def) return null;
	const c = seat.cohort.id;
	const [lessons, runs, members] = await Promise.all([
		Promise.all(lessonIdsOf(course, def).map((id) => anyLesson(db, courseId, id))),
		db.collection(`cohorts/${c}/workshops`).where('key', '==', key).get(),
		db.collection(`cohorts/${c}/members`).get()
	]);
	const all = runs.docs.map((d) => d.data() as Workshop).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	const uid = locals.actor.uid;
	const people = members.docs.map((d) => d.data() as Member);
	return {
		cohort: seat.cohort, me: seat.me, guide: seat.guide, uid, course, def, key,
		lessons: lessons.filter((l) => !!l),
		w: all.find((x) => x.memberIds.includes(uid) && x.state !== 'done') ?? all.find((x) => x.state !== 'done') ?? all.find((x) => x.memberIds.includes(uid)) ?? all[0] ?? null,
		names: Object.fromEntries(people.map((m) => [m.userId, m.name])),
		members: people.filter((m) => m.active && m.role === 'member'),
		many: seats.length > 1
	};
}

const cardsOf = async (f: Found) => (f.w ? (await db.collection(`cohorts/${f.cohort.id}/cards`).where('crewId', '==', f.w.crewId).get()).docs.map((d) => d.data() as Card) : []);
const eveningsOf = async (f: Found) =>
	f.w?.evenings.length ? (await db.getAll(...f.w.evenings.map((id) => db.doc(`cohorts/${f.cohort.id}/live/${id}`)))).flatMap((d) => (d.exists ? [d.data() as LiveSession] : [])).sort((a, b) => a.startsAt.localeCompare(b.startsAt)) : [];
/** A draft the team may see: handed in, shown by its writer, or on GitHub. */
export const seen = (card: Card) => !!card.piece?.handedIn || !!card.piece?.shown || !!card.pr;

/** Its words: a linked pull request alone does not show what is still being written. */
export const wordsShown = (card: Card) => !!card.piece?.handedIn || !!card.piece?.shown;

export interface WorkView {
	key: string;
	who: string;
	owner: string;
	title: string;
	stage: Stage;
	/** Only where it may be read. */
	open: boolean;
	notes: number;
}

/**
 * What earlier groups made here, to open and read: works in the course's library, by their makers'
 * own choice, with a chapter made in one of this workshop's lessons.
 */
async function earlierWorks(f: Found): Promise<{ href: string; title: string; author: string; thumb: Thumb }[]> {
	const ids = new Set(f.lessons.map((l) => `${f.course.id}/${l.id}`));
	const works = (await db.collection('works').where('courseId', '==', f.course.id).get()).docs.map((d) => d.data() as Work).filter((w) => w.on && w.library && w.cohortId !== f.cohort.id).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, 12);
	const found = await Promise.all(works.map(async (w) => {
		const cards = w.chapters.length ? (await db.getAll(...w.chapters.map((k) => db.doc(`cohorts/${w.cohortId}/cards/${k}`)))).map((d) => d.data() as Card | undefined) : [];
		const card = cards.find((c) => c?.stage === 'shipped' && c.ownerId === w.userId && !!c.lessonId && ids.has(c.lessonId));
		return card ? [{ href: `/w/${w.link}#ch-${card.key}`, title: card.title, author: w.authorName, thumb: thumbOf(card) }] : [];
	}));
	return found.flat().slice(0, 3);
}

/** The door (design/path/workshop.png): what it makes, who sits, the pieces by name, the evenings. */
export async function doorOf(f: Found) {
	const { w, course, def, guide, uid } = f;
	const [cards, evenings, reading, before] = await Promise.all([
		cardsOf(f),
		eveningsOf(f),
		f.me ? db.doc(`cohorts/${f.cohort.id}/reading/${uid}`).get() : null,
		// What came out of it before, in this cohort: works that shipped from its last lesson.
		f.lessons.length ? db.collection(`cohorts/${f.cohort.id}/cards`).where('lessonId', '==', `${course.id}/${f.lessons.at(-1)!.id}`).get() : null
	]);
	const seated = !!w?.memberIds.includes(uid);
	const q = f.many ? `?cohort=${f.cohort.id}` : '';
	const missing = guide ? [] : missingTries(course, def, f.lessons, reading?.data() as Reading | undefined).map((t) => ({ title: t.title, href: `/path/${t.lessonKey}/${t.at}${q}` }));
	const live = evenings.find((e) => e.state === 'live');
	const free = w ? w.seats - w.memberIds.length : 0;
	const state = !f.lessons.length ? 'unwritten' : w?.state === 'done' ? 'done' : seated ? 'mine' : !w ? (missing.length ? 'closed' : 'waits') : missing.length ? 'closed' : free > 0 ? 'open' : 'full';
	const works: WorkView[] = cards
		.filter((x) => x.ownerId && (seated || guide || w?.state === 'done'))
		.map((x) => ({ key: x.key, who: f.names[x.ownerId!] ?? '', owner: x.ownerId!, title: x.title, stage: x.stage, open: x.ownerId === uid || seen(x), notes: x.notes?.length ?? 0 }));
	return {
		cohortId: f.cohort.id, uid, guide, key: f.key, field: fieldOf(course), title: def.title, makes: def.makes, kind: def.kind ?? 'workshop', timeZone: f.cohort.timeZone,
		state: state as 'unwritten' | 'closed' | 'waits' | 'open' | 'full' | 'mine' | 'done',
		id: w?.id ?? null,
		seats: w?.seats ?? def.seats ?? 6,
		people: (w?.memberIds ?? []).map((u) => ({ uid: u, name: f.names[u] ?? '' })),
		missing,
		parts: partsOf(f.lessons).map((p) => ({ id: p.id, title: p.title, holder: w?.parts?.[p.id] ?? null, name: f.names[w?.parts?.[p.id] ?? ''] ?? '', told: !!w?.told?.[p.id] })),
		evenings: evenings.map((e) => ({ id: e.id, startsAt: e.startsAt, state: e.state, heard: e.recording?.state === 'ready', paged: e.marks.length > 0 })),
		evening: live ? 'live' : evenings.some((e) => e.state === 'planned' && Date.parse(e.startsAt) - Date.now() < 15 * 60_000) ? 'soon' : null,
		planned: def.evenings ?? 2,
		work: works.find((x) => x.owner === uid) ?? null,
		works,
		earlier: await earlierWorks(f),
		before: (before?.docs ?? []).map((d) => d.data() as Card).filter((x) => x.stage === 'shipped' && x.crewId !== w?.crewId).slice(0, 3).map((x) => x.title),
		// For the guide: who may be seated.
		others: guide && w ? f.members.filter((m) => !w.memberIds.includes(m.userId)).map((m) => ({ uid: m.userId, name: m.name })) : []
	};
}
export type Door = Awaited<ReturnType<typeof doorOf>>;

/** Each thing one can mark in a piece: a cell, a line, a paragraph. Numbered, so the mark holds. */
export function pickable(html: string, pick: number | undefined): string {
	let n = 0;
	return html.replace(/<(td|li|p)(?=[\s>])/g, (_, tag: string) => {
		const i = n++;
		return `<${tag} data-pick="${i}"${i === pick ? ' class="picked"' : ''}`;
	});
}

/** The pieces, as this person may see them. The words of a closed one are not here at all. */
export function piecesOf(f: Found) {
	const w = f.w;
	if (!w) return [];
	return partsOf(f.lessons).map((p) => {
		const holder = w.parts?.[p.id] ?? null;
		const read = mayRead(w, p.id, f.uid, f.guide);
		const mark = w.marks?.[p.id];
		return { id: p.id, title: p.title, holder, name: holder ? (f.names[holder] ?? '') : '', mine: holder === f.uid, told: !!w.told?.[p.id], ...(read ? { html: pickable(renderMarkdown(p.md), mark?.pick), mark: { pick: mark?.pick ?? null, text: mark?.text ?? '' } } : {}) };
	});
}
export type Piece = ReturnType<typeof piecesOf>[number];

/** Whether someone may enter what belongs to a workshop's evening: its team, and guides. */
export async function maySit(store: Firestore, cohortId: string, uid: string, workshopId: string, guide: boolean): Promise<boolean> {
	if (guide) return true;
	return !!((await store.doc(`cohorts/${cohortId}/workshops/${workshopId}`).get()).data() as Workshop | undefined)?.memberIds.includes(uid);
}
/** A lesson as the page everyone has open in an evening: no guide's notes, no pieces, no answer to a guess. */
export const pageBlocks = (l: Lesson, courseId: string) => l.blocks.filter((b) => onPage(b) && b.kind !== 'ship').map((b) => ({ id: b.id, kind: b.kind, html: renderBlock({ ...b, ...(b.play?.tool === 'guess' ? { md: '' } : {}) }, courseId) }));

/** On now, and opened by the guide to the cohort's listeners. */
export async function openNow(f: Found): Promise<boolean> {
	return !!f.w && !!f.me?.active && (await db.collection(`cohorts/${f.cohort.id}/live`).where('workshopId', '==', f.w.id).get()).docs.some((d) => d.get('state') === 'live' && d.get('open') === true);
}
export { isGuide };
