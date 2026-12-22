// Today (phase 9, design/Today.png and TodayPaused.png): the one thing to do, the week's four
// steps, the crew goal, notices, and Pause. Everything is worked out by pure functions in
// src/lib/domain/today.ts; this file only reads what they need.

import type { Actions, PageServerLoad } from './$types';
import { isLessonOpen, lessonKey, localDate } from '#lib/domain/page.ts';
import { courseWeek, crewGoal, cameBackLately, isAway, nextStep, weekSteps, type LessonLike } from '#lib/domain/today.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import type { Attendance, Card, Course, LiveSession, MemberPrivate, Notice, Pair, Reading } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { pushKey } from '#lib/server/push.ts';
import { attendancePath, wallTime } from '#lib/domain/live.ts';
import { workPath } from '#lib/domain/work.ts';

const DAY = 86_400_000;

export const load: PageServerLoad = async ({ locals, url }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const now = new Date().toISOString();
	const uid = locals.actor?.uid ?? '';
	const seat = seats.find((s) => s.cohort.id === url.searchParams.get('c')) ?? seats.find((s) => s.me?.role === 'member') ?? seats[0];
	if (!seat || !locals.user) return { signedIn: !!locals.actor, seat: null, requestId: newId() };
	const { cohort, me } = seat;
	const c = cohort.id;
	const q = seats.length > 1 ? `?cohort=${c}` : '';

	const [priv, reading, crewCards, sessions, pairs, ended] = await Promise.all([
		db.doc(`cohorts/${c}/private/${uid}`).get().then((d) => d.data() as MemberPrivate | undefined),
		db.doc(`cohorts/${c}/reading/${uid}`).get().then((d) => d.data() as Reading | undefined),
		me?.crewId ? db.collection(`cohorts/${c}/cards`).where('crewId', '==', me.crewId).get().then((s) => s.docs.map((d) => d.data() as Card)) : Promise.resolve([] as Card[]),
		db.collection(`cohorts/${c}/live`).where('state', 'in', ['planned', 'live']).get().then((s) => s.docs.map((d) => d.data() as LiveSession)),
		db.collection(`cohorts/${c}/pairs`).where('memberIds', 'array-contains', uid).get().then((s) => s.docs.map((d) => d.data() as Pair)),
		db.collection(`cohorts/${c}/live`).where('state', '==', 'ended').get().then((s) => s.docs.map((d) => d.data() as LiveSession))
	]);
	// Was in a live session at least once: only then are notices on the screen asked for.
	const attended = ended.length > 0 && (await db.getAll(...ended.map((s) => db.doc(attendancePath(c, s.id, uid))))).some((d) => ((d.data() as Attendance | undefined)?.liveSeconds ?? 0) > 0 || !!d.get('joinedAt'));
	const pauses = priv?.pauses ?? [];
	const away = isAway(pauses);

	// Lessons open to me, in course order; this week's are the ones of the current week.
	const week = courseWeek(cohort, now);
	const titles = new Map<string, string>();
	const open: LessonLike[] = [];
	const thisWeek: LessonLike[] = [];
	let weeks = 0;
	for (const id of cohort.courseIds) {
		const course = (await db.doc(`courses/${id}`).get()).data() as Course | undefined;
		weeks = Math.max(weeks, course?.weeks ?? 0);
		for (const l of course?.lessons ?? []) {
			if (!l.id) continue;
			const key = lessonKey(id, l.id);
			titles.set(key, l.title);
			const lesson = { key, title: l.title, done: !!reading?.done[key] };
			if (isLessonOpen(cohort, id, { id: l.id, week: l.week }, now)) open.push(lesson);
			// This week's lessons that are open: one not open yet is not yet to learn.
			if (l.week === Math.max(week, 1) && isLessonOpen(cohort, id, { id: l.id, week: l.week }, now)) thisWeek.push(lesson);
		}
	}
	const pair = pairs.sort((a, b) => b.n - a.n)[0];
	const partners = pair?.memberIds.filter((u) => u !== uid) ?? [];
	const live = sessions.filter((s) => s.state === 'live' || Date.parse(s.startsAt) + s.minutes * 60_000 > Date.parse(now));
	const { step, then } = nextStep({ me: uid, now, away, sessions: live, cards: crewCards, partners, lessons: open });
	// The course's last phase (phase 12): in its last week, or once it ended, the one step is my חיבור,
	// unless something more pressing waits (a session, a card sent back, a reader).
	const lastPhase = cohort.status === 'finished' || (weeks > 0 && week >= weeks);
	const shippedMine = crewCards.filter((x) => x.ownerId === uid && x.stage === 'shipped').length;
	const publish = lastPhase && shippedMine > 0 && ['rest', 'page', 'take', 'build'].includes(step.kind) && !(await db.doc(workPath(c, uid)).get()).get('on');

	// Names for the sentence: a partner, a reader.
	const names = new Map<string, string>();
	const nameOf = async (u?: string) => {
		if (!u) return '';
		if (!names.has(u)) names.set(u, String((await db.doc(`cohorts/${c}/members/${u}`).get()).get('name') ?? ''));
		return names.get(u)!;
	};
	const view = async (s: typeof step) => {
		switch (s.kind) {
			case 'live':
			case 'soon':
				return { kind: s.kind, href: `/learn/${s.session.courseId}/${s.session.lessonId}${q}`, title: titles.get(lessonKey(s.session.courseId, s.session.lessonId)) ?? '', startsAt: s.session.startsAt };
			case 'sentBack':
			case 'explain':
			case 'build':
			case 'take':
				return { kind: s.kind, href: `/build?c=${c}&crew=${s.card.crewId}&card=${s.card.key}`, key: s.card.key, title: s.card.title };
			case 'read':
				return { kind: s.kind, href: `/build?c=${c}&crew=${s.card.crewId}&card=${s.card.key}`, key: s.card.key, title: s.card.title, who: await nameOf(s.card.ownerId) };
			case 'page':
				return { kind: s.kind, href: `/learn/${s.lesson.key}${q}`, title: s.lesson.title, resume: !!reading?.place[s.lesson.key] };
			default:
				return { kind: s.kind };
		}
	};
	const steps = weekSteps({ me: uid, lessons: thisWeek, cards: crewCards, light: cameBackLately(pauses, now) });
	for (const s of steps) await nameOf(s.reader);
	const crew = cohort.crews.find((x) => x.id === me?.crewId);

	// Notices of the last week, not yet seen: mine and the cohort's, never about my own acts.
	const since = new Date(Math.max(Date.parse(now) - 7 * DAY, Date.parse(locals.user.noticesSeenAt ?? '1970-01-01'))).toISOString();
	const [mine, all] = await Promise.all([
		db.collection(`users/${uid}/notices`).where('at', '>', since).get(),
		db.collection(`cohorts/${c}/notices`).where('at', '>', since).get()
	]);
	const notices = [...mine.docs, ...all.docs]
		.map((d) => d.data() as Notice)
		.filter((n) => n.by !== uid)
		.sort((a, b) => b.at.localeCompare(a.at))
		.slice(0, 5)
		.map(({ id, text, vars, href, at }) => ({ id, text, vars, href, at }));

	// While away: the quiet list. The newest recording, and what was missed while away.
	const lastPause = pauses.filter((p) => !p.to).map((p) => p.from)[0];
	const done = ended.sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''));
	const heard = done.find((s) => s.recording?.state === 'ready');
	const quiet = away
		? {
				sound: heard ? { href: `/learn/${heard.courseId}/${heard.lessonId}${q}`, title: titles.get(lessonKey(heard.courseId, heard.lessonId)) ?? '', minutes: Math.round((heard.recording?.seconds ?? 0) / 60) } : null,
				page: open.find((l) => !l.done) ?? open[open.length - 1] ?? null,
				missed: done.filter((s) => s.missed && (!lastPause || (s.endedAt ?? '') >= lastPause)).slice(0, 4).map((s) => ({ title: titles.get(lessonKey(s.courseId, s.lessonId)) ?? '', text: s.missed!.text })),
				cards: crewCards.filter((x) => x.ownerId === uid && (x.stage === 'next' || x.stage === 'building')).map((x) => ({ key: x.key, title: x.title }))
			}
		: null;

	const hour = Number(wallTime(Date.parse(now), cohort.timeZone).slice(11, 13));
	return {
		signedIn: true,
		requestId: newId(),
		seat: { cohortId: c, cohortName: cohort.name, many: seats.length > 1, guide: seat.guide },
		seats: seats.map((s) => ({ id: s.cohort.id, name: s.cohort.name })),
		greeting: { name: locals.user.name, part: hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'noon' : hour < 21 ? 'evening' : 'night', week, today: localDate(now, cohort.timeZone), timeZone: cohort.timeZone },
		step: publish ? { kind: 'publish' as const, href: `/me/work?c=${c}`, n: shippedMine } : await view(step),
		then: then ? await view(then) : null,
		week: steps.map((s) => ({ ...s, reader: s.reader ? (names.get(s.reader) ?? '') : '' })),
		light: cameBackLately(pauses, now),
		goal: crewGoal(crew, crewCards),
		crewName: crew?.name ?? '',
		away,
		quiet,
		partner: partners.length
			? {
					name: await nameOf(partners[0]),
					pairId: pair!.id,
					// The pair's fixed weekly time (phase 16), and whether it is today where the cohort is.
					weekly: pair!.weekly ?? null,
					today: !!pair!.weekly && new Date(`${localDate(now, cohort.timeZone)}T00:00:00Z`).getUTCDay() === pair!.weekly.day
				}
			: null,
		myCards: crewCards.filter((x) => x.ownerId === uid && (x.stage === 'next' || x.stage === 'building')).map((x) => ({ key: x.key, title: x.title })),
		notices,
		// Notices on the screen are asked for only after a first live session.
		askPush: attended && !!pushKey(),
		pushKey: pushKey(),
		earliestPause: new Date(Date.parse(`${localDate(now, cohort.timeZone)}T00:00:00Z`) - 14 * DAY).toISOString().slice(0, 10)
	};
};

const form = (data: FormData, k: string) => String(data.get(k) ?? '');

export const actions: Actions = {
	pause: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () =>
			parseCommand({ type: 'pause', cohortId: form(f, 'cohortId'), ...(form(f, 'fromDay') ? { fromDay: form(f, 'fromDay') } : {}), ...(f.getAll('handOver').length ? { handOver: f.getAll('handOver').map(String) } : {}) })
		);
		return isFailed(ran) ? ran : { paused: true };
	},
	back: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'back', cohortId: form(f, 'cohortId'), ...(form(f, 'pairId') ? { pairId: form(f, 'pairId') } : {}) }));
		return isFailed(ran) ? ran : { back: true };
	},
	handOver: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'handOver', cohortId: form(f, 'cohortId'), keys: f.getAll('keys').map(String) }));
		return isFailed(ran) ? ran : { handed: true };
	},
	seen: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'seeNotices' }));
		return isFailed(ran) ? ran : { seen: true };
	}
};
