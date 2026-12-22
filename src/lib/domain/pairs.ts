// The pair (phase 16, atlas/COMPETITIVE.md): what the two said after a portion, kept with the
// lesson, and their fixed weekly time. Only the pair's own members write either; guides read
// the lines on the page. Pure.

import { Refused } from './types.ts';
import type { Member, Pair, PairLine } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';

export const PAIR = { line: 4000 };
export const pairPath = (c: string, pairId: string) => `cohorts/${c}/pairs/${pairId}`;
export const pairLinePath = (c: string, lessonId: string, blockId: string, pairId: string) => `cohorts/${c}/pairLines/${lessonId}_${blockId}_${pairId}`;

export type PairCommand =
	| { type: 'writePairLine'; cohortId: string; courseId: string; lessonId: string; blockId: string; pairId: string; text: string }
	| { type: 'setPairTime'; cohortId: string; pairId: string; day: number | null; time: string };
export const PAIR_TYPES = new Set<string>(['writePairLine', 'setPairTime']);

export function pairNeeds(cmd: PairCommand, actor: Actor): string[] {
	const base = [`cohorts/${cmd.cohortId}/members/${actor.uid}`, pairPath(cmd.cohortId, cmd.pairId)];
	return cmd.type === 'writePairLine' ? [...base, pairLinePath(cmd.cohortId, cmd.lessonId, cmd.blockId, cmd.pairId)] : base;
}

export function applyPair(state: Docs, actor: Actor, cmd: PairCommand, now: string): Result {
	const pair = state[pairPath(cmd.cohortId, cmd.pairId)] as Pair | null;
	const me = state[`cohorts/${cmd.cohortId}/members/${actor.uid}`] as Member | null;
	if (!pair) throw new Refused('refused.notFound');
	if (!me?.active || !pair.memberIds.includes(actor.uid)) throw new Refused('refused.notYours');
	const nothing: Result = { docs: {}, events: [] };
	switch (cmd.type) {
		case 'writePairLine': {
			const path = pairLinePath(cmd.cohortId, cmd.lessonId, cmd.blockId, cmd.pairId);
			const text = cmd.text.trim();
			if (text.length > PAIR.line) throw new Refused('refused.tooLong');
			const had = state[path] as PairLine | null;
			if (!text) return had ? { docs: { [path]: null }, events: [] } : nothing;
			if (had?.text === text) return nothing;
			const line: PairLine = { id: `${cmd.lessonId}_${cmd.blockId}_${cmd.pairId}`, cohortId: cmd.cohortId, courseId: cmd.courseId, lessonId: cmd.lessonId, blockId: cmd.blockId, pairId: cmd.pairId, memberIds: pair.memberIds, text, by: actor.uid, at: now };
			return { docs: { [path]: line }, events: [] };
		}
		case 'setPairTime': {
			const { weekly: _, ...rest } = pair;
			const next: Pair = cmd.day === null ? rest : { ...rest, weekly: { day: cmd.day, time: cmd.time } };
			return { docs: { [pairPath(cmd.cohortId, cmd.pairId)]: next }, events: [] };
		}
	}
}

export function parsePair(c: Record<string, unknown>, bad: () => never): PairCommand | null {
	if (!PAIR_TYPES.has(String(c.type))) return null;
	const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(v) ? v : bad());
	const slug = (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 64 ? v : bad());
	if (c.type === 'writePairLine') {
		return { type: 'writePairLine', cohortId: id(c.cohortId), courseId: slug(c.courseId), lessonId: slug(c.lessonId), blockId: slug(c.blockId), pairId: id(c.pairId), text: typeof c.text === 'string' && c.text.length <= PAIR.line * 2 ? c.text : bad() };
	}
	const day = c.day === null ? null : Number.isInteger(c.day) && (c.day as number) >= 0 && (c.day as number) <= 6 ? (c.day as number) : bad();
	const time = day === null ? '' : typeof c.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(c.time) ? c.time : bad();
	return { type: 'setPairTime', cohortId: id(c.cohortId), pairId: id(c.pairId), day, time };
}

/** A member's pair on a date: the one running, or the next one announced (as the Hall shows it). */
export const pairOn = (pairs: Pair[], uid: string, date: string) =>
	pairs.filter((p) => p.memberIds.includes(uid) && p.to >= date).sort((a, b) => a.from.localeCompare(b.from))[0] ?? null;
