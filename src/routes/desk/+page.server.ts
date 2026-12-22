// The guide desk: people, crews, paid by hand, remove; invites; applications; live sessions
// and their recordings: delete, cut a stretch out, try again, line up an attached file.
// Every change is a Command through the one writer. Removing someone also ends
// every session they have, so they are out at once, everywhere.

import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad, RequestEvent } from './$types';
import { parseCommand, type Command } from '#lib/domain/commands.ts';
import { inviteProblem } from '#lib/domain/doors.ts';
import { makePairs, swapIn, pairRound, roundOn } from '#lib/domain/hall.ts';
import { wallTime } from '#lib/domain/live.ts';
import { livePath } from '#lib/domain/live.ts';
import { readClock, toSession } from '#lib/domain/recording.ts';
import type { Application, Cohort, Course, GroupAsk, Invite, Card, LiveSession, Member, MemberPrivate, OpenNight, Reading, Report, Round, User, Workshop } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import { hashOf, inviteLink, newCode } from '#lib/server/codes.ts';
import { newId } from '#lib/server/commands.ts';
import { afterCommand } from '#lib/server/livekit.ts';
import { afterRecordingCommand } from '#lib/server/recordings.ts';
import { canMakeRecordings, makeRecordingsNow } from '#lib/server/maker.ts';
import { auth, bucket, db } from '#lib/server/firebase.ts';
import { githubAppReady, makeCrewRepo, repoName } from '#lib/server/github-app.ts';
import { replaySamples } from '#lib/server/github-hooks.ts';
import { nextLevel, tallyPath, type Tally } from '#lib/domain/points.ts';
import { workshopsOf } from '#lib/domain/path.ts';
import { lessonIdsOf } from '#lib/domain/workshop.ts';
import { goneQuiet } from '#lib/domain/today.ts';
import { nowOf } from '#lib/server/night.ts';
import { overview } from '#lib/server/desk.ts';
import { asksOf, lineOf } from '#lib/server/groups.ts';
import { toldOf } from '#lib/server/waits.ts';
import { Refused } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';

/** The cohorts this person may guide: all of them for the owner. */
async function guided(locals: App.Locals): Promise<Cohort[]> {
	const actor = locals.actor!;
	if (actor.owner) return (await db.collection('cohorts').get()).docs.map((d) => d.data() as Cohort);
	const out: Cohort[] = [];
	for (const id of locals.user?.cohortIds ?? []) {
		const me = (await db.doc(`cohorts/${id}/members/${actor.uid}`).get()).data() as Member | undefined;
		if (!me?.active || me.role === 'member') continue;
		const cohort = (await db.doc(`cohorts/${id}`).get()).data() as Cohort | undefined;
		if (cohort) out.push(cohort);
	}
	return out;
}

const docs = async <T>(path: string) => (await db.collection(path).get()).docs.map((d) => d.data() as T);

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.actor) redirect(303, '/sign-in?next=/desk');
	const cohorts = await guided(locals);
	if (!cohorts.length && !locals.actor.owner) error(403, translate(locals.locale, 'refused.notGuide'));
	const cohort = cohorts.find((c) => c.id === url.searchParams.get('c')) ?? cohorts[0] ?? null;
	const now = new Date().toISOString();
	const base = {
		requestId: newId(),
		owner: locals.actor.owner,
		uid: locals.actor.uid,
		show: ['invite', 'courses', 'evenings', 'summary', 'print'].find((g) => g === url.searchParams.get('show')) ?? '',
		githubApp: githubAppReady(),
		// Laptop and demo: GitHub's sample events can be sent from the desk.
		samples: locals.stage === 'laptop',
		cohorts: cohorts.map(({ id, name }) => ({ id, name }))
	};
	if (!cohort) return { ...base, cohort: null, overview: null, members: [], others: [], invites: [], asks: [] as GroupAsk[], line: [] as Awaited<ReturnType<typeof lineOf>>, told: { ids: [], emails: [] } as Awaited<ReturnType<typeof toldOf>>, applications: [], lessons: [], workshops: { can: [], run: [] } as Awaited<ReturnType<typeof workshopsFor>>, nights: { list: [], works: [] } as Awaited<ReturnType<typeof nightsFor>>, printable: [] as { id: string; title: string; lessons: { id: string; n: number; title: string }[] }[], works: [] as { link: string; title: string; author: string; on: boolean; chapters: number }[], live: [], ended: [], rounds: [], nextRound: null, reports: [], canMakeRecordings: false };

	const [members, privates, invites, applications, live, taken, rounds, reports, tallyDoc] = await Promise.all([
		docs<Member>(`cohorts/${cohort.id}/members`),
		docs<MemberPrivate>(`cohorts/${cohort.id}/private`),
		db.collection('invites').where('cohortId', '==', cohort.id).get(),
		db.collection('applications').where('status', '==', 'new').limit(50).get(),
		docs<LiveSession>(`cohorts/${cohort.id}/live`),
		Promise.all(cohort.courseIds.map(async (id) => (await db.doc(`courses/${id}`).get()).data() as Course | undefined)),
		docs<Round>(`cohorts/${cohort.id}/rounds`),
		docs<Report>(`cohorts/${cohort.id}/reports`),
		db.doc(tallyPath(cohort.id)).get()
	]);
	const tally = (tallyDoc.data() as Tally | undefined)?.users ?? {};
	rounds.sort((a, b) => b.n - a.n);
	// The owner can add someone already in the network: an adult who agreed to the rules in another cohort.
	const inHere = new Set(members.filter((m) => m.active).map((m) => m.userId));
	const others = locals.actor.owner
		? (await docs<User>('users')).filter((u) => !inHere.has(u.id) && u.ageBand === 'adult' && u.agreedAt).map((u) => ({ id: u.id, name: u.name })).sort((a, b) => a.name.localeCompare(b.name))
		: [];
	// Who has gone quiet (phase 9): no step in seven days, and not away. A step: something they did
	// on the board, a point, a lesson finished, a question asked.
	const weekAgo = new Date(Date.parse(now) - 8 * 86_400_000).toISOString();
	let sayQuiet!: (uids: string[]) => void;
	const reading = Promise.all([
		overview(db, cohort, new Promise<string[]>((r) => (sayQuiet = r)), now),
		db.collection('works').where('cohortId', '==', cohort.id).get(),
		workshopsFor(cohort.id, cohort),
		nightsFor(cohort.id, members)
	]);
	reading.catch(() => {}); // it is awaited below, where a failure is answered
	const [stepEvents, stepPoints, stepQuestions, readings, people] = await Promise.all([
		db.collection(`cohorts/${cohort.id}/events`).where('at', '>=', weekAgo).get(),
		db.collection(`cohorts/${cohort.id}/points`).where('at', '>=', weekAgo).get(),
		db.collection(`cohorts/${cohort.id}/questions`).where('at', '>=', weekAgo).get(),
		docs<Reading>(`cohorts/${cohort.id}/reading`),
		members.length ? db.getAll(...members.map((m) => db.doc(`users/${m.userId}`))) : Promise.resolve([])
	]);
	const last: Record<string, string> = {};
	const stepped = (u: unknown, at: unknown) => typeof u === 'string' && typeof at === 'string' && (!last[u] || at > last[u]) && (last[u] = at);
	for (const d of stepEvents.docs) stepped(d.get('actorId'), d.get('at'));
	for (const d of stepPoints.docs) stepped(d.get('userId'), d.get('at'));
	for (const d of stepQuestions.docs) stepped(d.get('authorId'), d.get('at'));
	for (const r of readings) for (const at of Object.values(r.done ?? {})) stepped(r.userId, at);
	const joined = Object.fromEntries(people.map((d) => [d.id, String(d.get('createdAt') ?? now)]));
	const quiet = goneQuiet(members, last, joined, now).map((u) => ({ userId: u, name: members.find((m) => m.userId === u)?.name ?? '', last: null as string | null }));
	sayQuiet(quiet.map((q) => q.userId));
	const [seen, worksFound, workshops, nights] = await reading;
	const announced = rounds.find((r) => r.state === 'announced');
	const paid = new Set(privates.filter((p) => p.paid).map((p) => p.userId));
	return {
		...base,
		cohort,
		overview: seen,
		members: members
			.filter((m) => m.active)
			.map((m) => ({ ...m, paid: paid.has(m.userId), points: tally[m.userId]?.total ?? 0, raise: m.role === 'member' && nextLevel(m.level, tally[m.userId]).open ? nextLevel(m.level, tally[m.userId]).next : null }))
			.sort((a, b) => a.name.localeCompare(b.name)),
		invites: invites.docs
			.map((d) => d.data() as Invite)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map((i) => ({ ...i, state: inviteProblem(i, now) ?? 'invite.open' })),
		others,
		// Who asks for a seat in this group.
		asks: cohort.door ? await asksOf(db, cohort.id) : [],
		// Who waits for a seat in it, and who waited for its course and should be written to.
		line: await lineOf(db, cohort),
		told: cohort.door ? await toldOf(db, cohort.id) : { ids: [], emails: [] },
		applications: await Promise.all(applications.docs.map((d) => d.data() as Application).sort((a, b) => a.at.localeCompare(b.at)).map(async (a) => ({ ...a, course: a.courseId ? (((await db.doc(`courses/${a.courseId}`).get()).data() as Course | undefined)?.title.he ?? '') : '' }))),
		// Lessons that have a page, for planning a live session.
		// Each member's חיבור in this cohort, published or still a draft (phase 12).
		works: worksFound.docs
			.map((d) => d.data() as Work)
			.sort((a, b) => Number(b.on) - Number(a.on) || a.authorName.localeCompare(b.authorName))
			.map((w) => ({ link: w.link, title: w.title, author: w.authorName, on: w.on, chapters: w.chapters.length })),
		// What can be printed: each course's book, and each published lesson as a handout.
		printable: taken.flatMap((c) => (c ? [{ id: c.id, title: c.title[locals.locale] ?? c.title.he, lessons: c.lessons.filter((l) => l.id).sort((a, b) => a.n - b.n).map((l) => ({ id: l.id!, n: l.n, title: l.title })) }] : [])),
		lessons: taken.flatMap((c) => (c ? c.lessons.filter((l) => l.id).map((l) => ({ courseId: c.id, lessonId: l.id!, title: `${c.title[locals.locale]} · ${l.week}.${l.n} ${l.title}` })) : [])),
		// The draft being changed, and the pairs members see now.
		// Never a report about the one reading: it goes to the other guide, or the owner.
		reports: reports
			.filter((r) => r.about !== locals.actor!.uid)
			.sort((a, b) => (a.state === b.state ? b.at.localeCompare(a.at) : a.state === 'open' ? -1 : 1))
			.slice(0, 50),
		rounds: rounds.filter((r) => r.state === 'draft' || r === announced).slice(0, 2),
		// The next round to plan: after the last announced, and never one already over.
		nextRound: pairRound(cohort.startsOn, Math.max((announced?.n ?? 0) + 1, roundOn(cohort.startsOn, wallTime(Date.now(), cohort.timeZone).slice(0, 10)))),
		// Workshops a guide can open, and those that run.
		workshops,
		nights,
		live: live.filter((l) => l.state !== 'ended').sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
		// Sessions that ended, newest first, with what became of their recordings.
		ended: live
			.filter((l) => l.state === 'ended')
			.sort((a, b) => (b.startedAt ?? '').localeCompare(a.startedAt ?? ''))
			.slice(0, 20)
			.map((l) => {
				const r = l.recording;
				return {
					id: l.id,
					courseId: l.courseId,
					lessonId: l.lessonId,
					startedAt: l.startedAt ?? l.startsAt,
					recording: r ? { state: r.state, source: r.source, seconds: r.seconds, error: r.error ?? '', version: r.version, start: r.segments[0]?.start ?? 0 } : null,
					missed: l.missed?.text ?? ''
				};
			})
,
		// Whether this server makes recordings itself, or someone must run the worker.
		canMakeRecordings: canMakeRecordings()
	};
};

/** Run what a desk form asks, as the signed-in person. */
async function desk(
	event: RequestEvent,
	fields: (f: FormData) => Record<string, unknown>,
	options: { code?: boolean; after?: (cmd: Command) => Promise<void> } = {}
) {
	const form = await event.request.formData();
	const code = options.code ? newCode() : '';
	let command: Command | null = null;
	let makesInvite = false;
	const ran = await act(event.locals, form, () => {
		const cmd = parseCommand(fields(form));
		makesInvite = cmd.type === 'createInvite' || (cmd.type === 'decideApplication' && cmd.accept);
		if (makesInvite && 'codeHash' in cmd) cmd.codeHash = hashOf(code);
		return (command = cmd);
	});
	if (isFailed(ran)) return ran;
	if (command && options.after && !ran.repeated) await options.after(command);
	// A recording to make (again): the server starts on it now, when it can.
	if (command && !ran.repeated && ['processRecording', 'cutRecording', 'alignRecording'].includes((command as Command).type)) makeRecordingsNow();
	// The code is shown once, here, and never stored.
	return { done: true, link: makesInvite && !ran.repeated ? inviteLink(event.url.origin, code) : null };
}

const s = (f: FormData, k: string) => String(f.get(k) ?? '');
const ID = /^[A-Za-z0-9-]{1,128}$/;
const cohortId = (f: FormData) => s(f, 'cohortId');

export const actions: Actions = {
	written: (e) => desk(e, (f) => ({ type: 'forgetWaits', cohortId: cohortId(f), ids: f.getAll('id').map(String) })),
	ask: (e) => desk(e, (f) => ({ type: 'answerAsk', cohortId: cohortId(f), userId: s(f, 'userId'), accept: f.get('accept') === 'yes' })),
	invite: (e) =>
		desk(
			e,
			(f) => ({
				type: 'createInvite',
				cohortId: cohortId(f),
				role: s(f, 'role'),
				email: s(f, 'email').trim(),
				many: f.get('many') === 'yes',
				days: Number(s(f, 'days'))
			}),
			{ code: true }
		),
	revoke: (e) => desk(e, (f) => ({ type: 'revokeInvite', cohortId: cohortId(f), inviteId: s(f, 'inviteId') })),
	add: (e) => desk(e, (f) => ({ type: 'addMember', cohortId: cohortId(f), userId: s(f, 'userId') })),
	remove: (e) =>
		desk(e, (f) => ({ type: 'removeMember', cohortId: cohortId(f), userId: s(f, 'userId') }), {
			// Every session of theirs ends now, on every device.
			after: async (cmd) => {
				if (cmd.type === 'removeMember') await auth.revokeRefreshTokens(cmd.userId);
				await afterCommand(cmd, e.locals.actor!.uid);
			}
		}),
	paid: (e) =>
		desk(e, (f) => ({ type: 'setPaid', cohortId: cohortId(f), userId: s(f, 'userId'), paid: f.get('paid') === 'yes' })),
	crew: (e) => desk(e, (f) => ({ type: 'createCrew', cohortId: cohortId(f), name: s(f, 'name') })),
	level: (e) => desk(e, (f) => ({ type: 'setLevel', cohortId: cohortId(f), userId: s(f, 'userId'), level: s(f, 'level') })),
	// A crew's repository: linked by name, or made from the crew template by the GitHub App.
	repo: async (e) => {
		const f = await e.request.clone().formData();
		let made: { repo: string; notInvited: string[] } | null = null;
		if (f.get('make') === 'yes') {
			try {
				made = await newCrewRepo(e.locals, cohortId(f), s(f, 'crewId'));
			} catch (err) {
				const key = err instanceof Refused ? err.key : 'desk.repoFailed';
				if (!(err instanceof Refused)) console.error(err);
				return fail(err instanceof Refused ? 403 : 502, { error: translate(e.locals.locale, key), key });
			}
		}
		const notInvited = made?.notInvited ?? [];
		const r = await desk(e, (g) => ({ type: 'setCrewRepo', cohortId: cohortId(g), crewId: s(g, 'crewId'), repo: made?.repo ?? s(g, 'repo') }));
		return 'done' in r ? { ...r, notInvited } : r;
	},
	plan: (e) =>
		desk(e, (f) => {
			const [courseId, lessonId] = s(f, 'lesson').split('/');
			return { type: 'planLive', cohortId: cohortId(f), courseId, lessonId, startsLocal: s(f, 'startsLocal'), minutes: Number(s(f, 'minutes')) };
		}),
	night: (e) => desk(e, (f) => ({ type: 'planNight', cohortId: cohortId(f), title: s(f, 'title'), startsLocal: s(f, 'startsLocal'), endsLocal: s(f, 'endsLocal'), keys: f.getAll('keys').map(String) })),
	setNight: (e) => desk(e, (f) => ({ type: 'setNight', cohortId: cohortId(f), nightId: s(f, 'nightId'), to: s(f, 'to') })),
	workshop: (e) =>
		desk(e, (f) => ({ type: 'openWorkshop', cohortId: cohortId(f), key: s(f, 'key'), seats: Number(s(f, 'seats')), minutes: Number(s(f, 'minutes')), evenings: [s(f, 'first'), s(f, 'second')].filter(Boolean) })),
	// Laptop and demo only: play GitHub's sample events, as `npm run webhook:replay` does.
	replayGithub: async ({ locals }) => {
		if (locals.stage !== 'laptop' || !locals.actor || !(await guided(locals)).length) return fail(403, { error: translate(locals.locale, 'refused.notGuide') });
		const ran = await replaySamples(db);
		return { done: true, replayed: ran.length };
	},
	writeMissed: (e) => desk(e, (f) => ({ type: 'writeMissed', cohortId: cohortId(f), liveId: s(f, 'liveId'), text: s(f, 'text') })),
	cancelLive: (e) => desk(e, (f) => ({ type: 'cancelLive', cohortId: cohortId(f), liveId: s(f, 'liveId') })),
	processRecording: (e) => desk(e, (f) => ({ type: 'processRecording', cohortId: cohortId(f), liveId: s(f, 'liveId') })),
	deleteRecording: (e) => desk(e, (f) => ({ type: 'deleteRecording', cohortId: cohortId(f), liveId: s(f, 'liveId') }), { after: (cmd) => afterRecordingCommand(cmd, bucket()) }),
	// Times as the replay shows them, turned into the session's own clock.
	cutRecording: async (e) => {
		const f = await e.request.clone().formData();
		const live = ID.test(s(f, 'liveId')) && ID.test(cohortId(f)) ? ((await db.doc(livePath(cohortId(f), s(f, 'liveId'))).get()).data() as LiveSession | undefined) : undefined;
		const pieces = live?.recording?.pieces ?? [];
		const from = readClock(s(f, 'from'));
		const to = readClock(s(f, 'to'));
		return desk(e, () => ({ type: 'cutRecording', cohortId: cohortId(f), liveId: s(f, 'liveId'), from: from === null ? NaN : toSession(pieces, from), to: to === null ? NaN : toSession(pieces, to) }));
	},
	// "Go live is at 1:30 in the file": the file began 90 seconds before Go live.
	alignRecording: (e) =>
		desk(e, (f) => {
			const at = readClock(s(f, 'at'));
			return { type: 'alignRecording', cohortId: cohortId(f), liveId: s(f, 'liveId'), start: at === null ? NaN : -at };
		}),
	// The pure pairing function proposes; the guide changes it before anyone sees it.
	pairs: async (e) => {
		const f = await e.request.clone().formData();
		const c = cohortId(f);
		const n = Number(s(f, 'n'));
		let groups: string[][] = [];
		if (ID.test(c) && Number.isInteger(n) && n >= 1) {
			const [members, rounds] = await Promise.all([docs<Member>(`cohorts/${c}/members`), docs<Round>(`cohorts/${c}/rounds`)]);
			const people = members.filter((m) => m.active && m.role === 'member');
			const users = await Promise.all(people.map(async (m) => (await db.doc(`users/${m.userId}`).get()).data() as User | undefined));
			const blocked = users.flatMap((u) => (u?.blocked ?? []).map((b) => [u!.id, b] as [string, string]));
			groups = makePairs(
				people.map((m, i) => ({ id: m.userId, away: m.away, hours: users[i]?.hours ?? [] })),
				rounds.filter((r) => r.state === 'announced' && r.n < n).map((r) => r.groups.map((g) => g.memberIds)),
				{ seed: Date.now() % 2 ** 31, blocked }
			);
		}
		return desk(e, () => ({ type: 'planPairs', cohortId: c, n, groups }));
	},
	answerReport: (e) => desk(e, (f) => ({ type: 'answerReport', cohortId: cohortId(f), reportId: s(f, 'reportId'), answer: s(f, 'answer') })),
	// A swap is a new plan for the same round, so the same checks apply (members only, no blocks).
	swapPartners: async (e) => {
		const f = await e.request.clone().formData();
		const c = cohortId(f);
		const n = Number(s(f, 'n'));
		let groups: string[][] = [];
		if (ID.test(c) && Number.isInteger(n) && n >= 1) {
			const round = (await db.doc(`cohorts/${c}/rounds/r${n}`).get()).data() as Round | undefined;
			groups = swapIn(round?.groups.map((g) => g.memberIds) ?? [], s(f, 'a'), s(f, 'b'));
		}
		return desk(e, () => ({ type: 'planPairs', cohortId: c, n, groups }));
	},
	announcePairs: (e) => desk(e, (f) => ({ type: 'announcePairs', cohortId: cohortId(f), n: Number(s(f, 'n')) })),
	assign: (e) =>
		desk(e, (f) => ({
			type: 'assignCrew',
			cohortId: cohortId(f),
			userId: s(f, 'userId'),
			crewId: s(f, 'crewId') || null
		})),
	decide: (e) =>
		desk(
			e,
			(f) => ({
				type: 'decideApplication',
				cohortId: cohortId(f),
				applicationId: s(f, 'applicationId'),
				accept: f.get('accept') === 'yes'
			}),
			{ code: true }
		)
};

/** Make a crew's repository with the GitHub App, for a guide of that cohort. */
async function newCrewRepo(locals: App.Locals, cohortId: string, crewId: string) {
	if (!githubAppReady() || !locals.actor || !ID.test(cohortId)) throw new Refused('refused.badInput');
	const [c, m] = await db.getAll(db.doc(`cohorts/${cohortId}`), db.doc(`cohorts/${cohortId}/members/${locals.actor.uid}`));
	const cohort = c.data() as Cohort | undefined;
	const me = m.data() as Member | undefined;
	if (!cohort || !(locals.actor.owner || (me?.active && me.role !== 'member'))) throw new Refused('refused.notGuide');
	const crew = cohort.crews.find((x) => x.id === crewId);
	if (!crew) throw new Refused('refused.notFound');
	if (crew.repo) return { repo: crew.repo, notInvited: [] };
	const users = crew.memberIds.length ? await db.getAll(...crew.memberIds.map((id) => db.doc(`users/${id}`))) : [];
	const logins = users.map((u) => (u.data() as User | undefined)?.githubLogin).filter((l): l is string => !!l);
	return makeCrewRepo(repoName(cohort.name, crew.name), logins);
}

/** Open nights: those planned or on, and the finished works one could hold. */
async function nightsFor(c: string, members: Member[]) {
	const [nights, shipped] = await Promise.all([docs<OpenNight>(`cohorts/${c}/nights`), db.collection(`cohorts/${c}/cards`).where('stage', '==', 'shipped').get()]);
	const name = (u?: string) => members.find((m) => m.userId === u && m.active)?.name ?? '';
	const cards = shipped.docs.map((d) => d.data() as Card).filter((x) => name(x.ownerId)).sort((a, b) => b.movedAt.localeCompare(a.movedAt));
	return {
		list: nights.sort((a, b) => b.startsAt.localeCompare(a.startsAt)).slice(0, 10).map((n) => ({ id: n.id, link: n.link, title: n.title, startsAt: n.startsAt, state: nowOf(n), yes: n.works.filter((w) => w.state === 'yes').length, of: n.works.length, lines: Object.values(n.lines ?? {}).reduce((a, b) => a + b, 0), wait: [...new Set(n.works.filter((w) => w.state === 'asked').map((w) => name(w.uid)))].filter(Boolean) })),
		works: cards.map((x) => ({ key: x.key, title: x.title, name: name(x.ownerId) }))
	};
}

/** For the workshop evenings part of the desk: what can be opened, and what is open. */
async function workshopsFor(c: string, cohort: Cohort) {
	const [courses, runs] = await Promise.all([
		cohort.courseIds.length ? db.getAll(...cohort.courseIds.map((id) => db.doc(`courses/${id}`))) : [],
		docs<Workshop>(`cohorts/${c}/workshops`)
	]);
	const all = courses.flatMap((d) => {
		const course = d.data() as Course | undefined;
		return course ? workshopsOf(course).map((w) => ({ key: `${course.id}/${w.id}`, title: w.title, course: course.title.he, seats: w.seats ?? 6, written: lessonIdsOf(course, w).length > 0 })) : [];
	});
	return {
		can: all.filter((w) => w.written),
		run: runs.filter((r) => r.state !== 'done').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => ({ id: r.id, key: r.key, title: all.find((w) => w.key === r.key)?.title ?? r.key, people: r.memberIds.length, seats: r.seats }))
	};
}
