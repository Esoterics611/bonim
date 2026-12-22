// The hall: partners, rooms and talk. Pure: no Svelte, Firebase or network code; time and ids come in.

import { Refused } from './types.ts';
import type { Cohort, Hand, Hidden, Hours, LiveSession, Member, Message, Pair, Question, Report, Round, Table, UsualHours, User } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';
import { livePath, wallTime } from './live.ts';
import { isGuide } from './page.ts';

/** Times of day someone can usually meet. Empty: not said, which matches anyone. */
export const HOURS: readonly Hours[] = ['morning', 'afternoon', 'evening', 'night'];

export interface PairPerson {
	id: string;
	/** Paused: they go in a three, so a partner can help them back in. */
	away: boolean;
	hours: Hours[];
}

/** What a grouping costs: a repeat far more than different hours, a block more than anything. */
const COST = { blocked: 1_000_000, pausedTogether: 10_000, repeat: 100, hours: 3 };

const key = (a: string, b: string) => (a < b ? `${a}+${b}` : `${b}+${a}`);

/** A small seeded generator, so the same seed gives the same pairs. */
function random(seed: number) {
	let s = seed >>> 0 || 1;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * Partners for the next two weeks. Avoids anyone they have been with before, then prefers
 * people who can meet at the same hours. With an odd number one group is a three, and
 * each person who paused joins a pair as its third. `history`: the groups of earlier rounds.
 */
export function makePairs(people: PairPerson[], history: string[][][], o: { seed: number; blocked?: [string, string][]; tries?: number }): string[][] {
	if (people.length < 2) return people.length ? [[people[0].id]] : [];
	const met = new Map<string, number>();
	for (const g of history.flat()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) met.set(key(g[i], g[j]), (met.get(key(g[i], g[j])) ?? 0) + 1);
	const blocked = new Set((o.blocked ?? []).map(([a, b]) => key(a, b)));
	const by = new Map(people.map((p) => [p.id, p]));

	const pairCost = (a: string, b: string) => {
		const x = by.get(a)!;
		const y = by.get(b)!;
		const k = key(a, b);
		const apart = x.hours.length && y.hours.length && !x.hours.some((h) => y.hours.includes(h));
		return (blocked.has(k) ? COST.blocked : 0) + (met.get(k) ?? 0) * COST.repeat + (apart ? COST.hours : 0) + (x.away && y.away ? COST.pausedTogether : 0);
	};
	const groupCost = (g: string[]) => {
		let c = 0;
		for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) c += pairCost(g[i], g[j]);
		return c;
	};

	// The sizes: pairs of those here (one three if odd), and each who paused added to a pair.
	const here = people.filter((p) => !p.away).length;
	const sizes = here >= 2 ? Array.from({ length: Math.floor(here / 2) }, (_, i) => (i === 0 && here % 2 ? 3 : 2)) : [here];
	for (let a = people.length - here, i = sizes.length - 1; a > 0; a--) {
		sizes[i]++;
		i = i > 0 ? i - 1 : sizes.length - 1;
	}

	const next = random(o.seed);
	let best: string[][] = [];
	let bestCost = Infinity;
	for (let attempt = 0; attempt < (o.tries ?? 80); attempt++) {
		const order = people.map((p) => p.id);
		for (let i = order.length - 1; i > 0; i--) {
			const j = Math.floor(next() * (i + 1));
			[order[i], order[j]] = [order[j], order[i]];
		}
		let at = 0;
		const groups = sizes.map((n) => order.slice(at, (at += n)));
		const costs = groups.map(groupCost);
		// Swap two people between groups while it helps.
		for (let better = true; better; ) {
			better = false;
			for (let g = 0; g < groups.length; g++)
				for (let h = g + 1; h < groups.length; h++)
					for (let i = 0; i < groups[g].length; i++)
						for (let j = 0; j < groups[h].length; j++) {
							const a = [...groups[g]];
							const b = [...groups[h]];
							[a[i], b[j]] = [b[j], a[i]];
							const ca = groupCost(a);
							const cb = groupCost(b);
							if (ca + cb < costs[g] + costs[h]) {
								groups[g] = a;
								groups[h] = b;
								costs[g] = ca;
								costs[h] = cb;
								better = true;
							}
						}
		}
		const total = costs.reduce((s, c) => s + c, 0);
		if (total < bestCost) {
			best = groups.map((g) => [...g]);
			bestCost = total;
		}
		if (bestCost === 0) break;
	}
	return best;
}

const DAY = 86_400_000;
const day = (date: string, add: number) => new Date(Date.parse(`${date}T00:00:00Z`) + add * DAY).toISOString().slice(0, 10);

/** The guide changes a draft before announcing it: a and b trade places. */
export function swapIn(groups: string[][], a: string, b: string): string[][] {
	return groups.map((g) => g.map((id) => (id === a ? b : id === b ? a : id)));
}

/** Round n of partners: two weeks, counted from the cohort's first day. */
export function pairRound(startsOn: string, n: number): { n: number; from: string; to: string } {
	const from = day(startsOn, (n - 1) * 14);
	return { n, from, to: day(from, 13) };
}

/** The round a date falls in: 1 before and in the first two weeks, then one more every two weeks. */
export function roundOn(startsOn: string, date: string): number {
	const days = Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${startsOn}T00:00:00Z`)) / 86_400_000);
	return Math.max(1, Math.floor(days / 14) + 1);
}

// ── Safer rooms ─────────────────────────────────────────────────────

export interface InRoom {
	uid: string;
	role: Member['role'];
}

/**
 * Whether these people may be in one room now (IN_YOUR_CORNER.md, Safer rooms). 18 and over:
 * always. Under 18: only at the hall's hours, and never one adult alone with one member.
 */
export function roomSafe(cohort: Cohort, people: InRoom[], now: string): { ok: true } | { ok: false; why: string } {
	if (cohort.ages !== 'under18') return { ok: true };
	const hours = cohort.hallHours ?? { from: '16:00', to: '21:30' };
	const time = wallTime(Date.parse(now), cohort.timeZone).slice(11);
	if (time < hours.from || time > hours.to) return { ok: false, why: 'refused.hallClosed' };
	const adults = people.filter((p) => p.role !== 'member').length;
	const members = people.length - adults;
	if (adults === 1 && members === 1) return { ok: false, why: 'refused.aloneWithOne' };
	return { ok: true };
}

/** Tables and rooms of the hall: a crew's, the quiet one, open ones anyone starts, a guide's office hours, a pair's. */
export const TABLE = /^(quiet|open-[a-z0-9]{4,12}|crew-[A-Za-z0-9-]{1,64}|pair-[A-Za-z0-9-]{1,64}|office-[A-Za-z0-9-]{1,128}|ev-[A-Za-z0-9-]{1,128}\.[0-9]{1,4}-[0-9]{1,2}|try-[a-z0-9-]{1,64}\.[a-z0-9-]{1,64}\.[a-z0-9-]{1,64})$/;

/** Twos, in the order given; one left over makes a three. One person alone has no pair. */
export function eveningPairs(who: string[]): Record<string, string[]> {
	const groups: string[][] = [];
	for (let i = 0; i + 1 < who.length; i += 2) groups.push(who.slice(i, i + 2));
	if (who.length % 2 && groups.length) groups.at(-1)!.push(who.at(-1)!);
	return Object.fromEntries(groups.map((g, i) => [String(i), g]));
}
/** Where one person sits then, and with whom. */
export const eveningTable = (live: Pick<LiveSession, 'id' | 'groups' | 'pairRound'>, uid: string) => {
	const at = Object.entries(live.groups ?? {}).find(([, g]) => g.includes(uid));
	return at ? { room: `ev-${live.id}.${live.pairRound ?? 0}-${at[0]}`, partners: at[1].filter((u) => u !== uid) } : null;
};

/** The table at a stop: whoever does the same try can sit side by side. */
export const tryTable = (tryKey: string) => `try-${tryKey.replaceAll('/', '.')}`;
export const tryOfTable = (room: string) => (room.startsWith('try-') ? room.slice(4).replaceAll('.', '/') : null);
/** The stop's table for the page of a try, or none. */
export const tableAt = (where: string) => {
	const m = /^\/path\/([a-z0-9-]{1,64}\/[a-z0-9-]{1,64}\/[a-z0-9-]{1,64})$/.exec(where);
	return m ? tryTable(m[1]) : null;
};
/** A hand is up for an hour. */
export const HAND_MS = 3_600_000;
export const handUp = (h: Hand, now: number) => now - Date.parse(h.at) < HAND_MS;
/** The LiveKit room of a table. Live sessions' rooms start with live_, never with hall_. */
/** One more hour of the week with someone in. Null: this hour was counted already. */
export function countHour(was: UsualHours | null, local: string): UsualHours | null {
	const last = local.slice(0, 13);
	if (was?.last === last) return null;
	const at = `${new Date(`${local.slice(0, 10)}T00:00:00Z`).getUTCDay()}-${Number(local.slice(11, 13))}`;
	return { since: was?.since ?? local.slice(0, 10), last, n: { ...was?.n, [at]: (was?.n[at] ?? 0) + 1 } };
}
/** From what hour people are usually in: said only after two weeks of counts, and only when there is such an hour. */
export function usuallyFrom(h: UsualHours | null | undefined, today: string): number | null {
	if (!h || Date.parse(today) - Date.parse(h.since) < 14 * 86_400_000) return null;
	const by = Array.from({ length: 24 }, (_, hour) => [0, 1, 2, 3, 4, 5, 6].reduce((n, d) => n + (h.n[`${d}-${hour}`] ?? 0), 0));
	const top = Math.max(...by);
	if (top < 4) return null;
	let at = by.indexOf(top);
	while (at > 0 && by[at - 1] >= top / 2) at--;
	return at;
}

export const hallRoomName = (cohortId: string, room: string) => `hall_${cohortId}_${room}`;

export interface RoomAt {
	cohort: Cohort;
	me: Member | null;
	/** For a pair room: that pair, if it is there. */
	pair: Pair | null;
	/** For office hours: that table, if it is open. */
	office: Table | null;
	/** For a pair's table in a workshop evening: that evening. */
	evening?: LiveSession | null;
	/** Who is in the room now. */
	inside: InRoom[];
}

/**
 * Whether `actor` may enter this room now, and with a microphone. Crews and pairs are their own,
 * and guides may come in (the door says so). The server asks this each time a token is made.
 */
export function hallRoom(room: string, at: RoomAt, actor: Actor, now: string): { mic: boolean } {
	if (!TABLE.test(room)) throw new Refused('refused.badInput');
	const guide = isGuide(at.me, actor);
	if (!guide && !at.me?.active) throw new Refused('refused.notInCohort');
	const [kind, ...rest] = room.split('-');
	const id = rest.join('-');
	if (kind === 'crew') {
		if (!at.cohort.crews.some((c) => c.id === id)) throw new Refused('refused.notFound');
		if (!guide && at.me?.crewId !== id && !at.me?.seats?.includes(id)) throw new Refused('refused.notYourRoom');
	}
	if (kind === 'pair') {
		if (!at.pair || at.pair.id !== id) throw new Refused('refused.notFound');
		if (!guide && !at.pair.memberIds.includes(actor.uid)) throw new Refused('refused.notYourRoom');
	}
	if (kind === 'ev') {
		// Open while the pairs are out: this round's rooms only, until the clock ends.
		const e = at.evening;
		const [liveId, place] = id.split('.');
		const [round, n] = place.split('-');
		const who = e?.id === liveId && e.state === 'live' && e.tables && Number(round) === e.pairRound && !(e.tablesUntil && Date.parse(e.tablesUntil) <= Date.parse(now)) ? e.groups?.[n] : undefined;
		if (!who) throw new Refused('refused.tableClosed');
		// Still seated in the workshop, not only named when the pairs were made.
		if (!guide && !(who.includes(actor.uid) && at.cohort.crews.some((c) => c.workshopId === e!.workshopId && c.memberIds.includes(actor.uid)))) throw new Refused('refused.notYourRoom');
	}
	if (kind === 'try' && !at.cohort.courseIds.includes(room.slice(4).split('.')[0])) throw new Refused('refused.notFound');
	if (kind === 'office' && (!at.office || at.office.guideId !== id || !(Date.parse(at.office.until) > Date.parse(now)))) throw new Refused('refused.tableClosed');
	const safe = roomSafe(at.cohort, [...at.inside.filter((p) => p.uid !== actor.uid), { uid: actor.uid, role: at.me?.role ?? 'owner' }], now);
	if (!safe.ok) throw new Refused(safe.why);
	return { mic: room !== 'quiet' };
}

/** Files sent in talk: by type and size. Pictures go through the picture pipeline instead. */
export const FILE_MAX_BYTES = 10_000_000;
export const FILE_TYPES = ['pdf', 'txt', 'md', 'csv', 'json', 'zip', 'py', 'js', 'ts', 'html', 'css', 'sql', 'ipynb', 'yml', 'yaml', 'sh'];
export const fileType = (name: string) => {
	const ext = /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1]?.toLowerCase() ?? '';
	return FILE_TYPES.includes(ext) ? ext : null;
};

// ── Commands ─────────────────────────────────────────────────────────

export type HallCommand =
	| { type: 'planPairs'; cohortId: string; n: number; groups: string[][] }
	| { type: 'announcePairs'; cohortId: string; n: number }
	| { type: 'setHours'; hours: Hours[] }
	| { type: 'block'; userId: string }
	| { type: 'unblock'; userId: string }
	| { type: 'report'; cohortId: string; kind: Report['kind']; ref: string; why: string }
	| { type: 'answerReport'; cohortId: string; reportId: string; answer: string }
	| { type: 'hideMessage'; cohortId: string; channelId: string; messageId: string }
	| { type: 'openOfficeHours'; cohortId: string; until: string }
	| { type: 'closeOfficeHours'; cohortId: string }
	/** From any page: the guide should come. */
	| { type: 'callGuide'; cohortId: string; where: string; text?: string }
	| { type: 'dropHand'; cohortId: string }
	/** A guide is on the way to someone's table. */
	| { type: 'comeTo'; cohortId: string; userId: string }
	/** A workshop evening opened to the cohort's listeners, or closed again. */
	| { type: 'openEvening'; cohortId: string; liveId: string; on: boolean }
	| { type: 'sendToTables'; cohortId: string; liveId: string; on: boolean; minutes?: number; to?: 'pairs' | 'crews'; among?: string[] };

export const HALL_TYPES = new Set<string>(['planPairs', 'announcePairs', 'setHours', 'block', 'unblock', 'report', 'answerReport', 'hideMessage', 'openOfficeHours', 'closeOfficeHours', 'callGuide', 'dropHand', 'comeTo', 'openEvening', 'sendToTables']);
export const HALL_LIMITS = { why: 1000, answer: 2000, officeHours: 12 * 3600 * 1000, rounds: 100, group: 4, line: 120 };

/** Channels of a cohort: everyone, a crew, a pair, and each member with the guides. */
export const CHANNEL = /^(cohort|crew-[A-Za-z0-9-]{1,64}|pair-[A-Za-z0-9-]{1,64}|guides-[A-Za-z0-9-]{1,128})$/;

const cohortPath = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;
const roundPath = (c: string, n: number) => `cohorts/${c}/rounds/r${n}`;
const messagePath = (c: string, channel: string, id: string) => `cohorts/${c}/channels/${channel}/messages/${id}`;
const hiddenPath = (c: string, channel: string, id: string) => `cohorts/${c}/hidden/${channel}_${id}`;
export const handPath = (c: string, uid: string) => `cohorts/${c}/hands/${uid}`;
const officePath = (c: string, uid: string) => `cohorts/${c}/tables/office-${uid}`;

function reportTarget(cmd: Extract<HallCommand, { type: 'report' }>): string | null {
	if (cmd.kind === 'message') {
		const [channel, id] = cmd.ref.split('/');
		return messagePath(cmd.cohortId, channel, id);
	}
	if (cmd.kind === 'question') return `cohorts/${cmd.cohortId}/questions/${cmd.ref}`;
	if (cmd.kind === 'person') return memberPath(cmd.cohortId, cmd.ref);
	return null;
}

export function hallNeeds(cmd: HallCommand, actor: Actor): string[] {
	if (cmd.type === 'setHours' || cmd.type === 'unblock') return [`users/${actor.uid}`];
	if (cmd.type === 'block') return [`users/${actor.uid}`, `users/${cmd.userId}`];
	const base = [cohortPath(cmd.cohortId), memberPath(cmd.cohortId, actor.uid)];
	switch (cmd.type) {
		case 'planPairs':
		{
			const people = [...new Set(cmd.groups.flat())].filter((id) => id !== actor.uid);
			return [...base, roundPath(cmd.cohortId, cmd.n), ...people.map((id) => memberPath(cmd.cohortId, id)), ...people.map((id) => `users/${id}`)];
		}
		case 'announcePairs':
			return [...base, roundPath(cmd.cohortId, cmd.n)];
		case 'report': {
			const target = reportTarget(cmd);
			return target && target !== base[1] ? [...base, target] : base;
		}
		case 'answerReport':
			return [...base, `cohorts/${cmd.cohortId}/reports/${cmd.reportId}`];
		case 'hideMessage':
			return [...base, messagePath(cmd.cohortId, cmd.channelId, cmd.messageId), hiddenPath(cmd.cohortId, cmd.channelId, cmd.messageId)];
		case 'openOfficeHours':
		case 'closeOfficeHours':
			return [...base, officePath(cmd.cohortId, actor.uid)];
		case 'callGuide':
		case 'dropHand':
			return [...base, handPath(cmd.cohortId, actor.uid)];
		case 'comeTo':
			return [...base, handPath(cmd.cohortId, cmd.userId), `users/${actor.uid}`];
		case 'openEvening':
		case 'sendToTables':
			return [...base, livePath(cmd.cohortId, cmd.liveId)];
	}
}

export function applyHall(state: Docs, actor: Actor, cmd: HallCommand, now: string, newId: () => string): Result {
	const nothing: Result = { docs: {}, events: [] };
	if (cmd.type === 'setHours' || cmd.type === 'block' || cmd.type === 'unblock') {
		const path = `users/${actor.uid}`;
		const user = state[path] as User | null;
		if (!user) throw new Refused('refused.noUser');
		if (cmd.type === 'setHours') return { docs: { [path]: { ...user, hours: HOURS.filter((h) => cmd.hours.includes(h)) } }, events: [] };
		if (cmd.userId === actor.uid) throw new Refused('refused.badInput');
		// Only someone you share a cohort with: a block is not a way to learn who has an account.
		const other = cmd.type === 'block' ? (state[`users/${cmd.userId}`] as User | null) : null;
		if (cmd.type === 'block' && !other?.cohortIds?.some((c) => user.cohortIds?.includes(c))) throw new Refused('refused.notFound');
		const blocked = (user.blocked ?? []).filter((id) => id !== cmd.userId);
		return { docs: { [path]: { ...user, blocked: cmd.type === 'block' ? [...blocked, cmd.userId] : blocked } }, events: [] };
	}

	const cohort = state[cohortPath(cmd.cohortId)] as Cohort | null;
	if (!cohort) throw new Refused('refused.noCohort');
	const me = (state[memberPath(cmd.cohortId, actor.uid)] as Member | null) ?? null;
	const guide = () => {
		if (!isGuide(me, actor)) throw new Refused('refused.notGuide');
	};
	const read = <T>(path: string): T => {
		const doc = state[path] as T | null | undefined;
		if (!doc) throw new Refused('refused.notFound');
		return doc;
	};

	switch (cmd.type) {
		case 'planPairs': {
			guide();
			const path = roundPath(cmd.cohortId, cmd.n);
			if ((state[path] as Round | null)?.state === 'announced') throw new Refused('refused.pairsAnnounced');
			const everyone = cmd.groups.flat();
			if (new Set(everyone).size !== everyone.length) throw new Refused('refused.badInput');
			for (const id of everyone) {
				const m = id === actor.uid ? me : (state[memberPath(cmd.cohortId, id)] as Member | null);
				if (!m?.active) throw new Refused('refused.notInCohort');
				if (m.role !== 'member') throw new Refused('refused.onlyMembersPair');
			}
			const blocks = (id: string) => (state[`users/${id}`] as User | null)?.blocked ?? [];
			for (const g of cmd.groups) {
				if (g.some((a) => g.some((b) => blocks(a).includes(b)))) throw new Refused('refused.blockedPair');
			}
			const round: Round = { id: `r${cmd.n}`, ...pairRound(cohort.startsOn, cmd.n), state: 'draft', groups: cmd.groups.map((memberIds) => ({ memberIds })) };
			return { docs: { [path]: round }, events: [] };
		}
		case 'announcePairs': {
			guide();
			const path = roundPath(cmd.cohortId, cmd.n);
			const round = read<Round>(path);
			if (round.state === 'announced') throw new Refused('refused.pairsAnnounced');
			const docs: Result['docs'] = { [path]: { ...round, state: 'announced' } };
			round.groups.forEach(({ memberIds }, i) => {
				const id = `r${round.n}-${i}`;
				docs[`cohorts/${cmd.cohortId}/pairs/${id}`] = { id, n: round.n, memberIds, from: round.from, to: round.to };
			});
			return { docs, events: [] };
		}
		case 'report': {
			if (!me?.active && !isGuide(me, actor)) throw new Refused('refused.notInCohort');
			const target = reportTarget(cmd);
			let about: string | undefined;
			let kept: string | undefined;
			if (cmd.kind === 'message' || cmd.kind === 'question') {
				const said = read<Message | Question>(target!);
				about = said.authorId;
				kept = said.body;
			} else if (cmd.kind === 'room' && cmd.ref.startsWith('office-')) {
				// Office hours are the guide's own table: a report about them never reaches them.
				about = cmd.ref.slice('office-'.length);
			} else if (cmd.kind === 'person') {
				about = (target === memberPath(cmd.cohortId, actor.uid) ? me : read<Member>(target!))?.userId ?? cmd.ref;
			}
			const id = newId();
			const report: Report = { id, by: actor.uid, kind: cmd.kind, ref: cmd.ref, ...(about ? { about } : {}), ...(kept !== undefined ? { kept } : {}), why: cmd.why, at: now, state: 'open' };
			return { docs: { [`cohorts/${cmd.cohortId}/reports/${id}`]: report }, events: [] };
		}
		case 'answerReport': {
			guide();
			const path = `cohorts/${cmd.cohortId}/reports/${cmd.reportId}`;
			const report = read<Report>(path);
			if (report.about === actor.uid) throw new Refused('refused.aboutYou');
			return { docs: { [path]: { ...report, state: 'answered', answer: cmd.answer, answeredBy: actor.uid, answeredAt: now } }, events: [] };
		}
		case 'hideMessage': {
			guide();
			const path = messagePath(cmd.cohortId, cmd.channelId, cmd.messageId);
			const message = read<Message>(path);
			if (message.hiddenBy) return nothing;
			const { files: _f, ...rest } = message;
			const hidden: Hidden = { channelId: cmd.channelId, message, paths: (message.files ?? []).map((f) => f.path), by: actor.uid, at: now };
			return {
				docs: { [path]: { ...rest, body: '', hiddenBy: actor.uid, hiddenAt: now }, [hiddenPath(cmd.cohortId, cmd.channelId, cmd.messageId)]: hidden },
				events: [{ cohortId: cmd.cohortId, event: { id: newId(), actorId: actor.uid, type: 'messageHidden', refs: { userId: message.authorId }, at: now } }]
			};
		}
		case 'openOfficeHours': {
			guide();
			const until = Date.parse(cmd.until);
			if (!(until > Date.parse(now)) || until - Date.parse(now) > HALL_LIMITS.officeHours) throw new Refused('refused.badInput');
			const table: Table = { id: `office-${actor.uid}`, kind: 'office', guideId: actor.uid, until: new Date(until).toISOString() };
			return { docs: { [officePath(cmd.cohortId, actor.uid)]: table }, events: [] };
		}
		case 'closeOfficeHours':
			guide();
			return state[officePath(cmd.cohortId, actor.uid)] ? { docs: { [officePath(cmd.cohortId, actor.uid)]: null }, events: [] } : nothing;
		case 'callGuide': {
			const me = state[memberPath(cmd.cohortId, actor.uid)] as Member | null;
			if (!me?.active || me.role !== 'member') throw new Refused('refused.notInCohort');
			const text = cmd.text?.trim().slice(0, HALL_LIMITS.line);
			const hand: Hand = { userId: actor.uid, name: me.name, at: now, where: cmd.where, room: tableAt(cmd.where) ?? `open-${newId().toLowerCase().slice(0, 10)}`, ...(text ? { text } : {}) };
			return { docs: { [handPath(cmd.cohortId, actor.uid)]: hand }, events: [] };
		}
		case 'dropHand':
			return state[handPath(cmd.cohortId, actor.uid)] ? { docs: { [handPath(cmd.cohortId, actor.uid)]: null }, events: [] } : nothing;
		case 'comeTo': {
			guide();
			const path = handPath(cmd.cohortId, cmd.userId);
			const hand = state[path] as Hand | null;
			if (!hand || !handUp(hand, Date.parse(now))) throw new Refused('refused.handDown');
			const name = (state[memberPath(cmd.cohortId, actor.uid)] as Member | null)?.name ?? (state[`users/${actor.uid}`] as User | null)?.name ?? '';
			return { docs: { [path]: { ...hand, coming: { by: actor.uid, name } } }, events: [] };
		}
		case 'openEvening': {
			guide();
			const path = livePath(cmd.cohortId, cmd.liveId);
			const live = read<LiveSession>(path);
			// Under 18, an evening is its team's only.
			if (!live.workshopId || live.state === 'ended' || (cmd.on && cohort.ages === 'under18')) throw new Refused('refused.badInput');
			return { docs: { [path]: { ...live, open: cmd.on } }, events: [] };
		}
		case 'sendToTables': {
			guide();
			const path = livePath(cmd.cohortId, cmd.liveId);
			const live = read<LiveSession>(path);
			if (live.state !== 'live') throw new Refused('refused.liveNotStarted');
			const { tablesTo: _to, tablesUntil: _until, groups: _groups, ...rest } = live;
			if (!cmd.on) return live.tables ? { docs: { [path]: { ...rest, tables: false } }, events: [] } : nothing;
			// To pairs or crews, with a clock when the guide gave minutes: everyone comes back when it ends.
			const until = cmd.minutes ? new Date(Date.parse(now) + cmd.minutes * 60_000).toISOString() : undefined;
			// A workshop's pairs are made of who came tonight, not of the fortnight's partners: they may not be in it.
			const team = live.workshopId ? (cohort.crews.find((x) => x.workshopId === live.workshopId)?.memberIds ?? []) : [];
			const groups = cmd.to === 'pairs' && live.workshopId ? eveningPairs([...new Set(cmd.among ?? [])].filter((u) => team.includes(u))) : null;
			return { docs: { [path]: { ...rest, tables: true, tablesTo: cmd.to ?? 'crews', ...(groups ? { groups, pairRound: (live.pairRound ?? 0) + 1 } : {}), ...(until ? { tablesUntil: until } : {}) } }, events: [] };
		}
	}
}

export function parseHall(c: Record<string, unknown>, bad: () => never): HallCommand | null {
	if (!HALL_TYPES.has(String(c.type))) return null;
	const id = (v: unknown) => (typeof v === 'string' && ID.test(v) ? v : bad());
	const text = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v.trim() : bad());
	const n = (v: unknown) => (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= HALL_LIMITS.rounds ? (v as number) : bad());
	switch (c.type) {
		case 'setHours': {
			if (!Array.isArray(c.hours) || c.hours.length > HOURS.length || !c.hours.every((h) => HOURS.includes(h as Hours))) bad();
			return { type: 'setHours', hours: c.hours as Hours[] };
		}
		case 'block':
		case 'unblock':
			return { type: c.type, userId: id(c.userId) };
	}
	const cohortId = id(c.cohortId);
	switch (c.type) {
		case 'planPairs': {
			const groups = c.groups;
			if (!Array.isArray(groups) || groups.length < 1 || groups.length > 60) bad();
			for (const g of groups) if (!Array.isArray(g) || g.length < 1 || g.length > HALL_LIMITS.group) bad();
			return { type: 'planPairs', cohortId, n: n(c.n), groups: (groups as unknown[][]).map((g) => g.map(id)) };
		}
		case 'announcePairs':
			return { type: 'announcePairs', cohortId, n: n(c.n) };
		case 'report': {
			const kind = ['message', 'question', 'room', 'person'].includes(c.kind as string) ? (c.kind as Report['kind']) : bad();
			const ref = typeof c.ref === 'string' ? c.ref : bad();
			const [channel, messageId, more] = ref.split('/');
			if (kind === 'message' ? !(CHANNEL.test(channel) && ID.test(messageId ?? '') && more === undefined) : !ID.test(ref)) bad();
			return { type: 'report', cohortId, kind, ref, why: text(c.why ?? '', HALL_LIMITS.why) };
		}
		case 'answerReport':
			return { type: 'answerReport', cohortId, reportId: id(c.reportId), answer: text(c.answer, HALL_LIMITS.answer) || bad() };
		case 'hideMessage':
			return { type: 'hideMessage', cohortId, channelId: typeof c.channelId === 'string' && CHANNEL.test(c.channelId) ? c.channelId : bad(), messageId: id(c.messageId) };
		case 'openOfficeHours':
			return { type: 'openOfficeHours', cohortId, until: typeof c.until === 'string' && !Number.isNaN(Date.parse(c.until)) ? c.until : bad() };
		case 'closeOfficeHours':
			return { type: 'closeOfficeHours', cohortId };
		case 'callGuide':
			return { type: 'callGuide', cohortId, where: typeof c.where === 'string' && /^\/[^\s]{0,199}$/.test(c.where) ? c.where : bad(), ...(typeof c.text === 'string' ? { text: c.text.slice(0, HALL_LIMITS.line) } : {}) };
		case 'dropHand':
			return { type: 'dropHand', cohortId };
		case 'comeTo':
			return { type: 'comeTo', cohortId, userId: id(c.userId) };
		case 'openEvening':
			return { type: 'openEvening', cohortId, liveId: id(c.liveId), on: typeof c.on === 'boolean' ? c.on : bad() };
		case 'sendToTables':
			return {
				type: 'sendToTables',
				cohortId,
				liveId: id(c.liveId),
				on: typeof c.on === 'boolean' ? c.on : bad(),
				...(c.minutes === undefined ? {} : { minutes: Number.isInteger(c.minutes) && (c.minutes as number) >= 1 && (c.minutes as number) <= 30 ? (c.minutes as number) : bad() }),
				...(c.among === undefined ? {} : { among: Array.isArray(c.among) && c.among.length <= 40 ? c.among.map(id) : bad() }),
				...(c.to === undefined ? {} : { to: c.to === 'pairs' || c.to === 'crews' ? c.to : bad() })
			};
	}
	return bad();
}
