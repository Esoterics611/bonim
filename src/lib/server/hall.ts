// The hall, from the server: who may enter a table or a pair room, and the watch on
// rooms of a cohort under 18, which close two minutes after they stop being safe.

import { countHour, hallRoom, hallRoomName, handPath, handUp, roomSafe, usuallyFrom, type InRoom } from '#lib/domain/hall.ts';
import { isGuide, isLessonOpen } from '#lib/domain/page.ts';
import { fieldOf, triesOf, workshopsOf } from '#lib/domain/path.ts';
import { wallTime } from '#lib/domain/live.ts';
import type { Actor } from '#lib/domain/commands.ts';
import { Refused, type Cohort, type Course, type Field, type Hand, type Lesson, type LiveSession, type Member, type Pair, type Table, type UsualHours } from '#lib/domain/types.ts';
import { db } from './firebase.ts';
import { closeRoom, inRoom, tellRoom } from './livekit.ts';
import { seatsOf } from './lessons.ts';

/** The roles of the people in a room. Someone who is no member is the owner. */
async function roles(cohortId: string, ids: string[]): Promise<InRoom[]> {
	if (!ids.length) return [];
	const docs = await db.getAll(...ids.map((id) => db.doc(`cohorts/${cohortId}/members/${id}`)));
	return docs.map((d, i) => ({ uid: ids[i], role: (d.data() as Member | undefined)?.role ?? 'owner' }));
}

/** Whether `actor` may enter `room` of the cohort now: the LiveKit room, whether with a voice, and their name. */
export async function roomEntry(actor: Actor, cohortId: string, room: string, now: string) {
	if (!/^[A-Za-z0-9-]{1,128}$/.test(cohortId)) throw new Refused('refused.badInput');
	const [c, m] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${actor.uid}`));
	const cohort = c.data() as Cohort | undefined;
	if (!cohort) throw new Refused('refused.noCohort');
	const me = (m.data() as Member | undefined) ?? null;
	const get = async <T>(path: string) => ((await db.doc(path).get()).data() as T | undefined) ?? null;
	const ok = /^[A-Za-z0-9-]{1,128}$/;
	const pair = room.startsWith('pair-') && ok.test(room.slice(5)) ? await get<Pair>(`cohorts/${cohortId}/pairs/${room.slice(5)}`) : null;
	const office = room.startsWith('office-') && ok.test(room) ? await get<Table>(`cohorts/${cohortId}/tables/${room}`) : null;
	const evening = room.startsWith('ev-') && ok.test(room.slice(3).split('.')[0]) ? await get<LiveSession>(`cohorts/${cohortId}/live/${room.slice(3).split('.')[0]}`) : null;
	const name = hallRoomName(cohortId, room);
	const inside = await roles(cohortId, await inRoom(name));
	const { mic } = hallRoom(room, { cohort, me, pair, office, evening, inside }, actor, now);
	return { name, mic, myName: me?.name ?? '' };
}

export const CLOSE_AFTER_MS = 2 * 60_000;
const closing = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Someone came or went. In a cohort under 18, a room that is no longer safe (one adult with one
 * member, or past the hall's hours) tells everyone at once and closes two minutes later, unless
 * someone came in to make it safe again. The server decides this, not the screen.
 */
export async function watchRoom(name: string): Promise<void> {
	const m = /^hall_([A-Za-z0-9-]{1,128})_(.+)$/.exec(name);
	if (!m) return;
	const cohort = (await db.doc(`cohorts/${m[1]}`).get()).data() as Cohort | undefined;
	if (cohort?.ages !== 'under18') return;
	const check = async () => roomSafe(cohort, await roles(cohort.id, await inRoom(name)), new Date().toISOString());
	const safe = await check();
	const timer = closing.get(name);
	if (safe.ok) {
		if (timer) {
			clearTimeout(timer);
			closing.delete(name);
			await tellRoom(name, { notice: 'safe' });
		}
		return;
	}
	if (timer) return;
	await tellRoom(name, { notice: safe.why, closesIn: CLOSE_AFTER_MS / 1000 });
	closing.set(
		name,
		setTimeout(async () => {
			closing.delete(name);
			if (!(await check()).ok) await closeRoom(name);
		}, CLOSE_AFTER_MS)
	);
}

/** Counts this hour of the week once, for the cohort, and says from when people are usually in. */
async function usualHours(cohort: Cohort, now: Date): Promise<number | null> {
	const ref = db.doc(`cohorts/${cohort.id}/hours/usual`);
	const local = wallTime(now.getTime(), cohort.timeZone);
	const was = ((await ref.get()).data() as UsualHours | undefined) ?? null;
	if (countHour(was, local)) {
		await db.runTransaction(async (tx) => {
			const next = countHour(((await tx.get(ref)).data() as UsualHours | undefined) ?? null, local);
			if (next) tx.set(ref, next);
		}).catch(() => {}); // a count lost is nothing lost
	}
	return usuallyFrom(was, local.slice(0, 10));
}

/** What the hall page draws: the partner, the tables, the channels, for one cohort of this person. */
export async function hallView(locals: App.Locals, cohortId: string | null) {
	const seats = await seatsOf(db, locals.actor, locals.user);
	// A cohort asked for by name: membership is what counts, not the list on the user document.
	if (cohortId && locals.actor && /^[A-Za-z0-9-]{1,128}$/.test(cohortId) && !seats.some((s) => s.cohort.id === cohortId)) {
		const [c, m] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`));
		const member = (m.data() as Member | undefined) ?? null;
		if (c.exists && member?.active) seats.push({ cohort: c.data() as Cohort, me: member, guide: isGuide(member, locals.actor) });
	}
	const seat = seats.find((s) => s.cohort.id === cohortId) ?? seats[0] ?? null;
	const cohorts = seats.map((s) => ({ id: s.cohort.id, name: s.cohort.name }));
	if (!seat || !locals.actor) return null;
	const { cohort, me, guide } = seat;
	const uid = locals.actor.uid;
	const now = new Date();
	const today = wallTime(now.getTime(), cohort.timeZone).slice(0, 10);
	const c = cohort.id;
	const [members, pairs, tables, courses] = await Promise.all([
		db.collection(`cohorts/${c}/members`).where('active', '==', true).get(),
		db.collection(`cohorts/${c}/pairs`).get(),
		db.collection(`cohorts/${c}/tables`).get(),
		cohort.courseIds.length ? db.getAll(...cohort.courseIds.map((id) => db.doc(`courses/${id}`))) : Promise.resolve([])
	]);
	const people = members.docs.map((d) => d.data() as Member).map(({ userId, name, role, crewId, away }) => ({ uid: userId, name, role, crewId: crewId ?? '', away }));
	// The round on now; before the cohort starts, the first one coming.
	const rounds = pairs.docs.map((d) => d.data() as Pair).filter((p) => p.to >= today);
	const round = Math.min(...rounds.map((p) => p.n));
	const current = rounds.filter((p) => p.n === round);
	const mine = current.find((p) => p.memberIds.includes(uid)) ?? null;
	const channels = guide
		? ['cohort', ...cohort.crews.map((x) => `crew-${x.id}`), ...current.map((p) => `pair-${p.id}`), ...people.filter((p) => p.role === 'member').map((p) => `guides-${p.uid}`)]
		: // Mine first, as in design/before/Hall.png: my pair, my crew, then the cohort and the guides.
		  [...(mine ? [`pair-${mine.id}`] : []), ...(me?.crewId ? [`crew-${me.crewId}`] : []), ...(me?.seats ?? []).map((x) => `crew-${x}`), 'cohort', `guides-${uid}`];
	// The stops, by name: which try a page or a table is, and its colour.
	const taught = courses.map((d) => d.data() as Course | undefined).filter((x) => !!x);
	const tries: Record<string, { title: string; field: Field; blocks: string[] }> = {};
	await Promise.all(taught.map(async (course) => {
		const all = (await db.collection(`courses/${course.id}/lessons`).get()).docs.map((d) => d.data() as Lesson);
		for (const l of all.filter((l) => (l.locale === 'he' || !all.some((o) => o.id === l.id && o.locale === 'he')) && (guide || isLessonOpen(cohort, course.id, l, now.toISOString())))) for (const t of triesOf(l)) tries[t.key] = { title: t.title, field: fieldOf(course), blocks: t.blocks };
	}));
	const [sessions, usual, hand, hands] = await Promise.all([
		db.collection(`cohorts/${c}/live`).where('state', 'in', ['planned', 'live']).get(),
		usualHours(cohort, now),
		db.doc(handPath(c, uid)).get(),
		guide ? db.collection(`cohorts/${c}/hands`).get() : null
	]);
	const evenings = sessions.docs.map((d) => d.data() as LiveSession).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((s) => {
		const course = taught.find((x) => x.id === s.courseId);
		const crew = s.workshopId ? cohort.crews.find((x) => x.workshopId === s.workshopId) : undefined;
		const mine = guide || !s.workshopId || !!me?.seats?.includes(crew?.id ?? '');
		const key = course && s.workshopId ? workshopsOf(course).find((w) => w.title === crew?.name)?.id : undefined;
		return { id: s.id, title: crew?.name ?? course?.lessons.find((l) => l.id === s.lessonId)?.title ?? '', field: course ? fieldOf(course) : ('stat' as Field), startsAt: s.startsAt, live: s.state === 'live', mine, open: !!s.open, people: crew?.memberIds ?? [], href: s.workshopId ? (key ? `/workshop/${course!.id}/${key}/live?c=${c}` : '') : `/learn/${s.courseId}/${s.lessonId}?cohort=${c}` };
	});
	const lessons: Record<string, string> = {};
	for (const d of courses) {
		const course = d.data() as Course | undefined;
		for (const l of course?.lessons ?? []) if (l.id) lessons[`${course!.id}/${l.id}`] = l.title;
	}
	return {
		cohorts,
		cohort: { id: c, name: cohort.name, crews: cohort.crews.map(({ id, name }) => ({ id, name })), ages: cohort.ages, hallHours: cohort.ages === 'under18' ? (cohort.hallHours ?? { from: '16:00', to: '21:30' }) : null },
		me: { uid, name: me?.name ?? locals.user?.name ?? '', role: me?.role ?? 'owner', crewId: me?.crewId ?? '', seats: me?.seats ?? [] },
		guide,
		people,
		pair: mine,
		pairs: guide ? current : [],
		offices: tables.docs.map((d) => d.data() as Table).filter((t) => Date.parse(t.until) > now.getTime()),
		channels,
		blocked: locals.user?.blocked ?? [],
		tries,
		// On now: mine, and those the guide opened. The next one: only mine.
		evenings: evenings.filter((e) => e.live && (e.mine || e.open) && e.href),
		nextEvening: evenings.find((e) => !e.live && e.mine && e.href) ?? null,
		usual,
		hand: hand.exists && handUp(hand.data() as Hand, now.getTime()) ? (hand.data() as Hand) : null,
		hands: (hands?.docs ?? []).map((d) => d.data() as Hand).filter((x) => handUp(x, now.getTime())).sort((a, b) => a.at.localeCompare(b.at)),
		lessons
	};
}
export type HallView = NonNullable<Awaited<ReturnType<typeof hallView>>>;
