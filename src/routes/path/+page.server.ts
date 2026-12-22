// Home: the path (phase 19, atlas/PATH.md 6.1, design/path/home.png). What is behind me, one
// thing now, what comes next. Worked out in src/lib/domain/path.ts; read in src/lib/server/path.ts.

import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { attendancePath, wallTime } from '#lib/domain/live.ts';
import { isGroup } from '#lib/domain/groups.ts';
import { lessonKey, localDate } from '#lib/domain/page.ts';
import { BANDS } from '#lib/app/path/draw.ts';
import { fieldOf, isFirstDay, offersOf, type PathCourse, type Stop } from '#lib/domain/path.ts';
import { courseWeek, crewGoal, PAUSE } from '#lib/domain/today.ts';
import type { Attendance, Course, LiveSession, MemberPrivate, Notice } from '#lib/domain/types.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { pushKey } from '#lib/server/push.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { meetingOf, readPath, readShared, stopsFor, theirsFor } from '#lib/server/path.ts';

const DAY = 86_400_000;

export const load: PageServerLoad = async ({ locals, url }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seats.find((s) => s.cohort.id === url.searchParams.get('c')) ?? seats.find((s) => s.me?.role === 'member') ?? seats[0];
	const requestId = newId();
	// Waiting for a guide's answer, and in no group yet: that is the page to see.
	if (!seat && locals.user?.asks?.length) redirect(303, `/g/${locals.user.asks[0]}`);
	if (!seat || !locals.user || !locals.actor) return { seat: null, requestId };
	const { cohort } = seat;
	const uid = locals.actor.uid;
	const now = new Date().toISOString();

	// Notices of the last week, not yet seen: mine and the cohort's, never about my own acts.
	const since = new Date(Math.max(Date.parse(now) - 7 * DAY, Date.parse(locals.user.noticesSeenAt ?? '1970-01-01'))).toISOString();
	const shared = readShared(db, cohort, now);
	const [read, ended, ...news] = await Promise.all([
		readPath(db, cohort, uid, now, shared),
		db.collection(`cohorts/${cohort.id}/live`).where('state', '==', 'ended').get().then((s) => s.docs.map((d) => d.data() as LiveSession).filter((x) => !x.workshopId || !!seat.me?.seats?.includes(`w-${x.workshopId}`))),
		db.collection(`users/${uid}/notices`).where('at', '>', since).get(),
		// Of every group I am in: an evening that moved in the other one is news here too.
		...seats.filter((x) => x === seat || x.me?.role === 'member').map((x) => db.collection(`cohorts/${x.cohort.id}/notices`).where('at', '>', since).get())
	]);
	const many = seats.length > 1;
	const stops = stopsFor(read, cohort, many);
	// Nothing chosen and nothing begun, with more than one course to learn: the first thing is to choose (atlas/ONBOARDING.md).
	if (seat.me?.role === 'member' && isFirstDay(stops) && !read.input.choice && read.input.courses.length > 1) redirect(303, '/courses');
	const at = stops.find((s) => s.state === 'now')!;
	const notices = news
		.flatMap((n) => n.docs.map((d) => d.data() as Notice))
		.filter((n) => n.by !== uid && n.href !== at.href) // what the sheet already says is not said twice
		.sort((a, b) => b.at.localeCompare(a.at))
		.slice(0, 5)
		.map(({ id, text, vars, href }) => ({ id, text, vars, href }));

	// My partner's line beside mine: the first of them, when we are three.
	const other = read.input.partners[0];
	// Notices on the screen are asked for only after a first live session.
	const [partnerRead, attendances] = await Promise.all([other ? readPath(db, cohort, other, now, shared) : null, ended.length ? db.getAll(...ended.map((s) => db.doc(attendancePath(cohort.id, s.id, uid)))) : []]);
	const theirs = partnerRead ? theirsFor(partnerRead.input, stops) : null;
	const meet = theirs && !read.input.away ? meetingOf(theirs, stops) : undefined;
	const taught = new Set(read.input.courses.map((x) => fieldOf(x.course)));
	const attended = attendances.some((d) => ((d.data() as Attendance | undefined)?.liveSeconds ?? 0) > 0 || !!d.get('joinedAt'));
	const myCards = read.input.cards.filter((x) => x.ownerId === uid && (x.stage === 'next' || x.stage === 'building')).map((x) => ({ key: x.key, title: x.title }));
	const today = localDate(now, cohort.timeZone);
	const weekly = read.pair?.weekly;
	const hour = Number(wallTime(Date.parse(now), cohort.timeZone).slice(11, 13));
	// Where the course is, and what my crew set out to do together.
	const weeks = Math.max(0, ...read.input.courses.map((x) => x.course.weeks));
	const week = courseWeek(cohort, now);
	const crew = cohort.crews.find((x) => x.id === seat.me?.crewId);
	const goal = crewGoal(crew, read.input.cards);
	return {
		requestId,
		week: week >= 1 && week <= weeks ? { n: week, of: weeks } : null,
		crew: crew && seat.me?.role === 'member' ? { name: crew.name, href: `/build?c=${cohort.id}&crew=${crew.id}`, goal: goal ? { text: goal.goal, shipped: goal.shipped, of: goal.target } : null } : null,
		// In more than one group: the others, one press away.
		groups: many ? await Promise.all(seats.filter((s) => s.me?.role === 'member' || s === seat || !seats.some((x) => x.me?.role === 'member')).slice(0, 8).map(async (s) => ({ id: s.cohort.id, here: s === seat, name: isGroup(s.cohort) ? (((await db.doc(`courses/${s.cohort.courseIds[0]}`).get()).data() as Course | undefined)?.title.he ?? s.cohort.name) : s.cohort.name }))) : [],
		seat: { cohortId: cohort.id, guide: seat.guide, timeZone: cohort.timeZone },
		greeting: { name: locals.user.name, part: hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'noon' : hour < 21 ? 'evening' : 'night', today },
		stops,
		first: isFirstDay(stops),
		away: read.input.away,
		// One workshop left: there is no order to bend, only another try to choose.
		oneLeft: offersOf(read.input).length === 1,
		faces: at.with.map((u) => read.names[u] ?? '').filter(Boolean),
		who: at.who ? (read.names[at.who] ?? '') : '',
		inNow: read.inNow,
		bands: BANDS.filter((f) => taught.has(f)),
		partner: other ? { name: read.names[other] ?? '', stops: theirs!, weekly: read.pair?.weekly ?? null, meet: meet?.title ?? '' } : null,
		pairId: read.pair?.id ?? null,
		notices,
		quiet: read.input.away ? await quietOf(uid, cohort.id, ended, read.input.courses, stops, many) : null,
		myCards,
		// The pair's weekly half hour, when it is today.
		pairToday: weekly && other && !read.input.away && new Date(`${today}T00:00:00Z`).getUTCDay() === weekly.day ? { name: read.names[other] ?? '', time: weekly.time } : null,
		askPush: attended ? pushKey() : '',
		earliestPause: new Date(Date.parse(`${today}T00:00:00Z`) - PAUSE.backDays * DAY).toISOString().slice(0, 10)
	};
};

/** While away: the newest recording, the page I stopped at, and what was missed since. */
async function quietOf(uid: string, c: string, ended: LiveSession[], courses: PathCourse[], stops: (Stop & { href: string })[], many: boolean) {
	const priv = (await db.doc(`cohorts/${c}/private/${uid}`).get()).data() as MemberPrivate | undefined;
	const from = priv?.pauses.find((p) => !p.to)?.from ?? '';
	const titles = new Map(courses.flatMap((x) => x.course.lessons.map((l) => [lessonKey(x.course.id, l.id ?? ''), l.title] as const)));
	const title = (s: LiveSession) => titles.get(lessonKey(s.courseId, s.lessonId)) ?? '';
	const done = [...ended].sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''));
	const heard = done.find((s) => s.recording?.state === 'ready');
	const page = stops.find((s) => s.state === 'next' && s.kind === 'try' && s.open);
	return {
		sound: heard ? { href: `/learn/${heard.courseId}/${heard.lessonId}${many ? `?cohort=${c}` : ''}`, title: title(heard), minutes: Math.round((heard.recording?.seconds ?? 0) / 60) } : null,
		page: page ? { href: page.href, title: page.title } : null,
		missed: done.filter((s) => s.missed && (s.endedAt ?? '') >= from).slice(0, 4).map((s) => ({ title: title(s), text: s.missed!.text }))
	};
}

const form = (data: FormData, k: string) => String(data.get(k) ?? '');

export const actions: Actions = {
	// The group my pages show, from now on and on every device.
	group: async ({ request, locals }) => {
		const form = await request.formData();
		const ran = await act(locals, form, () => parseCommand({ type: 'chooseGroup', cohortId: String(form.get('cohortId') ?? '') }));
		if (isFailed(ran)) return ran;
		redirect(303, '/path');
	},

	pause: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'pause', cohortId: form(f, 'cohortId'), ...(form(f, 'fromDay') ? { fromDay: form(f, 'fromDay') } : {}), ...(f.getAll('handOver').length ? { handOver: f.getAll('handOver').map(String) } : {}) }));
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
