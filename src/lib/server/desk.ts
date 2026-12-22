// The guide's desk at a glance (phase 23, design/path/desk.png): every path in the cohort, who
// waits, and the stop most people are at. Read once for all of them.
import type { Firestore } from 'firebase-admin/firestore';
import { feedbackByLesson, type LessonFeedback } from '#lib/domain/finish.ts';
import { handUp, tryOfTable } from '#lib/domain/hall.ts';
import { localDate } from '#lib/domain/page.ts';
import { pathOf } from '#lib/domain/path.ts';
import { courseWeek } from '#lib/domain/today.ts';
import type { Card, Cohort, Field, Hand, LiveSession, Workshop } from '#lib/domain/types.ts';
import { readPaths } from './path.ts';

export interface DeskPath {
	uid: string;
	name: string;
	/** What is behind them, oldest first: a try, or a finished workshop. The latest dozen. */
	past: { field: Field; work: boolean }[];
	/** The colour of what they do now. */
	now: Field;
	end: 'hand' | 'explains' | 'quiet' | 'away' | '';
}
export type DeskWait =
	| { kind: 'hand'; uid: string; name: string; at: string; text: string; room: string }
	| { kind: 'hear' | 'questions' | 'live'; key: string; crewId: string; name: string; at: string; title: string }
	| { kind: 'quiet'; uid: string; name: string; at: string; title: string };

export async function overview(db: Firestore, cohort: Cohort, quietSoon: Promise<string[]>, now: string) {
	const c = `cohorts/${cohort.id}`;
	const [quiet, read, members, handDocs, explaining, said, live, workshops] = await Promise.all([
		quietSoon,
		readPaths(db, cohort, now),
		db.collection(`${c}/members`).where('active', '==', true).get(),
		db.collection(`${c}/hands`).get(),
		db.collection(`${c}/cards`).where('stage', '==', 'explain').get(),
		db.collection(`${c}/lessonFeedback`).get(),
		db.collection(`${c}/live`).where('state', 'in', ['planned', 'live']).get(),
		db.collection(`${c}/workshops`).get()
	]);
	const people = members.docs.filter((d) => d.get('role') === 'member').map((d) => ({ uid: d.id, name: String(d.get('name') ?? '') })).sort((a, b) => a.name.localeCompare(b.name, 'he'));
	const hands = handDocs.docs.map((d) => d.data() as Hand).filter((h) => handUp(h, Date.parse(now)));
	const cards = explaining.docs.map((d) => d.data() as Card).filter((x) => x.ownerId && !x.small); // a small work is between two partners
	const stateOf = (x: Card): 'hear' | 'questions' | 'live' | null => {
		const ex = x.explanation;
		if (!ex?.questions.length) return 'questions';
		if (ex.mode === 'live') return 'live';
		return Object.keys(ex.answers ?? {}).length >= ex.questions.length ? 'hear' : null;
	};
	const ready = cards.flatMap((x) => (stateOf(x) ? [{ x, kind: stateOf(x)! }] : []));

	const at = new Map<string, { title: string; lessonKey: string; who: number }>();
	const nowTitle = new Map<string, string>();
	const paths = people.map(({ uid, name }): DeskPath => {
		const r = read(uid);
		const stops = pathOf(r.input);
		const step = stops.find((s) => s.state === 'now');
		if (step) nowTitle.set(uid, step.title);
		if (step?.kind === 'try' && step.lessonKey && !r.input.away) {
			const row = at.get(step.key) ?? { title: step.title, lessonKey: step.lessonKey, who: 0 };
			at.set(step.key, { ...row, who: row.who + 1 });
		}
		const end = hands.some((h) => h.userId === uid) ? 'hand' : r.input.away ? 'away' : ready.some((w) => w.x.ownerId === uid) ? 'explains' : quiet.includes(uid) ? 'quiet' : '';
		return { uid, name, past: stops.filter((s) => s.state === 'past').slice(-12).map((s) => ({ field: s.field, work: s.kind !== 'try' })), now: step?.field ?? 'stat', end };
	});

	const name = (uid?: string) => people.find((p) => p.uid === uid)?.name ?? '';
	const waits: DeskWait[] = [
		...hands.map((h): DeskWait => ({ kind: 'hand', uid: h.userId, name: h.name, at: h.at, text: h.text ?? '', room: h.room })),
		...ready.map(({ x, kind }): DeskWait => ({ kind, key: x.key, crewId: x.crewId, name: name(x.ownerId), title: x.title, at: kind === 'hear' ? Object.values(x.explanation!.answers!).map((a) => a.at).sort().at(-1)! : x.movedAt }))
	].sort((a, b) => a.at.localeCompare(b.at));
	// Whoever went quiet did not come in at a moment: after those who did.
	waits.push(...quiet.filter((u) => name(u)).map((u): DeskWait => ({ kind: 'quiet', uid: u, name: name(u), at: '', title: nowTitle.get(u) ?? '' })));

	// The try where most people stand now, two at least, with what members wrote about its lesson.
	const stuck = [...at.entries()].filter(([, v]) => v.who >= 2).sort((a, b) => b[1].who - a[1].who)[0];
	const lines = feedbackByLesson(said.docs.map((d) => d.data() as LessonFeedback));
	const [courseId, lessonId] = stuck?.[1].lessonKey.split('/') ?? [];
	const course = courseId ? (await db.doc(`courses/${courseId}`).get()).data() : undefined;
	const n = (course?.lessons as { id?: string; n: number }[] | undefined)?.find((l) => l.id === lessonId)?.n;

	const today = localDate(now, cohort.timeZone);
	return {
		paths,
		waits: waits.map((w) => (w.kind === 'hand' ? { ...w, stop: tryOfTable(w.room) } : w)),
		week: courseWeek(cohort, now),
		fix: stuck ? { title: stuck[1].title, who: stuck[1].who, lines: (lines.get(lessonId)?.lines ?? []).slice(-3), edit: n ? `/desk/courses/${courseId}?n=${n}#work` : '', see: `/path/${stuck[0]}?cohort=${cohort.id}` } : null,
		tonight: live.docs.map((d) => d.data() as LiveSession).filter((s) => s.state === 'live' || localDate(s.startsAt, cohort.timeZone) === today).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((s) => {
			const w = workshops.docs.map((d) => d.data() as Workshop).find((x) => x.id === s.workshopId);
			return { id: s.id, startsAt: s.startsAt, title: cohort.crews.find((x) => x.id === w?.crewId)?.name ?? '', people: w?.memberIds.length ?? 0, free: w ? w.seats - w.memberIds.length : 0, dealt: !!w && Object.keys(w.parts ?? {}).length > 0, href: w ? `/workshop/${w.key}/live?c=${cohort.id}` : `/learn/${s.courseId}/${s.lessonId}?cohort=${cohort.id}` };
		})
	};
}
export type Overview = Awaited<ReturnType<typeof overview>>;
