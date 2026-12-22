// A voice left at a stop (phase 22, atlas/PATH.md 6.7 and 11): an explanation its speaker chose to
// leave for whoever comes after. Heard only by someone who has said their own sentence there: of
// this cohort, or of a later one that takes the course when the speaker said so. Taken down at once. Pure.

import { Refused } from './types.ts';
import type { Card, Cohort, Member, Notice, Reading, User, Voice } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { cardPath, CARD_KEY } from './board.ts';
import { isGuide, lessonDocPaths, lessonIn } from './page.ts';
import { triesOf } from './path.ts';

export const voicePath = (c: string, id: string) => `cohorts/${c}/voices/${id}`;
/** One voice for each answer: leaving it again changes who may hear it. */
export const voiceId = (key: string, q: number) => `${key}-${q}`;

export type VoiceCommand =
	| { type: 'leaveVoice'; cohortId: string; key: string; q: number; keep: Voice['keep'] }
	| { type: 'removeVoice'; cohortId: string; id: string }
	/** "זה עזר לי". `from` is the listener's own cohort. */
	| { type: 'thankVoice'; cohortId: string; id: string; from: string };
export const VOICE_TYPES = new Set<string>(['leaveVoice', 'removeVoice', 'thankVoice']);

export function voiceNeeds(cmd: VoiceCommand, actor: Actor, read?: Docs): string[] {
	const c = cmd.cohortId;
	if (cmd.type === 'removeVoice') return [`cohorts/${c}/members/${actor.uid}`, voicePath(c, cmd.id)];
	if (cmd.type === 'thankVoice') return [voicePath(c, cmd.id), `cohorts/${cmd.from}`, `cohorts/${cmd.from}/members/${actor.uid}`, `cohorts/${cmd.from}/reading/${actor.uid}`];
	const lessonId = (read?.[cardPath(c, cmd.key)] as Card | null | undefined)?.lessonId;
	return [`cohorts/${c}`, `users/${actor.uid}`, `cohorts/${c}/members/${actor.uid}`, cardPath(c, cmd.key), voicePath(c, voiceId(cmd.key, cmd.q)), ...(lessonId ? lessonDocPaths(...(lessonId.split('/') as [string, string])) : [])];
}

/** Whether a voice reaches this listener: who they are, in the cohort they listen from. */
export function mayHear(v: Voice, cohortId: string, from: Pick<Cohort, 'id' | 'courseIds' | 'startsOn'>, me: Pick<Member, 'active' | 'userId'> | null | undefined, reading: Pick<Reading, 'tries'> | null | undefined): boolean {
	if (!me?.active) return false;
	if (v.userId === me.userId) return true;
	if (cohortId !== from.id && !(v.keep === 'course' && from.startsOn > v.since && from.courseIds.includes(v.stop.split('/')[0]))) return false;
	return !!reading?.tries?.[v.stop]?.said;
}

export function applyVoice(state: Docs, actor: Actor, cmd: VoiceCommand, now: string, newId: () => string): Result {
	const c = cmd.cohortId;
	if (cmd.type === 'thankVoice') {
		const path = voicePath(c, cmd.id);
		const v = state[path] as Voice | null;
		const from = state[`cohorts/${cmd.from}`] as Cohort | null;
		const me = state[`cohorts/${cmd.from}/members/${actor.uid}`] as Member | null;
		if (!v || !from || !mayHear(v, c, from, me, state[`cohorts/${cmd.from}/reading/${actor.uid}`] as Reading | null)) throw new Refused('refused.notFound');
		if (v.userId === actor.uid || v.thanks.includes(actor.uid)) return { docs: {}, events: [] };
		// The speaker hears that it helped, not whom.
		const id = newId();
		const notice: Notice = { id, kind: 'answer', cohortId: c, text: 'notice.voiceHelped', vars: {}, href: `/made/${v.cardKey}?c=${c}`, at: now, by: '' };
		return { docs: { [path]: { ...v, thanks: [...v.thanks, actor.uid] }, [`users/${v.userId}/notices/${id}`]: notice }, events: [] };
	}
	const me = state[`cohorts/${c}/members/${actor.uid}`] as Member | null;
	if (cmd.type === 'removeVoice') {
		// Its speaker, even after leaving the cohort; and a guide, when something must come down.
		const v = state[voicePath(c, cmd.id)] as Voice | null;
		if (!v) return { docs: {}, events: [] };
		if (v.userId !== actor.uid && !isGuide(me, actor)) throw new Refused('refused.notFound');
		return { docs: { [voicePath(c, cmd.id)]: null }, events: [] };
	}
	if (!me?.active) throw new Refused('refused.notInCohort');
	const card = state[cardPath(c, cmd.key)] as Card | null;
	if (!card || card.ownerId !== actor.uid) throw new Refused('refused.notYourCard');
	const answer = card.explanation?.answers?.[cmd.q];
	const question = card.explanation?.questions[cmd.q]?.text;
	if (!answer || !question) throw new Refused('refused.noAnswer');
	const lesson = card.lessonId ? lessonIn(state, ...(card.lessonId.split('/') as [string, string])) : null;
	const stop = lesson ? triesOf(lesson).at(-1) : undefined;
	if (!stop) throw new Refused('refused.noStop');
	// Under 18, a voice never leaves the cohort.
	if (cmd.keep === 'course' && (state[`users/${actor.uid}`] as User | null)?.ageBand !== 'adult') throw new Refused('refused.voiceCohortOnly');
	const id = voiceId(cmd.key, cmd.q);
	const was = state[voicePath(c, id)] as Voice | null;
	const same = was?.audioPath === answer.audioPath;
	return { docs: { [voicePath(c, id)]: { id, userId: actor.uid, cardKey: cmd.key, stop: stop.key, question, audioPath: answer.audioPath, at: same ? was!.at : now, keep: cmd.keep, since: (state[`cohorts/${c}`] as Cohort).startsOn, thanks: same ? was!.thanks : [] } satisfies Voice }, events: [] };
}

export function parseVoice(c: Record<string, unknown>, bad: () => never): VoiceCommand | null {
	if (!VOICE_TYPES.has(String(c.type))) return null;
	const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(v) ? v : bad());
	const cohortId = id(c.cohortId);
	if (c.type === 'removeVoice') return { type: 'removeVoice', cohortId, id: id(c.id) };
	if (c.type === 'thankVoice') return { type: 'thankVoice', cohortId, id: id(c.id), from: id(c.from) };
	return {
		type: 'leaveVoice',
		cohortId,
		key: typeof c.key === 'string' && CARD_KEY.test(c.key) ? c.key : bad(),
		q: Number.isInteger(c.q) && (c.q as number) >= 0 && (c.q as number) <= 9 ? (c.q as number) : bad(),
		keep: c.keep === 'cohort' || c.keep === 'course' ? c.keep : bad()
	};
}
