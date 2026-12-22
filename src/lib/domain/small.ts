// A small work in a lesson, on the way to a workshop's work: written here, read by my partner, and
// explained to them in answer to one question of theirs. Between the two of us: no marks, no guide
// needed, and it can be skipped. It is a card of my crew like any other thing I make. Pure.

import { Refused } from './types.ts';
import type { Card, Cohort, Course, Member, PathChoice, Reading } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { BOARD_LIMITS, CARD_KEY, cardPath, shipTitle } from './board.ts';
import { isGuide, isLessonOpen, lessonDocPaths, lessonIn } from './page.ts';
import { pathPath, smallLessons, triesOf } from './path.ts';

export type SmallCommand =
	/** My words. With `handIn` they go to `reader`, my partner. */
	| { type: 'writeSmall'; cohortId: string; courseId: string; lessonId: string; md: string; handIn: boolean; reader?: string }
	| { type: 'skipSmall'; cohortId: string; courseId: string; lessonId: string }
	/** The reader's: what holds, and the one question to answer aloud. */
	| { type: 'readSmall'; cohortId: string; key: string; works: string; question: string }
	/** The reader heard: it is explained, or one more round with a line. */
	| { type: 'hearSmall'; cohortId: string; key: string; passed: boolean; why: string };
export const SMALL_TYPES = new Set<string>(['writeSmall', 'skipSmall', 'readSmall', 'hearSmall']);
export const SKIPPED = 'skipped';

const lessonKey = (x: { courseId: string; lessonId: string }) => `${x.courseId}/${x.lessonId}`;

export function smallNeeds(cmd: SmallCommand, actor: Actor, read?: Docs): string[] {
	const c = cmd.cohortId;
	const base = [`cohorts/${c}`, `cohorts/${c}/members/${actor.uid}`];
	if (cmd.type === 'readSmall' || cmd.type === 'hearSmall') return [...base, cardPath(c, cmd.key)];
	const mine = pathPath(c, actor.uid);
	const key = (read?.[mine] as PathChoice | null | undefined)?.small?.[lessonKey(cmd)];
	return [...base, mine, `courses/${cmd.courseId}`, ...(key && key !== SKIPPED ? [cardPath(c, key)] : []), ...(cmd.type === 'writeSmall' ? [...lessonDocPaths(cmd.courseId, cmd.lessonId), `cohorts/${c}/reading/${actor.uid}`, ...(cmd.reader ? [`cohorts/${c}/members/${cmd.reader}`] : [])] : [])];
}

export function applySmall(state: Docs, actor: Actor, cmd: SmallCommand, now: string): Result {
	const c = cmd.cohortId;
	const cohort = state[`cohorts/${c}`] as Cohort | null;
	const me = state[`cohorts/${c}/members/${actor.uid}`] as Member | null;
	if (!cohort) throw new Refused('refused.noCohort');

	if (cmd.type === 'readSmall' || cmd.type === 'hearSmall') {
		const path = cardPath(c, cmd.key);
		const card = state[path] as Card | null;
		const guide = isGuide(me, actor);
		if (!card?.small || !card.ownerId || (!guide && !me?.active)) throw new Refused('refused.notFound');
		if (card.ownerId === actor.uid) throw new Refused('refused.readerIsOwner');
		if (!guide && card.reviewerId !== actor.uid) throw new Refused('refused.readerApproves');
		if (cmd.type === 'readSmall') {
			if (card.stage !== 'show') throw new Refused('refused.reviewInShow');
			const [works, question] = [cmd.works.trim().slice(0, BOARD_LIMITS.review), cmd.question.trim().slice(0, BOARD_LIMITS.question)];
			if (!question) throw new Refused('refused.emptyText');
			return { docs: { [path]: { ...card, stage: 'explain', movedAt: now, review: { by: actor.uid, works, question: '', suggestion: '', at: now }, explanation: { questions: [{ text: question }], mode: 'recorded', tries: card.explanation?.tries ?? 0, by: actor.uid, at: now } } satisfies Card }, events: [] };
		}
		if (card.stage !== 'explain' || !card.explanation?.questions.length) throw new Refused('refused.notInExplain');
		// Recorded: there must be something heard. At a table, the two of them know.
		if (card.explanation.mode === 'recorded' && !card.explanation.answers?.[0]) throw new Refused('refused.noAnswer');
		if (cmd.passed) return { docs: { [path]: { ...card, stage: 'shipped', movedAt: now, explanation: { ...card.explanation, passed: true } } }, events: [] };
		const why = cmd.why.trim().slice(0, BOARD_LIMITS.note);
		if (!why) throw new Refused('refused.emptyText');
		const { explanation, review: _r, ...rest } = card;
		return { docs: { [path]: { ...rest, stage: 'building', movedAt: now, notYet: { why, by: actor.uid, at: now }, explanation: { questions: [], mode: 'recorded', tries: explanation.tries + 1 } } satisfies Card }, events: [] };
	}

	if (!me?.active || me.role !== 'member') throw new Refused('refused.notInCohort');
	const mine = pathPath(c, actor.uid);
	const choice = (state[mine] as PathChoice | null) ?? { userId: actor.uid, order: [], changedAt: now };
	const at = lessonKey(cmd);
	const course = state[`courses/${cmd.courseId}`] as Course | null;
	if (!course || !cohort.courseIds.includes(cmd.courseId) || !smallLessons(course).includes(cmd.lessonId)) throw new Refused('refused.noLesson');
	const old = choice.small?.[at];
	if (cmd.type === 'skipSmall') {
		if (old) return { docs: {}, events: [] };
		return { docs: { [mine]: { ...choice, small: { ...choice.small, [at]: SKIPPED }, changedAt: now } satisfies PathChoice }, events: [] };
	}

	const lesson = lessonIn(state, cmd.courseId, cmd.lessonId);
	if (!lesson || !isLessonOpen(cohort, cmd.courseId, lesson, now)) throw new Refused('refused.lessonClosed');
	const reading = state[`cohorts/${c}/reading/${actor.uid}`] as Reading | null;
	if (!reading?.done?.[at] && !triesOf(lesson).every((t) => reading?.tries?.[t.key])) throw new Refused('refused.triesFirst');
	if (!me.crewId) throw new Refused('refused.notInCrew');
	const md = cmd.md.trim();
	if (md.length > BOARD_LIMITS.piece) throw new Refused('refused.tooLong', { max: BOARD_LIMITS.piece });
	if (cmd.handIn) {
		if (!md) throw new Refused('refused.pieceEmpty');
		const reader = cmd.reader ? (state[`cohorts/${c}/members/${cmd.reader}`] as Member | null) : null;
		if (!reader?.active || reader.role !== 'member' || reader.userId === actor.uid) throw new Refused('refused.noReader');
	}
	const before = old && old !== SKIPPED ? (state[cardPath(c, old)] as Card | null) : null;
	if (before && before.ownerId !== actor.uid) throw new Refused('refused.notYourCard');
	// Once it is read, the words the reader read stay as they were.
	if (before && before.stage !== 'building' && before.stage !== 'show') throw new Refused('refused.pieceLocked');
	const key = before?.key ?? `${cohort.cardPrefix}-${cohort.nextCardNumber}`;
	const title = course.lessons.find((l) => l.id === cmd.lessonId)!;
	const card: Card = {
		...(before ?? { key, crewId: me.crewId, title: shipTitle(title.ship) || title.title, why: title.title, stage: 'building' as const, ownerId: actor.uid, lessonId: at, small: true as const, createdAt: now, movedAt: now }),
		piece: { md, at: now, ...(cmd.handIn ? { handedIn: now } : before?.piece?.handedIn ? { handedIn: before.piece.handedIn } : {}) },
		...(cmd.handIn ? { stage: 'show' as const, reviewerId: cmd.reader!, movedAt: now } : {})
	};
	return {
		docs: {
			[cardPath(c, key)]: card,
			...(before ? {} : { [`cohorts/${c}`]: { ...cohort, nextCardNumber: cohort.nextCardNumber + 1 }, [mine]: { ...choice, small: { ...choice.small, [at]: key }, changedAt: now } satisfies PathChoice })
		},
		events: []
	};
}

export function parseSmall(x: Record<string, unknown>, bad: () => never): SmallCommand | null {
	if (!SMALL_TYPES.has(String(x.type))) return null;
	const id = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9-]{1,128}$/.test(v) ? v : bad());
	const slug = (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v) ? v : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const key = () => (typeof x.key === 'string' && CARD_KEY.test(x.key) ? x.key : bad());
	const cohortId = id(x.cohortId);
	switch (x.type) {
		case 'writeSmall':
			return { type: 'writeSmall', cohortId, courseId: slug(x.courseId), lessonId: slug(x.lessonId), md: str(x.md, BOARD_LIMITS.piece * 2), handIn: x.handIn === true, ...(x.reader ? { reader: id(x.reader) } : {}) };
		case 'skipSmall':
			return { type: 'skipSmall', cohortId, courseId: slug(x.courseId), lessonId: slug(x.lessonId) };
		case 'readSmall':
			return { type: 'readSmall', cohortId, key: key(), works: str(x.works ?? '', 2000), question: str(x.question, 2000) };
		default:
			return { type: 'hearSmall', cohortId, key: key(), passed: x.passed === true, why: str(x.why ?? '', 2000) };
	}
}
