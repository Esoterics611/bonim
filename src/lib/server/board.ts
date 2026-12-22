// The board, from the server: one crew's cards, its sprint and its recent events, for one
// cohort of this person. Members see their own crew; guides choose any crew.

import { isGuide, lessonKey } from '#lib/domain/page.ts';
import { fieldOf } from '#lib/domain/path.ts';
import { LEVEL_ORDER } from '#lib/domain/points.ts';
import { wallTime } from '#lib/domain/live.ts';
import type { Card, Cohort, Course, Crew, Event, Field, Member, MemberPrivate, Pair, PausePeriod, PointLine, Sprint } from '#lib/domain/types.ts';
import { effectiveDue } from '#lib/domain/today.ts';
import { db } from './firebase.ts';
import { seatsOf } from './lessons.ts';
import { renderMarkdown } from './render.ts';

const OK = /^[A-Za-z0-9-]{1,128}$/;

export async function boardView(locals: App.Locals, cohortId: string | null, crewId: string | null) {
	if (!locals.actor) return null;
	const seats = await seatsOf(db, locals.actor, locals.user);
	if (cohortId && OK.test(cohortId) && !seats.some((s) => s.cohort.id === cohortId)) {
		const [c, m] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`));
		const member = (m.data() as Member | undefined) ?? null;
		if (c.exists && member?.active) seats.push({ cohort: c.data() as Cohort, me: member, guide: isGuide(member, locals.actor) });
	}
	const seat = seats.find((s) => s.cohort.id === cohortId) ?? seats[0] ?? null;
	if (!seat) return null;
	const { cohort, me, guide } = seat;
	const uid = locals.actor.uid;
	const cohorts = seats.map((s) => ({ id: s.cohort.id, name: s.cohort.name }));
	// A member sees their own crew. A guide picks one, or sees the first.
	const crew = guide ? (cohort.crews.find((c) => c.id === crewId) ?? cohort.crews[0] ?? null) : (cohort.crews.find((c) => c.id === crewId && !!c.workshopId && !!me?.seats?.includes(c.id)) ?? cohort.crews.find((c) => c.id === me?.crewId) ?? null);
	// Guides, and members at Reviewer level, run explanations and score others' cards.
	const examiner = guide || (!!me?.active && LEVEL_ORDER.indexOf(me.level) >= LEVEL_ORDER.indexOf('reviewer'));
	const base = { examiner, cohorts, cohort: { id: cohort.id, name: cohort.name, prefix: cohort.cardPrefix, timeZone: cohort.timeZone }, guide, uid, crews: guide ? cohort.crews.map((c) => ({ id: c.id, name: c.name })) : [] };
	const empty = { crew: null, mine: false, sprint: null as Crew['sprint'] | null, sprintLines: {} as Sprint['lines'], shipped: 0, today: '', cards: [] as Card[], people: [] as { uid: string; name: string; role: Member['role']; crewId: string; away: boolean }[], partner: null as string | null, lessons: [] as { id: string; courseId: string; lessonId: string; title: string; ship: string; field: Field }[], events: [] as Event[], myPoints: [] as PointLine[] };
	if (!crew) return { ...base, ...empty };

	const c = cohort.id;
	const today = wallTime(Date.now(), cohort.timeZone).slice(0, 10);
	const [cards, members, events, pairs, sprint, courses, points] = await Promise.all([
		db.collection(`cohorts/${c}/cards`).where('crewId', '==', crew.id).get(),
		db.collection(`cohorts/${c}/members`).where('active', '==', true).get(),
		db.collection(`cohorts/${c}/events`).orderBy('at', 'desc').limit(80).get(),
		db.collection(`cohorts/${c}/pairs`).where('memberIds', 'array-contains', uid).get(),
		crew.sprint ? db.doc(`cohorts/${c}/sprints/${crew.id}_${crew.sprint.n}`).get() : Promise.resolve(null),
		cohort.courseIds.length ? db.getAll(...cohort.courseIds.map((id) => db.doc(`courses/${id}`))) : Promise.resolve([]),
		db.collection(`cohorts/${c}/points`).where('userId', '==', uid).get()
	]);
	const people = members.docs.map((d) => d.data() as Member).map((m) => ({ uid: m.userId, name: m.name, role: m.role, crewId: m.crewId ?? '', away: m.away }));
	const partner = pairs.docs
		.map((d) => d.data() as Pair)
		.filter((p) => p.from <= today && p.to >= today)
		.flatMap((p) => p.memberIds)
		.find((id) => id !== uid) ?? null;
	const keys = new Set(cards.docs.map((d) => d.id));
	const lessons = courses.flatMap((d) => {
		const course = d.data() as Course | undefined;
		return (course?.lessons ?? []).filter((l) => l.id).map((l) => ({ id: lessonKey(course!.id, l.id!), courseId: course!.id, lessonId: l.id!, title: `${l.week}.${l.n} ${l.title}`, ship: l.ship, field: fieldOf(course!) }));
	});
	const sprintDoc = (sprint?.data() as Sprint | undefined) ?? null;
	const sprintStart = crew.sprint?.startedAt ?? '';
	// Deadlines after each owner's pauses (phase 9). Pauses are private: only the moved date leaves the server.
	const owners = [...new Set(cards.docs.map((d) => (d.data() as Card).ownerId).filter((u): u is string => !!u))];
	const privs = owners.length ? await db.getAll(...owners.map((u) => db.doc(`cohorts/${c}/private/${u}`))) : [];
	const pausesOf = new Map(privs.map((d, i) => [owners[i], ((d.data() as MemberPrivate | undefined)?.pauses ?? []) as PausePeriod[]]));
	const now = new Date().toISOString();
	const list = cards.docs
		.map((d) => d.data() as Card)
		// A small work's words are between its two partners (and the guide); the crew sees that it is there.
		.map((card) => (card.small && !guide && card.ownerId !== uid && card.reviewerId !== uid ? { ...card, piece: undefined, explanation: undefined, review: undefined, notYet: undefined } : card))
		.map((card) => (card.dueAt && card.ownerId && pausesOf.get(card.ownerId)?.length ? { ...card, dueAt: effectiveDue(card.dueAt, pausesOf.get(card.ownerId)!, now, cohort.timeZone) } : card))
		// Written work reaches the reader drawn by the same safe renderer as lessons; a draft only its writer sees.
		.map((card) => (card.piece && (card.piece.handedIn || card.ownerId === uid) ? { ...card, pieceHtml: renderMarkdown(card.piece.md) } : card.piece ? { ...card, piece: undefined } : card))
		.sort((a, b) => b.movedAt.localeCompare(a.movedAt));
	return {
		...base,
		crew: { id: crew.id, name: crew.name, repo: crew.repo ?? '', memberIds: crew.memberIds } as { id: string; name: string; repo: string; memberIds: string[] } | null,
		mine: !!me && crew.memberIds.includes(uid),
		sprint: (crew.sprint ?? null) as Crew['sprint'] | null,
		sprintLines: sprintDoc?.lines ?? {},
		// Shipped while this sprint is on, out of its target.
		shipped: crew.sprint ? list.filter((x) => x.stage === 'shipped' && x.movedAt >= sprintStart).length : 0,
		today,
		cards: list,
		people,
		partner,
		lessons,
		// My latest point lines: the board says what new ones were for.
		myPoints: points.docs
			.map((d) => d.data() as PointLine)
			.sort((a, b) => b.at.localeCompare(a.at))
			.slice(0, 5),
		events: events.docs
			.map((d) => d.data() as Event)
			.filter((e) => e.refs.crewId === crew.id || (e.refs.cardKey && keys.has(e.refs.cardKey)))
			.slice(0, 8)
	};
}
export type BoardView = NonNullable<Awaited<ReturnType<typeof boardView>>>;
