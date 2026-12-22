// The path (phase 19, atlas/PATH.md section 5). Most of it is worked out, not stored: what is
// behind me, one thing now, and what comes next, from what already happened and from the order I
// chose. Pure: the time and everything read come in.

import { Refused } from './types.ts';
import type { Card, Cohort, Course, CourseWorkshop, Field, Guesses, Lesson, LiveSession, Member, PairLine, PathChoice, Reading } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { isLessonOpen, lessonDocPaths, lessonIn } from './page.ts';
import { stepsFor, type SessionLike, type Step } from './today.ts';

/** Workshops shown ahead. The rest are in Bend. */
export const AHEAD = 3;
export const pathPath = (c: string, uid: string) => `cohorts/${c}/paths/${uid}`;

// ── A course, as tries and workshops ────────────────────────────────

export interface Try {
	/** `${courseId}/${lessonId}/${portionId}` */
	key: string;
	lessonKey: string;
	/** The portion's id, where the try starts. The lesson's first block when it has no portions. */
	at: string;
	title: string;
	minutes: number;
	/** The lesson's title. */
	lesson: string;
	/** The discussion question that closes it. */
	ask?: string;
	/** Its blocks: who reads one of them is at this try. */
	blocks: string[];
}

const wordsOf = (md: string) => md.split(/\s+/).filter(Boolean).length;

/** A chapter of a book: every portion of it is read as a page. Known by its mark, or by what only a book holds. */
export const isReading = (l: Pick<Lesson, 'book' | 'blocks'>) => !!l.book || l.blocks.some((b) => b.kind === 'heading' || b.kind === 'note' || b.kind === 'reveal');

/** A lesson's tries: a portion each. What stands before the first portion belongs to the first. */
export function triesOf(lesson: Pick<Lesson, 'id' | 'courseId' | 'title' | 'minutes' | 'blocks' | 'book'>): Try[] {
	const lessonKey = `${lesson.courseId}/${lesson.id}`;
	const book = isReading(lesson);
	const parts: { at: string; title: string; words: number; ask?: string; blocks: string[] }[] = [];
	const opening: string[] = [];
	let before = 0;
	for (const b of lesson.blocks) {
		if (b.kind === 'portion') parts.push({ at: b.id, title: b.md, words: parts.length ? 0 : before, blocks: [...(parts.length ? [] : opening), b.id] });
		else if (b.kind === 'guide' || b.kind === 'ship' || b.kind === 'part') continue; // a tool counts by its words, like the text
		else if (!parts.length) {
			before += wordsOf(b.md);
			opening.push(b.id);
		}
		else {
			const p = parts[parts.length - 1];
			p.words += wordsOf(b.md);
			p.blocks.push(b.id);
			if (b.kind === 'discuss') p.ask = b.id;
		}
	}
	if (!parts.length) parts.push({ at: lesson.blocks[0]?.id ?? lesson.id, title: lesson.title, words: before, blocks: opening });
	const all = parts.reduce((n, p) => n + p.words, 0) || 1;
	return parts.map((p) => ({
		key: `${lessonKey}/${p.at}`,
		lessonKey,
		at: p.at,
		title: p.title,
		lesson: lesson.title,
		// The lesson's own minutes, shared by length.
		minutes: Math.max(1, Math.round((lesson.minutes * p.words) / all)),
		blocks: p.blocks,
		// In a book's section the questions stand where they come up, and none of them closes it.
		...(p.ask && !book ? { ask: p.ask } : {})
	}));
}

/** The course's workshops: as grouped in the outline, or one for each lesson. */
export function workshopsOf(course: Course): CourseWorkshop[] {
	return course.workshops?.length ? course.workshops : course.lessons.map((l) => ({ id: `l${l.n}`, title: l.title, makes: l.ship, lessons: [l.n] }));
}

/** Lessons with a small work of their own: all but the last of a workshop, whose ship is the workshop's work. */
export const smallLessons = (course: Course): string[] =>
	workshopsOf(course).flatMap((w) => w.lessons.slice(0, -1).flatMap((n) => {
		const l = course.lessons.find((x) => x.n === n);
		return l?.id && l.ship?.trim() ? [l.id] : [];
	}));

/** Courses published before phase 19 have no field: numbers' blue, until the outline names one. */
export const fieldOf = (course: Pick<Course, 'field'>): Field => course.field ?? 'stat';

// ── What a path is worked out from ──────────────────────────────────

export interface PathCourse {
	course: Course;
	/** By lesson id: only lessons that are written. */
	tries: Record<string, Try[]>;
	/** Lesson ids open to me now. */
	open: string[];
}

export interface PathInput {
	me: string;
	now: string;
	away: boolean;
	/** In the cohort's order. */
	courses: PathCourse[];
	reading?: Pick<Reading, 'done' | 'tries'>;
	/** What my pairs said. One closes a try for whoever wrote it. */
	pairLines: Pick<PairLine, 'courseId' | 'lessonId' | 'blockId' | 'at' | 'by'>[];
	/** My crew's cards. */
	cards: Card[];
	sessions: SessionLike[];
	partners: string[];
	choice?: Pick<PathChoice, 'order' | 'left' | 'small'>;
	/** I have a crew, so a small work has a place to stand. */
	crew?: boolean;
	/** The course is in its last week and my works are not gathered yet (phase 12). */
	publish?: boolean;
	/** Who is there now, by lesson (`${courseId}/${lessonId}`) and by try. Never me. */
	here?: Record<string, string[]>;
}

/** What the one button does now. */
export type Act = Exclude<Step['kind'], 'page' | 'build' | 'take'> | 'try' | 'make' | 'small' | 'publish';

export interface Stop {
	/** step: now, when it is neither a try nor simply the next thing (work sent back, an evening on). */
	kind: 'try' | 'workshop' | 'lab' | 'step';
	key: string;
	field: Field;
	title: string;
	state: 'past' | 'now' | 'next';
	/** It can be opened today. */
	open: boolean;
	/** The workshop it belongs to. Stops of one workshop stand on one line. */
	of?: string;
	minutes?: number;
	/** past: when. */
	at?: string;
	/** A workshop's next evening. */
	evening?: string;
	/** A workshop: how many of its tries are still missing before it opens. 0: it is open. */
	missing?: number;
	/** A workshop I got up from: half filled. */
	left?: boolean;
	cardKey?: string;
	lessonKey?: string;
	/** A try: its lesson's title, for a row of tries further ahead. */
	lesson?: string;
	/** Where in the lesson: a block's id. */
	block?: string;
	/** now: what the button does. */
	act?: Act;
	startsAt?: string;
	/** Whose draft waits for me. */
	who?: string;
	with: string[];
}

interface Work {
	key: string;
	field: Field;
	w: CourseWorkshop;
	courseId: string;
	tries: (Try & { done?: string; open: boolean })[];
	lessonKeys: string[];
	/** The lesson whose ship is the work. */
	last?: string;
	card?: Card;
	shipped?: string;
	left?: string;
}

const isMine = (x: PathInput, c: Card) => c.ownerId === x.me;

/** Every workshop of my courses, with what I did in each. */
function worksOf(x: PathInput): Work[] {
	const saidAt = new Map<string, string>();
	for (const l of x.pairLines) if (l.by === x.me) saidAt.set(`${l.courseId}/${l.lessonId}/${l.blockId}`, l.at);
	return x.courses.flatMap(({ course, tries, open }) =>
		workshopsOf(course).map((w): Work => {
			const lessons = w.lessons.map((n) => course.lessons.find((l) => l.n === n)).filter((l) => !!l);
			const key = `${course.id}/${w.id}`;
			const last = lessons.at(-1)?.id;
			const lastKey = last && `${course.id}/${last}`;
			const cards = lastKey ? x.cards.filter((c) => c.lessonId === lastKey) : [];
			const mine = cards.filter((c) => isMine(x, c)).sort((a, b) => a.movedAt.localeCompare(b.movedAt));
			const shipped = mine.find((c) => c.stage === 'shipped');
			return {
				key,
				field: fieldOf(course),
				w,
				courseId: course.id,
				lessonKeys: lessons.flatMap((l) => (l.id ? [`${course.id}/${l.id}`] : [])),
				last: lastKey,
				tries: lessons.flatMap((l) =>
					(l.id ? (tries[l.id] ?? []) : []).map((t) => ({
						...t,
						open: open.includes(l.id!),
						done: x.reading?.tries?.[t.key]?.at ?? (t.ask ? saidAt.get(`${t.lessonKey}/${t.ask}`) : undefined) ?? x.reading?.done[t.lessonKey]
					}))
				),
				card: shipped ?? mine.at(-1) ?? cards.find((c) => c.stage === 'next' && !c.ownerId),
				shipped: shipped?.movedAt,
				left: x.choice?.left?.[key]
			};
		})
	);
}

/** Finish the workshop I am in, then the courses' own order, changing field each time when one can. */
function defaultOrder(works: Work[], me: string): Work[] {
	const rest = works.filter((w) => !w.shipped && !w.left);
	const started = (w: Work) => w.card?.ownerId === me || w.tries.some((t) => t.done);
	const out = rest.filter((w) => started(w) && (w.card?.ownerId === me || w.tries.some((t) => !t.done))).slice(0, 1);
	const queue = rest.filter((w) => !out.includes(w));
	while (queue.length) {
		// The first of each course, in the cohort's order: a course keeps its own order.
		const heads = queue.filter((w, i) => queue.findIndex((v) => v.courseId === w.courseId) === i);
		const turn = out.map((w) => w.courseId);
		// The course that waited longest, in another field than the last.
		heads.sort((a, b) => turn.lastIndexOf(a.courseId) - turn.lastIndexOf(b.courseId));
		const next = heads.find((w) => w.field !== out.at(-1)?.field) ?? heads[0];
		out.push(next);
		queue.splice(queue.indexOf(next), 1);
	}
	return out;
}

/** The workshops ahead, as keys: my own order when I chose one, or the default. */
function aheadOf(works: Work[], x: PathInput): Work[] {
	if (x.choice) {
		const chosen = x.choice.order.map((k) => works.find((w) => w.key === k)).filter((w) => !!w && !w.shipped) as Work[];
		if (chosen.length) return chosen;
	}
	return defaultOrder(works, x.me);
}

/** The order ahead, for Bend to start from: what the path shows. */
export const orderOf = (x: PathInput): string[] => shownOf(aheadOf(worksOf(x), x)).map((w) => w.key);

/** A course I chose, or did something in. */
export const courseBegun = (x: PathInput, courseId: string): boolean =>
	!!x.choice?.order.some((k) => k.startsWith(`${courseId}/`)) || worksOf(x).some((w) => w.courseId === courseId && (!!w.shipped || w.card?.ownerId === x.me || w.tries.some((t) => t.done)));

/** Choosing a course: its workshops first, then what I had chosen or begun. The path is then of my courses alone. */
export function orderWith(x: PathInput, courseId: string): string[] {
	const left = worksOf(x).filter((w) => !w.shipped && w.tries.length > 0);
	const own = left.filter((w) => w.courseId === courseId);
	const before = x.choice ? x.choice.order : left.filter((w) => courseBegun(x, w.courseId)).map((w) => w.key);
	return own.length ? [...new Set([...own.map((w) => w.key), ...before])].slice(0, MAX) : before;
}

export interface Offer {
	key: string;
	field: Field;
	title: string;
	/** It has at least one try that is written. */
	written: boolean;
}

/** Every workshop I have not finished, in the courses' order: what Bend can bring in. */
export const offersOf = (x: PathInput): Offer[] => worksOf(x).filter((w) => !w.shipped).map((w) => ({ key: w.key, field: w.field, title: w.w.title, written: w.tries.length > 0 }));

/** What a first day can begin with: the first open try of each workshop, one for each field first. */
export function firstTries(x: PathInput): { workshop: string; key: string; field: Field; title: string; minutes: number; leads: string }[] {
	const all = worksOf(x).flatMap((w) => {
		const t = w.tries.find((t) => t.open && !t.done);
		return t && !w.shipped && !w.left ? [{ workshop: w.key, key: t.key, field: w.field, title: t.title, minutes: t.minutes, leads: w.w.title }] : [];
	});
	const fields = new Set<Field>();
	const news = all.filter((t) => !fields.has(t.field) && fields.add(t.field));
	return [...news, ...all.filter((t) => !news.includes(t))].slice(0, 6);
}

/** A field's button: take the field off the path, or bring its next workshop in, first. */
export function pressField(order: string[], offers: Offer[], field: Field): Bend | null {
	const mine = offers.filter((o) => o.field === field);
	if (mine.some((o) => order.includes(o.key))) return { kind: 'off', key: mine.filter((o) => order.includes(o.key)).map((o) => o.key) };
	const next = mine.find((o) => o.written) ?? mine[0];
	return next ? { kind: 'in', key: next.key } : null;
}

/** Three workshops at most, and a lab as the end of the line. */
function shownOf(ahead: Work[]): Work[] {
	const lab = ahead.find((w) => w.w.kind === 'lab');
	const rest = ahead.filter((w) => w.w.kind !== 'lab').slice(0, AHEAD);
	return !lab ? rest : ahead[0] === lab ? [lab, ...rest] : [...rest, lab];
}

const answersLeft: Act[] = ['live', 'soon', 'sentBack', 'explain', 'read', 'hear'];

/** The path, from what is behind (first) to what is furthest ahead (last). Exactly one stop is now. */
export function pathOf(x: PathInput, whole = false): Stop[] {
	const works = worksOf(x);
	const ahead = aheadOf(works, x);
	const here = (key?: string) => (key && x.here?.[key]) || [];
	const inLesson = (key?: string) => works.find((w) => key && w.lessonKeys.includes(key));

	// Behind me.
	const past: Stop[] = [];
	for (const w of works) {
		for (const t of w.tries) {
			if (t.done) past.push({ kind: 'try', key: t.key, of: w.key, field: w.field, title: t.title, minutes: t.minutes, state: 'past', open: true, at: t.done, lessonKey: t.lessonKey, block: t.at, with: [] });
		}
		const kind = w.w.kind ?? 'workshop';
		if (w.shipped) past.push({ kind, key: w.key, of: w.key, field: w.field, title: w.w.title, state: 'past', open: true, at: w.shipped, cardKey: w.card!.key, lessonKey: w.last, with: [] });
		else if (w.left && !ahead.includes(w)) past.push({ kind, key: w.key, of: w.key, field: w.field, title: w.w.title, state: 'past', open: true, at: w.left, left: true, lessonKey: w.last, with: [] });
	}
	// Things I made that are nobody's workshop, or a second one in the same: nothing is lost.
	for (const c of x.cards) {
		if (!isMine(x, c) || c.stage !== 'shipped' || works.some((w) => w.shipped && w.card === c)) continue;
		// A small work is a small stop.
		past.push({ kind: c.small ? 'step' : 'workshop', key: `card/${c.key}`, field: inLesson(c.lessonId)?.field ?? (c.pr ? 'code' : 'write'), title: c.title, state: 'past', open: true, at: c.movedAt, cardKey: c.key, with: [] });
	}
	// By time; at the same moment, in the course's order, and a workshop after its tries.
	past.sort((a, b) => Date.parse(a.at!) - Date.parse(b.at!));

	const now = nowOf(x, ahead, inLesson, here);

	// Ahead: the rest of each workshop's tries, then the workshop.
	const next: Stop[] = [];
	for (const w of shownOf(ahead)) {
		for (const t of w.tries) {
			if (!t.done && t.key !== now.key) next.push({ kind: 'try', key: t.key, of: w.key, field: w.field, title: t.title, lesson: t.lesson, minutes: t.minutes, state: 'next', open: t.open, lessonKey: t.lessonKey, block: t.at, with: [] });
		}
		const first = w.tries.filter((t) => t.lessonKey === w.lessonKeys[0]).length;
		const need = Math.min(w.w.opensAfter ?? first, w.tries.length);
		const missing = Math.max(0, need - w.tries.filter((t) => t.done).length);
		const evening = x.away ? undefined : x.sessions.filter((s) => s.state === 'planned' && s.startsAt > x.now && w.lessonKeys.includes(`${s.courseId}/${s.lessonId}`)).map((s) => s.startsAt).sort()[0];
		next.push({
			kind: w.w.kind ?? 'workshop', key: w.key, of: w.key, field: w.field, title: w.w.title, state: 'next',
			// A workshop with nothing written yet is not open, whatever was done.
			open: w.tries.length > 0 && missing === 0, missing,
			...(evening ? { evening } : {}),
			...(w.card ? { cardKey: w.card.key } : {}),
			...(w.last ? { lessonKey: w.last } : {}),
			with: []
		});
	}
	const all = [...past, now, ...next];
	// The first day (`whole` shows all of it, for Bend): one circle, and one line up to the workshop it leads to.
	if (!whole && !past.length && now.act === 'try') return [now, ...next.filter((s) => s.kind !== 'try' && s.of === now.of)];
	return all;
}

/** Whether the path is on its first day: nothing behind, one try to start with. */
export const isFirstDay = (stops: Stop[]) => stops[0]?.state === 'now' && stops[0].act === 'try';

/**
 * The small work that comes now in a workshop: its lesson's tries are done, nothing of the next
 * lesson has begun, there is a partner to read it, and I neither handed it on nor passed it by.
 */
function smallOf(x: PathInput, w: Work): { lessonKey: string; title: string } | null {
	const course = x.courses.find((c) => c.course.id === w.courseId)?.course;
	if (!course || !x.crew || !x.partners.length) return null;
	const ids = smallLessons(course);
	for (const [i, key] of w.lessonKeys.entries()) {
		const id = key.split('/')[1];
		const mine = w.tries.filter((t) => t.lessonKey === key);
		if (!ids.includes(id) || !mine.length || !mine.every((t) => t.done)) continue;
		if (w.tries.some((t) => t.done && w.lessonKeys.indexOf(t.lessonKey) > i)) continue;
		const at = x.choice?.small?.[key];
		const card = at && x.cards.find((c) => c.key === at);
		if (at && (!card || card.stage !== 'building')) continue;
		return { lessonKey: key, title: course.lessons.find((l) => l.id === id)!.ship };
	}
	return null;
}

/** The one thing now. The first that is true, in the order of atlas/PATH.md section 5. */
function nowOf(x: PathInput, ahead: Work[], inLesson: (key?: string) => Work | undefined, here: (key?: string) => string[]): Stop {
	const field = ahead[0]?.field ?? (x.courses[0] ? fieldOf(x.courses[0].course) : 'stat');
	const base = { kind: 'step' as const, field, title: '', state: 'now' as const, open: true, with: [] as string[] };
	const onCard = (act: Act, c: Card): Stop => {
		const w = inLesson(c.lessonId);
		return { ...base, key: `now/${act}`, act, field: w?.field ?? field, of: w?.key, title: c.title, cardKey: c.key, ...(act === 'read' || act === 'hear' ? { who: c.ownerId } : {}) };
	};
	const steps = stepsFor({ me: x.me, now: x.now, away: x.away, sessions: x.sessions, cards: x.cards, partners: x.partners, lessons: [] });
	const first = steps[0];
	if (first.kind === 'away') return { ...base, key: 'now/away', act: 'away', of: ahead[0]?.key };
	if (answersLeft.includes(first.kind as Act)) {
		if (first.kind === 'live' || first.kind === 'soon') {
			const key = `${first.session.courseId}/${first.session.lessonId}`;
			const w = inLesson(key);
			return { ...base, key: `now/${first.kind}`, act: first.kind, field: w?.field ?? field, of: w?.key, title: w?.w.title ?? '', lessonKey: key, startsAt: first.session.startsAt, ...(first.session.workshopId ? { evening: first.session.startsAt } : {}), with: here(key) };
		}
		if ('card' in first) return onCard(first.kind as Act, first.card);
	}
	if (x.publish) return { ...base, key: 'now/publish', act: 'publish' };
	for (const w of ahead) {
		const small = smallOf(x, w);
		if (small) return { ...base, key: `small/${small.lessonKey}`, act: 'small', field: w.field, of: w.key, title: small.title, lessonKey: small.lessonKey, with: here(small.lessonKey) };
		// Nothing read yet: begin with the section its author opened to anyone, and not with "Overview".
		const best = ahead.some((o) => o.courseId === w.courseId && o.tries.some((t) => t.done)) ? undefined : x.courses.find((c) => c.course.id === w.courseId)?.course.face?.open;
		const t = (best && w.tries.find((t) => t.open && t.key === `${w.courseId}/${best}`)) || w.tries.find((t) => !t.done && t.open);
		if (t) return { ...base, kind: 'try', key: t.key, act: 'try', field: w.field, of: w.key, title: t.title, minutes: t.minutes, lessonKey: t.lessonKey, block: t.at, with: here(t.key) };
		// All its tries are done: the thing I make in it, until others have it in their hands.
		const c = w.card;
		if (w.tries.length && w.tries.every((t) => t.done) && (!c || c.stage === 'next' || c.stage === 'building')) {
			return { ...base, key: 'now/make', act: 'make', field: w.field, of: w.key, title: w.w.title, lessonKey: w.last, block: 'ship', ...(c ? { cardKey: c.key } : {}), with: here(w.last) };
		}
	}
	const other = steps.find((s) => s.kind === 'build' || s.kind === 'take');
	if (other && 'card' in other) return onCard('make', other.card);
	return { ...base, key: 'now/rest', act: 'rest' };
}

// ── Bending ─────────────────────────────────────────────────────────

export type Bend = { kind: 'in' | 'earlier' | 'later'; key: string } | { kind: 'off'; key: string | string[] } | { kind: 'to'; key: string; at: number };

/**
 * Change what comes next, and nothing else. `moved` are the workshops that now come later than
 * they did, so the screen can say it. What comes in goes first: it is what pulls right now.
 */
export function bend(order: string[], change: Bend): { order: string[]; moved: string[] } {
	if (change.kind === 'off') {
		const next = order.filter((k) => ![change.key].flat().includes(k));
		return { order: next.length ? next : order, moved: [] }; // a path always leads somewhere
	}
	const at = order.indexOf(change.key);
	const without = order.filter((k) => k !== change.key);
	const put = (i: number) => {
		const to = Math.max(0, Math.min(without.length, i));
		return [...without.slice(0, to), change.key, ...without.slice(to)];
	};
	let next: string[];
	if (change.kind === 'in') next = put(0);
	else if (at < 0) return { order, moved: [] };
	else if (change.kind === 'to') next = put(change.at);
	else next = put(at + (change.kind === 'earlier' ? -1 : 1));
	return { order: next, moved: order.filter((k) => next.indexOf(k) > order.indexOf(k)) };
}

// ── The command ─────────────────────────────────────────────────────

export type PathCommand =
	| { type: 'setPath'; cohortId: string; order: string[] }
	/** One sentence, and the try is done. It is kept with my own reading, and never becomes the pair's shared line: my partner sees it only after writing theirs. */
	| { type: 'finishTry'; cohortId: string; courseId: string; lessonId: string; portionId: string; said: string }
	/** Commit to an answer. The first one counts, once per person. */
	| { type: 'guess'; cohortId: string; courseId: string; lessonId: string; blockId: string; choice: number };
export const PATH_TYPES = new Set<string>(['setPath', 'finishTry', 'guess']);
export const guessPath = (c: string, courseId: string, lessonId: string, blockId: string) => `cohorts/${c}/guesses/${courseId}_${lessonId}_${blockId}`;
export const SAID = 600;
type Finish = Extract<PathCommand, { type: 'finishTry' }>;
const MAX = 60;

export function pathNeeds(cmd: PathCommand, actor: Actor): string[] {
	if (cmd.type === 'guess') {
		return [`cohorts/${cmd.cohortId}`, `cohorts/${cmd.cohortId}/members/${actor.uid}`, ...lessonDocPaths(cmd.courseId, cmd.lessonId), guessPath(cmd.cohortId, cmd.courseId, cmd.lessonId, cmd.blockId)];
	}
	if (cmd.type === 'finishTry') {
		return [`cohorts/${cmd.cohortId}`, `cohorts/${cmd.cohortId}/members/${actor.uid}`, `cohorts/${cmd.cohortId}/reading/${actor.uid}`, ...lessonDocPaths(cmd.courseId, cmd.lessonId)];
	}
	const courses = [...new Set(cmd.order.map((k) => k.split('/')[0]))];
	return [`cohorts/${cmd.cohortId}`, `cohorts/${cmd.cohortId}/members/${actor.uid}`, pathPath(cmd.cohortId, actor.uid), ...courses.map((id) => `courses/${id}`)];
}

export function applyPath(state: Docs, actor: Actor, cmd: PathCommand, now: string): Result {
	const cohort = state[`cohorts/${cmd.cohortId}`] as { courseIds: string[] } | null;
	const me = state[`cohorts/${cmd.cohortId}/members/${actor.uid}`] as Member | null;
	if (!cohort) throw new Refused('refused.noCohort');
	if (!me?.active) throw new Refused('refused.notInCohort');
	if (cmd.type === 'guess') return guess(state, actor, cmd, now);
	if (cmd.type === 'finishTry') return finishTry(state, actor, cmd, now);
	const order = [...new Set(cmd.order)];
	for (const key of order) {
		const [courseId, id] = key.split('/');
		const course = state[`courses/${courseId}`] as Course | null;
		if (!cohort.courseIds.includes(courseId) || !course || !workshopsOf(course).some((w) => w.id === id)) throw new Refused('refused.notFound');
	}
	const path = pathPath(cmd.cohortId, actor.uid);
	const was = state[path] as PathChoice | null;
	return { docs: { [path]: { ...(was?.left ? { left: was.left } : {}), ...(was?.small ? { small: was.small } : {}), userId: actor.uid, order, changedAt: now } satisfies PathChoice }, events: [] };
}

/**
 * A try ends when I say it in one sentence. It keeps the day it was first finished, and the
 * sentence can be changed. A lesson whose tries are all done is done.
 */
function finishTry(state: Docs, actor: Actor, cmd: Finish, now: string): Result {
	const c = cmd.cohortId;
	const cohort = state[`cohorts/${c}`] as Cohort;
	const lesson = lessonIn(state, cmd.courseId, cmd.lessonId);
	if (!lesson || !cohort.courseIds.includes(cmd.courseId)) throw new Refused('refused.noLesson');
	if (!isLessonOpen(cohort, cmd.courseId, lesson, now)) throw new Refused('refused.lessonClosed');
	const tries = triesOf(lesson);
	const mine = tries.find((t) => t.at === cmd.portionId);
	if (!mine) throw new Refused('refused.noBlock');
	const said = cmd.said.trim();
	if (!said) throw new Refused('refused.emptyText');
	if (said.length > SAID) throw new Refused('refused.tooLong', { max: SAID });
	const path = `cohorts/${c}/reading/${actor.uid}`;
	const was = (state[path] as Reading | null) ?? { userId: actor.uid, place: {}, done: {} };
	const done = { ...was.tries, [mine.key]: { at: was.tries?.[mine.key]?.at ?? was.done[mine.lessonKey] ?? now, said } };
	const whole = tries.every((t) => done[t.key]);
	const docs: Record<string, object | null> = {
		[path]: {
			...was,
			place: { ...was.place, [mine.lessonKey]: cmd.portionId },
			done: whole && !was.done[mine.lessonKey] ? { ...was.done, [mine.lessonKey]: now } : was.done,
			tries: done
		} satisfies Reading
	};
	return { docs, events: [] };
}

function guess(state: Docs, actor: Actor, cmd: Extract<PathCommand, { type: 'guess' }>, now: string): Result {
	const cohort = state[`cohorts/${cmd.cohortId}`] as Cohort;
	const lesson = lessonIn(state, cmd.courseId, cmd.lessonId);
	if (!lesson || !cohort.courseIds.includes(cmd.courseId)) throw new Refused('refused.noLesson');
	if (!isLessonOpen(cohort, cmd.courseId, lesson, now)) throw new Refused('refused.lessonClosed');
	const play = lesson.blocks.find((b) => b.id === cmd.blockId)?.play;
	if (play?.tool !== 'guess') throw new Refused('refused.noBlock');
	if (cmd.choice > play.choices.length) throw new Refused('refused.badInput');
	const path = guessPath(cmd.cohortId, cmd.courseId, cmd.lessonId, cmd.blockId);
	const was = state[path] as Guesses | null;
	if (was?.answers[actor.uid]) return { docs: {}, events: [] };
	return { docs: { [path]: { answers: { ...was?.answers, [actor.uid]: cmd.choice } } satisfies Guesses }, events: [] };
}

export function parsePath(c: Record<string, unknown>, bad: () => never): PathCommand | null {
	if (c.type === 'finishTry' || c.type === 'guess') {
		const slug = (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v) ? v : bad());
		const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(v) ? v : bad());
		if (c.type === 'guess') return { type: 'guess', cohortId: id(c.cohortId), courseId: slug(c.courseId), lessonId: slug(c.lessonId), blockId: slug(c.blockId), choice: Number.isInteger(c.choice) && (c.choice as number) >= 1 && (c.choice as number) <= 5 ? (c.choice as number) : bad() };
		return { type: 'finishTry', cohortId: id(c.cohortId), courseId: slug(c.courseId), lessonId: slug(c.lessonId), portionId: slug(c.portionId), said: typeof c.said === 'string' && c.said.length <= SAID * 2 ? c.said : bad() };
	}
	if (c.type !== 'setPath') return null;
	const cohortId = typeof c.cohortId === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(c.cohortId) ? c.cohortId : bad();
	const order = Array.isArray(c.order) && c.order.length > 0 && c.order.length <= MAX && c.order.every((k) => typeof k === 'string' && /^[a-z0-9-]{1,64}\/[a-z0-9-]{1,64}$/.test(k)) ? (c.order as string[]) : bad();
	return { type: 'setPath', cohortId, order };
}

/** An evening's session, without what the path does not need. */
export const sessionLike = ({ id, state, startsAt, minutes, courseId, lessonId, workshopId }: LiveSession): SessionLike => ({ id, state, startsAt, minutes, courseId, lessonId, ...(workshopId ? { workshopId } : {}) });
