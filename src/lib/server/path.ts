// What a member's path is worked out from, read from the database: for Home, for Bend, and for a
// guide looking at someone's path. The rule itself is src/lib/domain/path.ts.

import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import { isLessonOpen, lessonKey, localDate } from '#lib/domain/page.ts';
import { pairOn } from '#lib/domain/pairs.ts';
import { pathOf, pathPath, sessionLike, triesOf, type PathInput, type Stop } from '#lib/domain/path.ts';
import { courseWeek, isAway } from '#lib/domain/today.ts';
import { workPath } from '#lib/domain/work.ts';
import type { Card, Cohort, Course, Lesson, LiveSession, Member, MemberPrivate, Pair, PairLine, PathChoice, Reading } from '#lib/domain/types.ts';

/** As in the hall: a minute without a beat is gone. */
const GONE = 60_000;

export interface PathRead {
	input: PathInput;
	names: Record<string, string>;
	pair: Pair | null;
}

/** Everything one member's path needs. The caller has checked who may see it. */
export async function readPath(db: Firestore, cohort: Cohort, uid: string, now: string): Promise<PathRead> {
	const c = `cohorts/${cohort.id}`;
	const all = async <T>(q: FirebaseFirestore.Query) => (await q.get()).docs.map((d) => d.data() as T);
	const one = async <T>(path: string) => (await db.doc(path).get()).data() as T | undefined;
	const [members, priv, reading, choice, sessions, pairs, pairLines, beats, courses] = await Promise.all([
		all<Member>(db.collection(`${c}/members`)),
		one<MemberPrivate>(`${c}/private/${uid}`),
		one<Reading>(`${c}/reading/${uid}`),
		one<PathChoice>(pathPath(cohort.id, uid)),
		all<LiveSession>(db.collection(`${c}/live`).where('state', 'in', ['planned', 'live'])),
		all<Pair>(db.collection(`${c}/pairs`).where('memberIds', 'array-contains', uid)),
		all<PairLine>(db.collection(`${c}/pairLines`).where('memberIds', 'array-contains', uid)),
		db.collection(`${c}/presence`).get(),
		Promise.all(
			cohort.courseIds.map(async (id) => {
				const course = await one<Course>(`courses/${id}`);
				if (!course) return null;
				// The Hebrew page, or the only one there is.
				const lessons = await all<Lesson>(db.collection(`courses/${id}/lessons`));
				const pages = lessons.filter((l) => l.locale === 'he' || !lessons.some((o) => o.id === l.id && o.locale === 'he'));
				return {
					course,
					tries: Object.fromEntries(pages.map((l) => [l.id, triesOf({ ...l, title: course.lessons.find((x) => x.id === l.id)?.title ?? l.title })])),
					open: pages.filter((l) => isLessonOpen(cohort, id, l, now)).map((l) => l.id)
				};
			})
		)
	]);
	const crewId = members.find((m) => m.userId === uid)?.crewId;
	const cards = crewId ? await all<Card>(db.collection(`${c}/cards`).where('crewId', '==', crewId)) : [];
	const taking = courses.filter((x) => !!x);

	// Who is where now: on a lesson's page, and at which of its tries.
	const here: Record<string, string[]> = {};
	for (const d of beats.docs) {
		const at = (d.get('at') as Timestamp | undefined)?.toMillis?.() ?? 0;
		if (d.id === uid || Date.parse(now) - at > GONE) continue;
		const m = /^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)(?:#b-([a-z0-9-]+))?$/.exec(String(d.get('where') ?? ''));
		if (!m) continue;
		const key = lessonKey(m[1], m[2]);
		const tries = taking.find((x) => x.course.id === m[1])?.tries[m[2]] ?? [];
		const at1 = tries.find((t) => m[3] && t.blocks.includes(m[3])) ?? (m[3] ? undefined : tries[0]);
		for (const k of [key, ...(at1 ? [at1.key] : [])]) (here[k] ??= []).push(d.id);
	}

	const pair = pairOn(pairs, uid, localDate(now, cohort.timeZone)) ?? null;
	const weeks = Math.max(0, ...taking.map((x) => x.course.weeks));
	const last = cohort.status === 'finished' || (weeks > 0 && courseWeek(cohort, now) >= weeks);
	const publish = last && cards.some((x) => x.ownerId === uid && x.stage === 'shipped') && !(await one<{ on?: boolean }>(workPath(cohort.id, uid)))?.on;
	return {
		names: Object.fromEntries(members.map((m) => [m.userId, m.name])),
		pair,
		input: {
			me: uid,
			now,
			away: isAway(priv?.pauses),
			courses: taking,
			reading,
			pairLines,
			cards,
			sessions: sessions.filter((s) => s.state === 'live' || Date.parse(s.startsAt) + s.minutes * 60_000 > Date.parse(now)).map(sessionLike),
			partners: pair?.memberIds.filter((m) => m !== uid) ?? [],
			choice,
			publish,
			here
		}
	};
}

/** The stops, each with today's screen it opens. */
export function stopsFor(read: PathRead, cohort: Cohort, many: boolean): (Stop & { href: string })[] {
	const q = many ? `?cohort=${cohort.id}` : '';
	const crewOf = new Map(read.input.cards.map((c) => [c.key, c.crewId]));
	const href = (s: Stop) => {
		if (s.act === 'publish') return `/me/work?c=${cohort.id}`;
		if (s.act === 'live' || s.act === 'soon') return `/learn/${s.lessonKey}${q}`;
		if (s.cardKey) return `/build?c=${cohort.id}&crew=${crewOf.get(s.cardKey)}&card=${s.cardKey}`;
		if (s.lessonKey) return `/learn/${s.lessonKey}${q}#b-${s.block ?? 'ship'}`;
		return '/learn';
	};
	return pathOf(read.input).map((s) => ({ ...s, href: href(s) }));
}
