// Waiting for a group (atlas/ONBOARDING.md, step 3): someone who wants a course that has no group for
// them yet leaves an address and good hours, with no account. Whoever opens the group sees them, and
// writes to them. Their record is erased once that is done, or when they ask. Pure.
//
// `keyHash` never comes from a browser as it is: the server makes the code, keeps it in that browser's
// cookie, and stores its hash. It is how someone with no account takes their own waiting back.

import { Refused } from './types.ts';
import type { Hours, Rate, User, Wait } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID, mustGuide } from './doors.ts';
import { HOURS } from './hall.ts';

export type WaitCommand =
	| { type: 'waitFor'; courseId: string; email: string; days: number[]; hours: Hours[]; keyHash: string }
	| { type: 'stopWaiting'; waitId: string; keyHash?: string }
	/** They were written to: nothing more is kept. */
	| { type: 'forgetWaits'; cohortId: string; ids: string[] };
type Of<T extends WaitCommand['type']> = Extract<WaitCommand, { type: T }>;

export const WAIT_TYPES = new Set<string>(['waitFor', 'stopWaiting', 'forgetWaits']);
/** How many times one visitor may write in a day, and how many can be told at once. */
export const WAIT = { aDay: 10, atOnce: 200 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY_MS = 86_400_000;

export const waitPath = (id: string) => `waits/${id}`;
/** Someone with an account waits once for a course: saying it again changes the hours. */
export const waitIdOf = (courseId: string, uid: string) => `${courseId}-${uid}`;
const ratePath = (uid: string) => `rates/${uid}-waits`;
const isVisitor = (uid: string) => uid.startsWith('visitor-');
const get = <T>(state: Docs, path: string): T | null => (state[path] as T | null | undefined) ?? null;

export function waitNeeds(cmd: WaitCommand, actor: Actor): string[] {
	switch (cmd.type) {
		case 'waitFor':
			return isVisitor(actor.uid) ? [`courses/${cmd.courseId}`, ratePath(actor.uid)] : [`courses/${cmd.courseId}`, `users/${actor.uid}`, waitPath(waitIdOf(cmd.courseId, actor.uid))];
		case 'stopWaiting':
			return [waitPath(cmd.waitId)];
		case 'forgetWaits':
			return [`cohorts/${cmd.cohortId}/members/${actor.uid}`, ...cmd.ids.map(waitPath)];
	}
}

export function applyWait(state: Docs, actor: Actor, cmd: WaitCommand, now: string, newId: () => string): Result {
	switch (cmd.type) {
		case 'waitFor':
			return waitFor(state, actor, cmd, now, newId);
		case 'stopWaiting': {
			const w = get<Wait>(state, waitPath(cmd.waitId));
			if (!w) return { docs: {}, events: [] };
			if (w.userId ? w.userId !== actor.uid : !cmd.keyHash || w.keyHash !== cmd.keyHash) throw new Refused('wait.notYours');
			return { docs: { [waitPath(w.id)]: null }, events: [] };
		}
		case 'forgetWaits': {
			mustGuide(state, actor, cmd.cohortId);
			const docs: Result['docs'] = {};
			// Only those this group was opened to: nobody else's list is touched.
			for (const id of cmd.ids) if (get<Wait>(state, waitPath(id))?.told?.cohortId === cmd.cohortId) docs[waitPath(id)] = null;
			return { docs, events: [] };
		}
	}
}

function waitFor(state: Docs, actor: Actor, cmd: Of<'waitFor'>, now: string, newId: () => string): Result {
	const docs: Result['docs'] = {};
	const visitor = isVisitor(actor.uid);
	if (visitor) {
		const rate = get<Rate>(state, ratePath(actor.uid));
		const today = rate !== null && Date.parse(now) - Date.parse(rate.windowStart) < DAY_MS;
		if (today && rate.count >= WAIT.aDay) throw new Refused('apply.tooMany');
		docs[ratePath(actor.uid)] = today ? { windowStart: rate.windowStart, count: rate.count + 1 } : { windowStart: now, count: 1 };
	}
	if (!get(state, `courses/${cmd.courseId}`)) throw new Refused('refused.unknownCourse', { id: cmd.courseId });
	const me = visitor ? null : get<User>(state, `users/${actor.uid}`);
	const email = (me?.email || cmd.email).trim().toLowerCase();
	if (!EMAIL.test(email) || email.length > 200) throw new Refused('refused.badEmail');
	const id = me ? waitIdOf(cmd.courseId, me.id) : newId();
	docs[waitPath(id)] = {
		id, courseId: cmd.courseId, email, days: [...new Set(cmd.days)].sort(), hours: HOURS.filter((h) => cmd.hours.includes(h)), at: get<Wait>(state, waitPath(id))?.at ?? now,
		...(me ? { userId: me.id, name: me.name } : { keyHash: cmd.keyHash })
	} satisfies Wait;
	return { docs, events: [] };
}

// ── For the guide ───────────────────────────────────────────────────

/** What suits most of those who wait: the days and hours at least half of them said. Nothing said counts for none. */
export function suits(waits: Pick<Wait, 'days' | 'hours'>[]): { days: number[]; hours: Hours[] } {
	const half = <T>(all: readonly T[], said: (w: Pick<Wait, 'days' | 'hours'>) => readonly T[]) => {
		const who = waits.filter((w) => said(w).length);
		return all.map((x) => ({ x, n: who.filter((w) => said(w).includes(x)).length })).filter((a) => a.n && a.n * 2 >= who.length).sort((a, b) => b.n - a.n).map((a) => a.x);
	};
	return { days: half([0, 1, 2, 3, 4, 5, 6], (w) => w.days).slice(0, 3), hours: half(HOURS, (w) => w.hours).slice(0, 2) };
}
/** One person, however many times they wrote: the latest counts. */
export const oncePer = (waits: Wait[]): Wait[] => [...new Map([...waits].sort((a, b) => a.at.localeCompare(b.at)).map((w) => [w.email, w])).values()];

// ── Untrusted input ─────────────────────────────────────────────────

/** `waitFor` is not here: its page builds it, with the key of the browser it came from. */
export function parseWait(c: Record<string, unknown>, bad: () => never): WaitCommand | null {
	if (c.type === 'forgetWaits') {
		const ids = c.ids;
		if (!Array.isArray(ids) || ids.length > WAIT.atOnce || typeof c.cohortId !== 'string' || !ID.test(c.cohortId)) return bad();
		return { type: 'forgetWaits', cohortId: c.cohortId, ids: ids.map((x) => (typeof x === 'string' && ID.test(x) ? x : bad())) };
	}
	return null;
}
