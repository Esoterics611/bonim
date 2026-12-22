// Groups (atlas/ONBOARDING.md, step 2): a cohort with one course, a fixed evening, seats and a door.
// Opening one plans all of its evenings. Taking a seat, asking for one, and getting up. Pure.
//
// The list of who sits (`seated`) is on the group itself, so the last seat goes to one person: two
// people who press together write the same document, and the second is told that it is full.
// Two fields never come from a browser: `codeHash` (the server hashes the code of an invite link) and
// the `email` of whoever sits (from their verified sign-in).

import { Refused } from './types.ts';
import type { Cohort, Course, Door, Event, GroupAsk, Invite, LiveSession, Locale, Member, MemberPrivate, Notice, User, Wait } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID, inviteProblem, mustGuide, seatFreed, seatsOfMember, standUp } from './doors.ts';
import { LIVE_LIMITS, LIVE_TIME_ZONE, livePath, wallTime, zonedToUtc } from './live.ts';
import { localDate } from './page.ts';
import { WAIT, waitPath } from './waits.ts';

interface Details {
	/** What the app calls it inside, written by the server from the course and the evening. */
	name: string;
	/** YYYY-MM-DD. The group meets on its weekday. */
	firstEvening: string;
	/** HH:MM, in Jerusalem. */
	time: string;
	minutes: number;
	seats: number;
	door: Door;
	line?: string;
}
export type GroupCommand =
	| ({ type: 'openGroup'; courseId: string; guideId: string; /** Who waits for this course, found by the server: they are told. */ tell?: string[] } & Details)
	| ({ type: 'changeGroup'; cohortId: string } & Details)
	| {
			type: 'sitDown';
			cohortId: string;
			codeHash?: string;
			name: string;
			locale: Locale;
			agree: boolean;
			adult: boolean;
			/** The first letter of my name may be shown to those who have not joined. */
			letter: boolean;
			/** The group is full: wait for a seat in it. */
			line?: boolean;
			/** For a door that asks: a line about why. */
			words?: string;
			email?: string;
			githubLogin?: string;
	  }
	| { type: 'answerAsk'; cohortId: string; userId: string; accept: boolean }
	| { type: 'takeBackAsk'; cohortId: string }
	| { type: 'getUp'; cohortId: string }
	/** In two groups: the one my pages show. */
	| { type: 'chooseGroup'; cohortId: string };

type Of<T extends GroupCommand['type']> = Extract<GroupCommand, { type: T }>;

export const GROUP_TYPES = new Set<string>(['openGroup', 'changeGroup', 'sitDown', 'answerAsk', 'takeBackAsk', 'getUp', 'chooseGroup']);
export const GROUP = { minSeats: 2, maxSeats: 24, line: 120, words: 300, name: 80, weeksOpen: 2 };
export const DOORS: Door[] = ['open', 'ask', 'link'];
const DAY_MS = 86_400_000;

const at = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const privatePath = (c: string, uid: string) => `cohorts/${c}/private/${uid}`;
export const askPath = (c: string, uid: string) => `cohorts/${c}/asks/${uid}`;
const get = <T>(state: Docs, path: string): T | null => (state[path] as T | null | undefined) ?? null;
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

// ── What a group is now ─────────────────────────────────────────────

export type Group = Cohort & Required<Pick<Cohort, 'door' | 'seats' | 'seated' | 'evening'>>;
export const isGroup = (c: Cohort | null | undefined): c is Group => !!c?.door && !!c.seats && !!c.evening;

/** Which week it is in: 0 before the first evening. */
export function weekNow(c: Cohort, now: string): number {
	const days = Math.round((Date.parse(`${localDate(now, c.timeZone)}T00:00:00Z`) - Date.parse(`${c.startsOn}T00:00:00Z`)) / DAY_MS);
	return days < 0 ? 0 : Math.floor(days / 7) + 1;
}
export const seatsLeft = (c: Group): number => Math.max(0, c.seats - (c.seated?.length ?? 0));
/** `closed`: it is past its second week, or over. */
export function groupState(c: Group, now: string): 'open' | 'full' | 'closed' {
	if (c.status === 'finished' || weekNow(c, now) > GROUP.weeksOpen) return 'closed';
	return seatsLeft(c) ? 'open' : 'full';
}

/** The evenings of a course: one a week, each on the first lesson of its week. */
export function eveningsOf(course: Course): { week: number; lessonId: string }[] {
	return Array.from({ length: course.weeks }, (_, i) => i + 1).flatMap((week) => {
		const l = course.lessons.filter((x) => x.week === week && x.id && !x.shelf).sort((a, b) => a.n - b.n)[0];
		return l ? [{ week, lessonId: l.id! }] : [];
	});
}
const eveningId = (week: number) => `evening-${week}`;

// ── What to read ────────────────────────────────────────────────────

export function groupNeeds(cmd: GroupCommand, actor: Actor, read?: Docs): string[] {
	const me = `users/${actor.uid}`;
	switch (cmd.type) {
		case 'openGroup':
			return [me, `users/${cmd.guideId}`, `courses/${cmd.courseId}`, ...(cmd.tell ?? []).slice(0, WAIT.atOnce).map(waitPath)];
		case 'changeGroup': {
			const base = [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid)];
			const c = read && get<Cohort>(read, at(cmd.cohortId));
			if (!c) return base;
			const course = get<Course>(read, `courses/${c.courseIds[0]}`);
			// The evenings, once the course is read. A course has up to a year of weeks.
			return [...base, `courses/${c.courseIds[0]}`, ...Array.from({ length: course?.weeks ?? 52 }, (_, i) => livePath(c.id, eveningId(i + 1)))];
		}
		case 'sitDown':
			return [at(cmd.cohortId), me, memberPath(cmd.cohortId, actor.uid), privatePath(cmd.cohortId, actor.uid), askPath(cmd.cohortId, actor.uid), ...(cmd.codeHash ? [`invites/${cmd.codeHash}`] : [])];
		case 'answerAsk':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), askPath(cmd.cohortId, cmd.userId), `users/${cmd.userId}`, memberPath(cmd.cohortId, cmd.userId), privatePath(cmd.cohortId, cmd.userId)];
		case 'takeBackAsk':
			return [me, at(cmd.cohortId), askPath(cmd.cohortId, actor.uid)];
		case 'getUp':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), ...(read ? seatsOfMember(read, cmd.cohortId, actor.uid) : [])];
		case 'chooseGroup':
			return [me];
	}
}

export function applyGroup(state: Docs, actor: Actor, cmd: GroupCommand, now: string, newId: () => string): Result {
	switch (cmd.type) {
		case 'openGroup':
			return openGroup(state, actor, cmd, now, newId);
		case 'changeGroup':
			return changeGroup(state, actor, cmd, now, newId);
		case 'sitDown':
			return sitDown(state, actor, cmd, now, newId);
		case 'answerAsk':
			return answerAsk(state, actor, cmd, now, newId);
		case 'takeBackAsk': {
			const me = get<User>(state, `users/${actor.uid}`);
			const ask = get<GroupAsk>(state, askPath(cmd.cohortId, actor.uid));
			const c = get<Cohort>(state, at(cmd.cohortId));
			const inLine = !!c?.waiting?.includes(actor.uid);
			if (!me || (ask?.state !== 'new' && !inLine)) return { docs: {}, events: [] };
			return { docs: { ...(ask?.state === 'new' ? { [askPath(cmd.cohortId, actor.uid)]: null } : {}), ...(inLine ? { [at(c!.id)]: outOfLine(c!, actor.uid) } : {}), [`users/${actor.uid}`]: withoutAsk(me, cmd.cohortId) }, events: [] };
		}
		case 'getUp': {
			const me = get<Member>(state, memberPath(cmd.cohortId, actor.uid));
			if (!me?.active) return { docs: {}, events: [] };
			if (me.role !== 'member') throw new Refused('group.guideStays');
			const docs = standUp(state, cmd.cohortId, me);
			docs[memberPath(cmd.cohortId, actor.uid)] = { ...(docs[memberPath(cmd.cohortId, actor.uid)] as Member), left: now };
			Object.assign(docs, seatFreed(get<Cohort>(state, at(cmd.cohortId)), (docs[at(cmd.cohortId)] as Cohort | undefined) ?? null, actor, now, newId));
			return { docs, events: [{ cohortId: cmd.cohortId, event: event(newId(), actor, 'member_left', now, { userId: actor.uid }) }] };
		}
		case 'chooseGroup': {
			const me = get<User>(state, `users/${actor.uid}`);
			if (!me?.cohortIds.includes(cmd.cohortId)) throw new Refused('refused.notInCohort');
			return { docs: { [`users/${actor.uid}`]: { ...me, cohortIds: first(me.cohortIds, cmd.cohortId) } }, events: [] };
		}
	}
}

const first = (ids: string[] | undefined, id: string) => [id, ...(ids ?? []).filter((x) => x !== id)];
function outOfLine<T extends Cohort>(c: T, uid: string): T {
	const { waiting, ...rest } = c;
	const left = (waiting ?? []).filter((x) => x !== uid);
	return (left.length ? { ...rest, waiting: left } : rest) as T;
}
function withoutAsk(u: User, c: string): User {
	const { asks, ...rest } = u;
	const left = (asks ?? []).filter((x) => x !== c);
	return left.length ? { ...rest, asks: left } : rest;
}
const event = (id: string, actor: Actor, type: string, when: string, refs: Event['refs'] = {}): Event => ({ id, actorId: actor.uid, type, refs, at: when });

// ── Opening ─────────────────────────────────────────────────────────

/** The details, checked. `began`: its first evening has passed, and stays where it was. */
function detailsOf(cmd: Details, now: string, taken: number, began?: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(cmd.firstEvening) || addDays(cmd.firstEvening, 0) !== cmd.firstEvening) throw new Refused('refused.badDate');
	if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cmd.time)) throw new Refused('refused.badDate');
	if (began ? cmd.firstEvening !== began : zonedToUtc(`${cmd.firstEvening}T${cmd.time}`, LIVE_TIME_ZONE) <= now) throw new Refused(began ? 'group.stays' : 'group.past');
	if (!Number.isInteger(cmd.minutes) || cmd.minutes < LIVE_LIMITS.minMinutes || cmd.minutes > LIVE_LIMITS.maxMinutes) throw new Refused('refused.badMinutes', { min: LIVE_LIMITS.minMinutes, max: LIVE_LIMITS.maxMinutes });
	if (!Number.isInteger(cmd.seats) || cmd.seats < GROUP.minSeats || cmd.seats > GROUP.maxSeats) throw new Refused('group.badSeats', { min: GROUP.minSeats, max: GROUP.maxSeats });
	if (cmd.seats < taken) throw new Refused('group.fewSeats', { n: taken });
	const name = cmd.name.trim();
	if (!name || name.length > GROUP.name) throw new Refused('refused.badName', { max: GROUP.name });
	const line = cmd.line?.trim() ?? '';
	if (line.length > GROUP.line) throw new Refused('group.longLine', { max: GROUP.line });
	return {
		name,
		startsOn: cmd.firstEvening,
		seats: cmd.seats,
		door: cmd.door,
		evening: { day: new Date(`${cmd.firstEvening}T00:00:00Z`).getUTCDay(), time: cmd.time, minutes: cmd.minutes },
		...(line ? { line } : {})
	};
}

function openGroup(state: Docs, actor: Actor, cmd: Of<'openGroup'>, now: string, newId: () => string): Result {
	if (!actor.owner) throw new Refused('refused.notOwner');
	const [me, guide, course] = [get<User>(state, `users/${actor.uid}`), get<User>(state, `users/${cmd.guideId}`), get<Course>(state, `courses/${cmd.courseId}`)];
	if (!me) throw new Refused('refused.noUser');
	if (!guide || guide.ageBand !== 'adult') throw new Refused('group.noGuide');
	if (!course) throw new Refused('refused.unknownCourse', { id: cmd.courseId });
	const evenings = eveningsOf(course);
	if (!evenings.length) throw new Refused('group.notWritten');
	const details = detailsOf(cmd, now, 0);

	const id = newId();
	const initials = (course.title.en.match(/\b[A-Za-z]/g) ?? []).join('').toUpperCase().slice(0, 5);
	// Reading is open from the moment of sitting down: the first week, and the section anyone may read.
	const open = new Set([...course.lessons.filter((l) => l.week === 1 && l.id).map((l) => l.id!), ...(course.face?.open ? [course.face.open.split('/')[0]] : [])]);
	const cohort: Cohort = {
		id, courseIds: [course.id], timeZone: LIVE_TIME_ZONE, cardPrefix: initials.length > 1 ? initials : 'BON', nextCardNumber: 1, crews: [], status: 'forming', ages: 'adult',
		opened: [...open].map((l) => `${course.id}/${l}`), guideId: guide.id, seated: [], ...details
	};
	const docs: Result['docs'] = { [at(id)]: cohort };
	for (const [u, role] of guide.id === me.id ? [[me, 'owner'] as const] : [[me, 'owner'] as const, [guide, 'guide'] as const]) {
		docs[memberPath(id, u.id)] = { userId: u.id, name: u.name, role, level: 'apprentice', away: false, active: true } satisfies Member;
		docs[privatePath(id, u.id)] = { userId: u.id, paid: false, pauses: [], calendar: newId() } satisfies MemberPrivate;
		// Last on their list: what they look at now does not change.
		docs[`users/${u.id}`] = { ...u, cohortIds: [...new Set([...(u.cohortIds ?? []), id])] };
	}
	for (const e of evenings) docs[livePath(id, eveningId(e.week))] = { ...eveningAt(details, e.week), id: eveningId(e.week), courseId: course.id, lessonId: e.lessonId, guideId: guide.id, timeZone: LIVE_TIME_ZONE, state: 'planned', marks: [], hands: [], sharers: [] } satisfies LiveSession;
	// Those who waited for this course: marked for the letter, and told in the app when they have an account.
	// A group behind a link is not for everyone who waits.
	for (const w of cmd.door === 'link' ? [] : (cmd.tell ?? []).map((x) => get<Wait>(state, waitPath(x)))) {
		if (!w || w.told || w.courseId !== course.id) continue;
		docs[waitPath(w.id)] = { ...w, told: { cohortId: id, at: now } };
		if (!w.userId) continue;
		const n = newId();
		docs[`users/${w.userId}/notices/${n}`] = { id: n, kind: 'answer', cohortId: id, text: 'notice.groupOpened', vars: { group: details.name }, href: `/g/${id}`, at: now, by: actor.uid } satisfies Notice;
	}
	return { docs, events: [{ cohortId: id, event: event(newId(), actor, 'cohort_created', now) }] };
}

/** When the evening of a week is. The hour stays the same on the wall when the clocks change. */
function eveningAt(g: { startsOn: string; evening: NonNullable<Cohort['evening']> }, week: number): Pick<LiveSession, 'startsLocal' | 'startsAt' | 'minutes'> {
	const startsLocal = `${addDays(g.startsOn, (week - 1) * 7)}T${g.evening.time}`;
	return { startsLocal, startsAt: zonedToUtc(startsLocal, LIVE_TIME_ZONE), minutes: g.evening.minutes };
}

function changeGroup(state: Docs, actor: Actor, cmd: Of<'changeGroup'>, now: string, newId: () => string): Result {
	mustGuide(state, actor, cmd.cohortId);
	const was = get<Cohort>(state, at(cmd.cohortId));
	if (!isGroup(was)) throw new Refused('refused.noCohort');
	const { line: _line, ...rest } = was;
	const details = detailsOf(cmd, now, was.seated.length, weekNow(was, now) > 0 ? was.startsOn : undefined);
	const next: Cohort = { ...rest, ...details };
	const docs: Result['docs'] = { [at(was.id)]: next };
	const moved = next.startsOn !== was.startsOn || next.evening!.time !== was.evening.time || next.evening!.minutes !== was.evening.minutes;
	if (moved) {
		// The evenings still ahead move with it. One the guide cancelled stays cancelled, and one that was moved by hand moves too.
		for (let week = 1; week <= 52; week++) {
			const path = livePath(was.id, eveningId(week));
			const live = get<LiveSession>(state, path);
			if (live?.state === 'planned' && live.startsAt > now) docs[path] = { ...live, ...eveningAt({ startsOn: next.startsOn, evening: next.evening! }, week) };
		}
		// Whoever sits there hears of it.
		if (was.seated.length) {
			const id = newId();
			docs[`cohorts/${was.id}/notices/${id}`] = { id, kind: 'waits', cohortId: was.id, text: 'notice.groupMoved', vars: { group: next.name }, href: `/g/${was.id}`, at: now, by: actor.uid } satisfies Notice;
		}
	}
	Object.assign(docs, seatFreed(was, next, actor, now, newId));
	return { docs, events: [] };
}

// ── Sitting down ────────────────────────────────────────────────────

/** Why someone cannot sit, or null. The page asks before anyone signs in. `key`: they came with a link that works. */
export function seatProblem(c: Group, now: string, key: boolean): string | null {
	if (!key && c.door === 'link') return 'group.onlyLink';
	if (!key && groupState(c, now) === 'closed') return 'group.closed';
	return seatsLeft(c) ? null : 'group.full';
}

function sitDown(state: Docs, actor: Actor, cmd: Of<'sitDown'>, now: string, newId: () => string): Result {
	// First, before reading anything: under 18 waits for UNDER_18_OPEN.
	if (cmd.adult !== true) throw new Refused('join.notYet');
	if (cmd.agree !== true) throw new Refused('join.mustAgree');
	const c = get<Cohort>(state, at(cmd.cohortId));
	if (!isGroup(c)) throw new Refused('group.unknown');
	const me = get<User>(state, `users/${actor.uid}`);
	if (c.ages !== 'adult' || (me && me.ageBand !== 'adult')) throw new Refused('join.notYet');
	const was = get<Member>(state, memberPath(c.id, actor.uid));
	if (was?.active) return { docs: {}, events: [] };
	// Whoever got up may sit again. Whoever was taken out may not.
	if (was && !was.left) throw new Refused('join.removed');

	const invite = cmd.codeHash ? get<Invite>(state, `invites/${cmd.codeHash}`) : null;
	const wrong = !cmd.codeHash ? null : invite?.cohortId === c.id && invite.role === 'member' ? (inviteProblem(invite, now) ?? (invite.email && invite.email !== cmd.email?.trim().toLowerCase() ? 'invite.otherEmail' : null)) : 'invite.unknown';
	const key = !!cmd.codeHash && !wrong;
	const problem = seatProblem(c, now, key);
	const waits = problem === 'group.full' && cmd.line === true;
	// A link that no longer works says so, when it was the only way in.
	if (problem && !waits) throw new Refused(problem === 'group.onlyLink' && wrong ? wrong : problem);

	const name = cmd.name.trim();
	if (!me && (!name || name.length > GROUP.name)) throw new Refused('refused.badName', { max: GROUP.name });
	const user: User = me
		? { ...me, agreedAt: now, ...(cmd.githubLogin ? { githubLogin: cmd.githubLogin } : {}) }
		: {
				id: actor.uid, name, email: cmd.email?.trim().toLowerCase() ?? '', locale: cmd.locale, agreedAt: now,
				// Asked before the first evening. Until then it is no.
				voiceMayBeRecorded: false,
				ageBand: 'adult', cohortIds: [], ...(cmd.githubLogin ? { githubLogin: cmd.githubLogin } : {}), createdAt: now
			};

	if (waits) {
		if (c.waiting?.includes(actor.uid)) return { docs: {}, events: [] };
		return { docs: { [at(c.id)]: { ...c, waiting: [...(c.waiting ?? []), actor.uid] }, [`users/${actor.uid}`]: { ...user, asks: [...new Set([...(user.asks ?? []), c.id])] } }, events: [] };
	}
	if (c.door === 'ask' && !key) {
		const ask = get<GroupAsk>(state, askPath(c.id, actor.uid));
		if (ask?.state === 'new') return { docs: {}, events: [] };
		if (ask?.state === 'no') throw new Refused('group.saidNo');
		const words = cmd.words?.trim() ?? '';
		if (!words) throw new Refused('group.needWords');
		if (words.length > GROUP.words) throw new Refused('group.longLine', { max: GROUP.words });
		const id = newId();
		const docs: Result['docs'] = {
			[`users/${actor.uid}`]: { ...user, asks: [...new Set([...(user.asks ?? []), c.id])] },
			[askPath(c.id, actor.uid)]: { userId: actor.uid, name: user.name, email: user.email, words, letter: cmd.letter, at: now, state: 'new' } satisfies GroupAsk
		};
		if (c.guideId) docs[`users/${c.guideId}/notices/${id}`] = { id, kind: 'waits', cohortId: c.id, text: 'notice.groupAsk', vars: { name: user.name, group: c.name }, href: `/desk?c=${c.id}&show=invite`, at: now, by: actor.uid } satisfies Notice;
		return { docs, events: [] };
	}

	const docs = seat(state, c, user, was, cmd.letter, newId());
	if (key && invite) docs[`invites/${cmd.codeHash}`] = { ...invite, uses: [...invite.uses, { userId: actor.uid, name: user.name, at: now }] };
	return { docs, events: [{ cohortId: c.id, event: event(newId(), actor, 'member_joined', now, { userId: actor.uid }) }] };
}

/** Everything that changes when someone sits. The group they join is the one their pages show. */
function seat(state: Docs, c: Group, user: User, was: Member | null, letter: boolean, code: string): Result['docs'] {
	const { left: _left, letter: _letter, ...kept } = was ?? { level: 'apprentice' as const, away: false };
	const docs: Result['docs'] = {
		[at(c.id)]: { ...outOfLine(c, user.id), seated: [...c.seated.filter((u) => u !== user.id), user.id] },
		[`users/${user.id}`]: { ...withoutAsk(user, c.id), cohortIds: first(user.cohortIds, c.id) },
		[memberPath(c.id, user.id)]: { ...kept, userId: user.id, name: user.name, role: 'member', active: true, ...(letter ? { letter: true } : {}) } as Member,
		[privatePath(c.id, user.id)]: { ...(get<MemberPrivate>(state, privatePath(c.id, user.id)) ?? { userId: user.id, paid: false, pauses: [] }), calendar: code }
	};
	const ask = get<GroupAsk>(state, askPath(c.id, user.id));
	if (ask) docs[askPath(c.id, user.id)] = null;
	return docs;
}

function answerAsk(state: Docs, actor: Actor, cmd: Of<'answerAsk'>, now: string, newId: () => string): Result {
	mustGuide(state, actor, cmd.cohortId);
	const c = get<Cohort>(state, at(cmd.cohortId));
	const ask = get<GroupAsk>(state, askPath(cmd.cohortId, cmd.userId));
	// Someone in the line of a full group asked already: the guide may give them a seat that is free.
	const inLine = isGroup(c) && !!c.waiting?.includes(cmd.userId);
	if (!isGroup(c) || (!ask && !inLine)) throw new Refused('group.noAsk');
	if (ask && ask.state !== 'new' && !inLine) throw new Refused('apply.decided');
	const user = get<User>(state, `users/${cmd.userId}`);
	if (!cmd.accept) {
		if (!ask) throw new Refused('group.noAsk');
		return { docs: { [askPath(c.id, cmd.userId)]: { ...ask, state: 'no', by: actor.uid } }, events: [] };
	}
	if (!user) throw new Refused('group.noAsk');
	if (!seatsLeft(c)) throw new Refused('group.fullGuide');
	const was = get<Member>(state, memberPath(c.id, cmd.userId));
	const id = newId();
	return {
		docs: {
			...seat(state, c, user, was, !!ask?.letter, newId()),
			[`users/${user.id}/notices/${id}`]: { id, kind: 'answer', cohortId: c.id, text: 'notice.groupYes', vars: { group: c.name }, href: `/g/${c.id}`, at: now, by: actor.uid } satisfies Notice
		},
		events: [{ cohortId: c.id, event: event(newId(), actor, 'member_joined', now, { userId: user.id }) }]
	};
}

/** The next evening, on the wall in Jerusalem: for a page that only has the group. */
export function nextEvening(c: Group, now: string): string {
	const today = wallTime(Date.parse(now), LIVE_TIME_ZONE);
	let day = c.startsOn;
	while (`${day}T${c.evening.time}` < today) day = addDays(day, 7);
	return `${day}T${c.evening.time}`;
}

// ── Untrusted input ─────────────────────────────────────────────────

/** `sitDown` is not here: its page builds it, with the address the sign-in proved. */
export function parseGroup(c: Record<string, unknown>, bad: () => never): GroupCommand | null {
	const str = (v: unknown, max: number): string => (typeof v === 'string' && v.length <= max ? v : bad());
	const id = (v: unknown): string => (ID.test(str(v, 128)) ? (v as string) : bad());
	const details = (): Details => ({
		name: str(c.name, 200), firstEvening: str(c.firstEvening, 10), time: str(c.time, 5), minutes: typeof c.minutes === 'number' ? c.minutes : bad(), seats: typeof c.seats === 'number' ? c.seats : bad(),
		door: DOORS.includes(c.door as Door) ? (c.door as Door) : bad(), ...(c.line ? { line: str(c.line, 400) } : {})
	});
	switch (c.type) {
		case 'openGroup':
			return { type: 'openGroup', courseId: /^[a-z0-9-]{1,64}$/.test(str(c.courseId, 64)) ? (c.courseId as string) : bad(), guideId: id(c.guideId), ...details() };
		case 'changeGroup':
			return { type: 'changeGroup', cohortId: id(c.cohortId), ...details() };
		case 'answerAsk':
			return { type: 'answerAsk', cohortId: id(c.cohortId), userId: id(c.userId), accept: typeof c.accept === 'boolean' ? c.accept : bad() };
		case 'takeBackAsk':
		case 'getUp':
		case 'chooseGroup':
			return { type: c.type, cohortId: id(c.cohortId) };
		default:
			return null;
	}
}
