// Home: the path (phase 19, atlas/PATH.md 6.1, design/path/home.png). What is behind me, one
// thing now, what comes next. Worked out in src/lib/domain/path.ts; read in src/lib/server/path.ts.

import type { Actions, PageServerLoad } from './$types';
import { parseCommand } from '#lib/domain/commands.ts';
import { wallTime } from '#lib/domain/live.ts';
import { localDate } from '#lib/domain/page.ts';
import { BANDS } from '#lib/app/path/draw.ts';
import { fieldOf, isFirstDay, offersOf } from '#lib/domain/path.ts';
import type { Notice } from '#lib/domain/types.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { newId } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { seatsOf } from '#lib/server/lessons.ts';
import { meetingOf, readPath, stopsFor, theirsFor } from '#lib/server/path.ts';

const DAY = 86_400_000;

export const load: PageServerLoad = async ({ locals, url }) => {
	const seats = await seatsOf(db, locals.actor, locals.user);
	const seat = seats.find((s) => s.cohort.id === url.searchParams.get('c')) ?? seats.find((s) => s.me?.role === 'member') ?? seats[0];
	const requestId = newId();
	if (!seat || !locals.user || !locals.actor) return { seat: null, requestId };
	const { cohort } = seat;
	const uid = locals.actor.uid;
	const now = new Date().toISOString();

	// Notices of the last week, not yet seen: mine and the cohort's, never about my own acts.
	const since = new Date(Math.max(Date.parse(now) - 7 * DAY, Date.parse(locals.user.noticesSeenAt ?? '1970-01-01'))).toISOString();
	const [read, ...news] = await Promise.all([
		readPath(db, cohort, uid, now),
		db.collection(`users/${uid}/notices`).where('at', '>', since).get(),
		db.collection(`cohorts/${cohort.id}/notices`).where('at', '>', since).get()
	]);
	const stops = stopsFor(read, cohort, seats.length > 1);
	const at = stops.find((s) => s.state === 'now')!;
	const notices = news
		.flatMap((n) => n.docs.map((d) => d.data() as Notice))
		.filter((n) => n.by !== uid && n.href !== at.href) // what the sheet already says is not said twice
		.sort((a, b) => b.at.localeCompare(a.at))
		.slice(0, 5)
		.map(({ id, text, vars, href }) => ({ id, text, vars, href }));

	// My partner's line beside mine: the first of them, when we are three.
	const other = read.input.partners[0];
	const theirs = other ? theirsFor(await readPath(db, cohort, other, now), stops) : null;
	const meet = theirs && !read.input.away ? meetingOf(theirs, stops) : undefined;
	const taught = new Set(read.input.courses.map((x) => fieldOf(x.course)));
	const hour = Number(wallTime(Date.parse(now), cohort.timeZone).slice(11, 13));
	return {
		requestId,
		seat: { cohortId: cohort.id, guide: seat.guide, timeZone: cohort.timeZone },
		greeting: { name: locals.user.name, part: hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'noon' : hour < 21 ? 'evening' : 'night', today: localDate(now, cohort.timeZone) },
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
		notices
	};
};

const form = (data: FormData, k: string) => String(data.get(k) ?? '');

export const actions: Actions = {
	pause: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'pause', cohortId: form(f, 'cohortId') }));
		return isFailed(ran) ? ran : { paused: true };
	},
	back: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'back', cohortId: form(f, 'cohortId'), ...(form(f, 'pairId') ? { pairId: form(f, 'pairId') } : {}) }));
		return isFailed(ran) ? ran : { back: true };
	},
	seen: async ({ request, locals }) => {
		const f = await request.formData();
		const ran = await act(locals, f, () => parseCommand({ type: 'seeNotices' }));
		return isFailed(ran) ? ran : { seen: true };
	}
};
