// An open night (phase 24, atlas/PATH.md 6.12): guests walk along finished works, each there by its
// maker's own yes. A guest has no account: the server speaks for them, after its own checks, and
// a guest's command is never read from /api/command. Adults only, as supporters are. Pure.

import { Refused } from './types.ts';
import type { Card, Cohort, Member, NightLine, Notice, OpenNight } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { CARD_KEY, cardPath } from './board.ts';
import { zonedToUtc } from './live.ts';
import { isGuide } from './page.ts';

/** Lines: a pace and a number for each guest, a wider one for an address (a whole room may share it), and room for each work. */
export const NIGHT = { works: 24, title: 80, name: 40, line: 300, hours: 8, paceMs: 1500, perGuest: 15, perAddress: 200, perWork: 100, ringMs: 180_000 };
export const nightPath = (c: string, id: string) => `cohorts/${c}/nights/${id}`;
export const linePath = (c: string, id: string, line: string) => `${nightPath(c, id)}/lines/${line}`;
const limitPath = (c: string, id: string, address: string) => `${nightPath(c, id)}/limits/${address}`;

/** Open to guests now: opened by the guide, and its hour has not passed. */
export const nightOn = (n: Pick<OpenNight, 'state' | 'endsAt'>, now: string) => n.state === 'open' && n.endsAt > now;

export type NightCommand =
	| { type: 'planNight'; cohortId: string; title: string; startsLocal: string; endsLocal: string; keys: string[] }
	/** The maker's answer for their work, and which of their answers guests may hear. */
	| { type: 'answerNight'; cohortId: string; nightId: string; key: string; yes: boolean; q: number | null }
	| { type: 'setNight'; cohortId: string; nightId: string; to: 'open' | 'done' }
	| { type: 'answerLine'; cohortId: string; nightId: string; lineId: string; text: string }
	| { type: 'hideLine'; cohortId: string; nightId: string; lineId: string };
/** From a guest, made by the server only. */
export type GuestCommand = { type: 'leaveLine'; cohortId: string; nightId: string; key: string; name: string; text: string; ask: boolean; address: string };
export const NIGHT_TYPES = new Set<string>(['planNight', 'answerNight', 'setNight', 'answerLine', 'hideLine', 'leaveLine']);

export function nightNeeds(cmd: NightCommand | GuestCommand, actor: Actor, read?: Docs): string[] {
	const c = cmd.cohortId;
	if (cmd.type === 'leaveLine') {
		// Asked again with the night in hand: is the work still finished, and its maker still here?
		const uid = (read?.[nightPath(c, cmd.nightId)] as OpenNight | null | undefined)?.works.find((w) => w.key === cmd.key)?.uid;
		return [nightPath(c, cmd.nightId), limitPath(c, cmd.nightId, cmd.address), limitPath(c, cmd.nightId, actor.uid), ...(uid ? [cardPath(c, cmd.key), `cohorts/${c}/members/${uid}`] : [])];
	}
	const base = [`cohorts/${c}`, `cohorts/${c}/members/${actor.uid}`];
	if (cmd.type === 'planNight') return [...base, ...cmd.keys.map((k) => cardPath(c, k))];
	return [...base, nightPath(c, cmd.nightId), ...(cmd.type === 'answerNight' ? [cardPath(c, cmd.key)] : []), ...('lineId' in cmd ? [linePath(c, cmd.nightId, cmd.lineId)] : [])];
}

export function applyNight(state: Docs, actor: Actor, cmd: NightCommand | GuestCommand, now: string, newId: () => string): Result {
	const c = cmd.cohortId;
	const one = (path: string, doc: object | null, more: Result['docs'] = {}): Result => ({ docs: { [path]: doc, ...more }, events: [] });
	const notice = (uid: string, text: string, href: string, vars: Record<string, string> = {}): Result['docs'] => {
		const id = newId();
		return { [`users/${uid}/notices/${id}`]: { id, kind: 'waits', cohortId: c, text, vars, href, at: now, by: actor.uid } satisfies Notice };
	};

	if (cmd.type === 'leaveLine') {
		const night = state[nightPath(c, cmd.nightId)] as OpenNight | null;
		const work = night?.works.find((w) => w.key === cmd.key && w.state === 'yes');
		const card = state[cardPath(c, cmd.key)] as Card | null;
		const maker = work && (state[`cohorts/${c}/members/${work.uid}`] as Member | null);
		if (!night || !work || !nightOn(night, now) || card?.stage !== 'shipped' || card.ownerId !== work.uid || !maker?.active) throw new Refused('refused.nightClosed');
		const [name, text] = [cmd.name.trim(), cmd.text.trim()];
		if (!name || name.length > NIGHT.name) throw new Refused('refused.badName', { max: NIGHT.name });
		if (!text) throw new Refused('refused.emptyText');
		if (text.length > NIGHT.line) throw new Refused('refused.tooLong', { max: NIGHT.line });
		const hour = (who: string, max: number, pace: number) => {
			const was = state[limitPath(c, night.id, who)] as { from: string; n: number; last: string } | null;
			const same = !!was && Date.parse(now) - Date.parse(was.from) < 3_600_000;
			if (was && Date.parse(now) - Date.parse(was.last) < pace) throw new Refused('refused.nightSlow');
			if (same && was.n >= max) throw new Refused('refused.nightFull');
			return { [limitPath(c, night.id, who)]: { from: same ? was.from : now, n: same ? was.n + 1 : 1, last: now } };
		};
		const limits = { ...hour(actor.uid, NIGHT.perGuest, NIGHT.paceMs), ...hour(cmd.address, NIGHT.perAddress, 0) };
		const count = night.lines?.[cmd.key] ?? 0;
		if (count >= NIGHT.perWork) throw new Refused('refused.nightWorkFull');
		const line: NightLine = { id: newId(), key: cmd.key, name, text, ask: cmd.ask, at: now, guest: actor.uid };
		// A question reaches its maker's phone, not more than once in three minutes; a line waits on the page.
		const rings = cmd.ask && Date.parse(now) - Date.parse(night.rang?.[work.uid] ?? '1970-01-01') >= NIGHT.ringMs;
		return one(linePath(c, night.id, line.id), line, {
			...limits,
			[nightPath(c, night.id)]: { ...night, lines: { ...night.lines, [cmd.key]: count + 1 }, ...(rings ? { rang: { ...night.rang, [work.uid]: now } } : {}) },
			...(rings ? notice(work.uid, 'notice.nightAsk', `/night/${night.link}#w-${cmd.key}`) : {})
		});
	}

	const cohort = state[`cohorts/${c}`] as Cohort | null;
	const me = state[`cohorts/${c}/members/${actor.uid}`] as Member | null;
	if (!cohort) throw new Refused('refused.noCohort');
	const guide = isGuide(me, actor);
	const mustGuide = () => {
		if (!guide) throw new Refused('refused.notGuide');
	};
	if (cmd.type === 'planNight') {
		mustGuide();
		// Guests are strangers: not where members are under 18 (atlas/IN_YOUR_CORNER.md).
		if (cohort.ages === 'under18') throw new Refused('refused.nightAdults');
		const [startsAt, endsAt] = [cmd.startsLocal, cmd.endsLocal].map((x) => zonedToUtc(x, cohort.timeZone));
		if (!(endsAt > startsAt) || !(endsAt > now) || Date.parse(endsAt) - Date.parse(startsAt) > NIGHT.hours * 3_600_000) throw new Refused('refused.badDate');
		const title = cmd.title.trim();
		if (!title || title.length > NIGHT.title) throw new Refused('refused.badName', { max: NIGHT.title });
		const cards = [...new Set(cmd.keys)].map((k) => state[cardPath(c, k)] as Card | null);
		if (!cards.length || cards.length > NIGHT.works || cards.some((x) => !x?.ownerId || x.stage !== 'shipped')) throw new Refused('refused.nightWorks');
		const night: OpenNight = { id: newId(), link: newId(), title, guideId: actor.uid, startsAt, endsAt, state: 'planned', works: cards.map((x) => ({ key: x!.key, uid: x!.ownerId!, state: 'asked', q: null })), createdAt: now };
		const asked = Object.assign({}, ...[...new Set(night.works.map((w) => w.uid))].map((u) => notice(u, 'notice.nightYes', '/made#night', { title })));
		return one(nightPath(c, night.id), night, asked);
	}

	const path = nightPath(c, cmd.nightId);
	const night = state[path] as OpenNight | null;
	if (!night) throw new Refused('refused.notFound');
	switch (cmd.type) {
		case 'answerNight': {
			if (!me?.active) throw new Refused('refused.notInCohort');
			const work = night.works.find((w) => w.key === cmd.key && w.uid === actor.uid);
			const card = state[cardPath(c, cmd.key)] as Card | null;
			if (!work || card?.ownerId !== actor.uid) throw new Refused('refused.notYourCard');
			if (night.state === 'done') throw new Refused('refused.nightClosed');
			if (cmd.yes && cmd.q !== null && !card.explanation?.answers?.[cmd.q]) throw new Refused('refused.noAnswer');
			return one(path, { ...night, works: night.works.map((w) => (w === work ? { ...w, state: cmd.yes ? 'yes' : 'no', q: cmd.yes ? cmd.q : null } : w)) });
		}
		case 'setNight':
			mustGuide();
			if (night.state === cmd.to) return { docs: {}, events: [] };
			if (night.state === 'done') throw new Refused('refused.nightClosed');
			if (cmd.to === 'open' && (night.endsAt <= now || !night.works.some((w) => w.state === 'yes'))) throw new Refused('refused.nightNoYes');
			return one(path, { ...night, state: cmd.to });
		case 'answerLine':
		case 'hideLine': {
			const at = linePath(c, night.id, cmd.lineId);
			const line = state[at] as NightLine | null;
			const maker = !!me?.active && !!line && night.works.some((w) => w.key === line.key && w.uid === actor.uid);
			if (!line) throw new Refused('refused.notFound');
			if (!guide && !maker) throw new Refused('refused.notYourCard');
			// Whoever made the work may also take a line down from beside it.
			if (cmd.type === 'hideLine') return line.hidden ? { docs: {}, events: [] } : one(at, { ...line, hidden: true }, { [path]: { ...night, lines: { ...night.lines, [line.key]: Math.max(0, (night.lines?.[line.key] ?? 0) - 1) } } });
			if (!maker) throw new Refused('refused.notYourCard');
			const text = cmd.text.trim();
			if (!text || text.length > NIGHT.line) throw new Refused('refused.tooLong', { max: NIGHT.line });
			return one(at, { ...line, answer: { text, at: now } });
		}
	}
}

/** `leaveLine` is not here: nobody signed in sends it, and no browser does. */
export function parseNight(x: Record<string, unknown>, bad: () => never): NightCommand | null {
	if (!NIGHT_TYPES.has(String(x.type)) || x.type === 'leaveLine') return null;
	const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(v) ? v : bad());
	const key = (v: unknown) => (typeof v === 'string' && CARD_KEY.test(v) ? v : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const local = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? v : bad());
	const cohortId = id(x.cohortId);
	switch (x.type) {
		case 'planNight':
			return { type: 'planNight', cohortId, title: str(x.title, 200), startsLocal: local(x.startsLocal), endsLocal: local(x.endsLocal), keys: Array.isArray(x.keys) && x.keys.length <= NIGHT.works ? x.keys.map(key) : bad() };
		case 'answerNight':
			return { type: 'answerNight', cohortId, nightId: id(x.nightId), key: key(x.key), yes: typeof x.yes === 'boolean' ? x.yes : bad(), q: x.q === null || x.q === undefined ? null : Number.isInteger(x.q) && (x.q as number) >= 0 && (x.q as number) <= 9 ? (x.q as number) : bad() };
		case 'setNight':
			return { type: 'setNight', cohortId, nightId: id(x.nightId), to: x.to === 'open' || x.to === 'done' ? x.to : bad() };
		case 'answerLine':
			return { type: 'answerLine', cohortId, nightId: id(x.nightId), lineId: id(x.lineId), text: str(x.text, 1000) };
		default:
			return { type: 'hideLine', cohortId, nightId: id(x.nightId), lineId: id(x.lineId) };
	}
}
