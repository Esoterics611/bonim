// What a member's path is worked out from, read from the database: for Home, for Bend, and for a
// guide looking at someone's path. The rule itself is src/lib/domain/path.ts.

import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import { lessonsOf } from './kept-lessons.ts';
import { isLessonOpen, lessonKey, localDate } from '#lib/domain/page.ts';
import { pairOn } from '#lib/domain/pairs.ts';
import { pathOf, pathPath, sessionLike, triesOf, type PathInput, type Stop } from '#lib/domain/path.ts';
import type { TheirStop } from '#lib/app/path/draw.ts';
import { courseWeek, isAway } from '#lib/domain/today.ts';
import { workPath } from '#lib/domain/work.ts';
import type { Card, Cohort, Course, LiveSession, Member, MemberPrivate, Pair, PairLine, PathChoice, Reading } from '#lib/domain/types.ts';

/** As in the hall: a minute without a beat is gone. */
const GONE = 60_000;

export interface PathRead {
	input: PathInput;
	names: Record<string, string>;
	pair: Pair | null;
	/** How many are in now, the one whose path it is among them. */
	inNow: number;
}

/** Everything one member's path needs. The caller has checked who may see it. */
export const readPath = async (db: Firestore, cohort: Cohort, uid: string, now: string, shared?: Shared): Promise<PathRead> => (await readPaths(db, cohort, now, uid, shared))(uid);

/** What is the same for everyone in the cohort at this moment: read once for me and my partner. */
export type Shared = ReturnType<typeof readShared>;
export function readShared(db: Firestore, cohort: Cohort, now: string) {
	const c = `cohorts/${cohort.id}`;
	return Promise.all([
		db.collection(`${c}/members`).get().then((s) => s.docs.map((d) => d.data() as Member)),
		db.collection(`${c}/live`).where('state', 'in', ['planned', 'live']).get().then((s) => s.docs.map((d) => d.data() as LiveSession)),
		db.collection(`${c}/presence`).get(),
		Promise.all(
			cohort.courseIds.map(async (id) => {
				const [doc, lessons] = await Promise.all([db.doc(`courses/${id}`).get(), lessonsOf(db, id)]);
				const course = doc.data() as Course | undefined;
				if (!course) return null;
				// The Hebrew page, or the only one there is.
				const pages = lessons.filter((l) => l.locale === 'he' || !lessons.some((o) => o.id === l.id && o.locale === 'he'));
				return {
					course,
					tries: Object.fromEntries(pages.map((l) => [l.id, triesOf({ ...l, title: course.lessons.find((x) => x.id === l.id)?.title ?? l.title })])),
					open: pages.filter((l) => isLessonOpen(cohort, id, l, now)).map((l) => l.id)
				};
			})
		)
	]);
}

/** The cohort read once, for every path in it (the desk), or only what one member's path needs. */
export async function readPaths(db: Firestore, cohort: Cohort, now: string, only?: string, shared: Shared = readShared(db, cohort, now)): Promise<(uid: string) => PathRead> {
	const c = `cohorts/${cohort.id}`;
	const all = async <T>(q: FirebaseFirestore.Query) => (await q.get()).docs.map((d) => d.data() as T);
	const one = async <T>(path: string) => (await db.doc(path).get()).data() as T | undefined;
	/** Documents with a person's id for their own: that person's, or everyone's. */
	const each = async <T>(name: string) => new Map(only ? [[only, await one<T>(`${c}/${name}/${only}`)] as const] : (await db.collection(`${c}/${name}`).get()).docs.map((d) => [d.id, d.data() as T] as const));
	const [[members, sessions, beats, courses], privs, readings, choices, allPairs, allPairLines] = await Promise.all([
		shared,
		each<MemberPrivate>('private'),
		each<Reading>('reading'),
		each<PathChoice>('paths'),
		all<Pair>(only ? db.collection(`${c}/pairs`).where('memberIds', 'array-contains', only) : db.collection(`${c}/pairs`)),
		all<PairLine>(only ? db.collection(`${c}/pairLines`).where('memberIds', 'array-contains', only) : db.collection(`${c}/pairLines`)),
	]);
	// My home crew's cards, my workshops' teams', and my own wherever they are.
	const sole = members.find((m) => m.userId === only);
	const crewIds = [...(sole?.crewId ? [sole.crewId] : []), ...(sole?.seats ?? [])].slice(0, 30);
	const found = only ? await Promise.all([crewIds.length ? all<Card>(db.collection(`${c}/cards`).where('crewId', 'in', crewIds)) : [], all<Card>(db.collection(`${c}/cards`).where('ownerId', '==', only)), all<Card>(db.collection(`${c}/cards`).where('reviewerId', '==', only))]) : [await all<Card>(db.collection(`${c}/cards`))];
	const allCards = [...new Map(found.flat().map((x) => [x.key, x])).values()];
	const taking = courses.filter((x) => !!x);
	const weeks = Math.max(0, ...taking.map((x) => x.course.weeks));
	const last = cohort.status === 'finished' || (weeks > 0 && courseWeek(cohort, now) >= weeks);
	const works = new Map(last ? await Promise.all(members.filter((m) => !only || m.userId === only).map(async (m) => [m.userId, (await one<{ on?: boolean }>(workPath(cohort.id, m.userId)))?.on] as const)) : []);
	const fresh = beats.docs.filter((d) => Date.parse(now) - ((d.get('at') as Timestamp | undefined)?.toMillis?.() ?? 0) <= GONE);

	return (uid) => {
	const mine = members.find((m) => m.userId === uid);
	const crews = [...(mine?.crewId ? [mine.crewId] : []), ...(mine?.seats ?? [])];
	const cards = allCards.filter((x) => x.ownerId === uid || x.reviewerId === uid || crews.includes(x.crewId));
	const pairs = allPairs.filter((p) => p.memberIds.includes(uid));
	const pairLines = allPairLines.filter((p) => p.memberIds.includes(uid));
	const [priv, reading, choice] = [privs.get(uid), readings.get(uid), choices.get(uid)];
	const sitting = new Set(cohort.crews.filter((x) => x.workshopId && mine?.seats?.includes(x.id)).map((x) => x.workshopId!));

	// Who is where now: on a lesson's page, and at which of its tries.
	const here: Record<string, string[]> = {};
	for (const d of fresh) {
		if (d.id === uid) continue;
		const m = /^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)(?:#b-([a-z0-9-]+))?$/.exec(String(d.get('where') ?? ''));
		if (!m) continue;
		const key = lessonKey(m[1], m[2]);
		const tries = taking.find((x) => x.course.id === m[1])?.tries[m[2]] ?? [];
		const at1 = tries.find((t) => m[3] && t.blocks.includes(m[3])) ?? (m[3] ? undefined : tries[0]);
		for (const k of [key, ...(at1 ? [at1.key] : [])]) (here[k] ??= []).push(d.id);
	}

	const pair = pairOn(pairs, uid, localDate(now, cohort.timeZone)) ?? null;
	const publish = last && cards.some((x) => x.ownerId === uid && x.stage === 'shipped') && !works.get(uid);
	return {
		names: Object.fromEntries(members.map((m) => [m.userId, m.name])),
		pair,
		inNow: new Set([uid, ...fresh.map((d) => d.id)]).size,
		input: {
			me: uid,
			now,
			away: isAway(priv?.pauses),
			courses: taking,
			reading,
			pairLines,
			cards,
			sessions: sessions.filter((s) => !s.workshopId || sitting.has(s.workshopId)).filter((s) => s.state === 'live' || Date.parse(s.startsAt) + s.minutes * 60_000 > Date.parse(now)).map(sessionLike),
			// Someone removed from the cohort is no longer beside me.
			partners: pair?.memberIds.filter((u) => u !== uid && members.some((m) => m.userId === u && m.active)) ?? [],
			choice,
			crew: !!mine?.crewId && mine.role === 'member',
			publish,
			here
		}
	};
	};
}

/** The stops, each with today's screen it opens. */
export function stopsFor(read: PathRead, cohort: Cohort, many: boolean): (Stop & { href: string })[] {
	const q = many ? `?cohort=${cohort.id}` : '';
	const teams = new Set(cohort.crews.filter((x) => x.workshopId).map((x) => x.id));
	const w = many ? `?c=${cohort.id}` : '';
	const crewOf = new Map(read.input.cards.map((c) => [c.key, c.crewId]));
	const href = (s: Stop) => {
		if (s.act === 'small') return `/path/small/${s.lessonKey}${w}`;
		const small = s.cardKey ? read.input.cards.find((c) => c.key === s.cardKey && c.small) : undefined;
		if (small && s.act !== 'explain') return s.act === 'read' || s.act === 'hear' ? `/path/read/${small.key}${w}` : small.stage === 'shipped' ? `/made/${small.key}${w}` : `/path/small/${small.lessonId}${w}`;
		if (s.act === 'publish') return `/me/work?c=${cohort.id}`;
		if (s.act === 'live' || s.act === 'soon') return s.evening && s.of ? `/workshop/${s.of}/live${w}` : `/learn/${s.lessonKey}${q}`;
		// A workshop opens its door; a thing made in one is read there.
		if (s.kind === 'workshop' || s.kind === 'lab') return s.key.startsWith('card/') ? `/build?c=${cohort.id}&crew=${crewOf.get(s.cardKey!)}&card=${s.cardKey}` : `/workshop/${s.key}${w}`;
		if (s.act === 'explain' && s.cardKey) return `/path/explain/${s.cardKey}${w}`;
		if (s.cardKey && s.of && teams.has(crewOf.get(s.cardKey) ?? '') && s.act !== 'explain') return `/workshop/${s.of}/work/${s.cardKey}${w}`;
		if (s.act === 'make' && s.of) return `/workshop/${s.of}${w}`;
		if (s.cardKey) return `/build?c=${cohort.id}&crew=${crewOf.get(s.cardKey)}&card=${s.cardKey}`;
		if (s.kind === 'try' && s.lessonKey) return `/path/${s.lessonKey}/${s.block}${q}`;
		if (s.lessonKey) return `/learn/${s.lessonKey}${q}#b-${s.block ?? 'ship'}`;
		return '/courses';
	};
	return pathOf(read.input).map((s) => ({ ...s, href: href(s) }));
}

/**
 * My partner's path as I may see it (atlas/PATH.md 6.10): where it runs, by field, and which stops
 * are also mine. No titles, and nothing that waits for them: a path with work sent back looks the
 * same as one without. The order they chose does show, as the line's own way.
 */
export function theirsFor(partner: PathInput, mine: Stop[]): TheirStop[] {
	const keys = new Set(mine.filter((s) => s.kind !== 'step').map((s) => s.key));
	const plain: PathInput = {
		...partner,
		publish: false,
		sessions: [],
		cards: partner.cards.filter((c) => !c.ownerId || c.ownerId === partner.me).map(({ notYet: _n, explanation: _e, ...c }) => c)
	};
	return pathOf(plain).map(({ kind, state, field, key }) => ({ kind: kind === 'step' ? 'try' : kind, state, field, ...(keys.has(key) ? { shared: key } : {}) }));
}

/** The first stop still ahead of both of us. */
export const meetingOf = (theirs: TheirStop[], mine: Stop[]): Stop | undefined => mine.find((s) => s.state !== 'past' && theirs.some((t) => t.state !== 'past' && t.shared === s.key));

/**
 * What Bend works with in the browser, where the same rule redraws the path at once. Only what
 * the rule reads: my own cards and the ones waiting for me, with none of what is written in them.
 */
export function forBrowser(x: PathInput): PathInput {
	const waits = new Set(pathOf(x).filter((s) => s.act === 'read' || s.act === 'hear').map((s) => s.cardKey));
	const bare = ({ key, crewId, title, stage, ownerId, reviewerId, lessonId, createdAt, movedAt, notYet, explanation, small }: Card): Card => ({
		key, crewId, title, why: '', stage, createdAt, movedAt,
		...(small ? { small } : {}),
		...(ownerId ? { ownerId } : {}), ...(reviewerId ? { reviewerId } : {}), ...(lessonId ? { lessonId } : {}),
		...(ownerId === x.me && notYet ? { notYet: { why: '', by: '', at: notYet.at } } : {}),
		...(ownerId === x.me && explanation ? { explanation } : {})
	});
	return {
		...x,
		courses: x.courses.map((c) => ({ ...c, tries: Object.fromEntries(Object.entries(c.tries).map(([id, ts]) => [id, ts.map((t) => ({ ...t, blocks: [] }))])) })),
		cards: x.cards.filter((c) => c.ownerId === x.me || waits.has(c.key) || (c.stage === 'next' && !c.ownerId)).map(bare),
		pairLines: x.pairLines.map(({ courseId, lessonId, blockId, at, by }) => ({ courseId, lessonId, blockId, at, by })),
		reading: x.reading ? { done: x.reading.done, tries: Object.fromEntries(Object.entries(x.reading.tries ?? {}).map(([k, v]) => [k, { at: v.at }])) } : undefined
	};
}
