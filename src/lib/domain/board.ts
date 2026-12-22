// The board: five stages, cards, sprints, and what GitHub tells us. Pure: time and ids come in.
//
//   next → building → show → explain → shipped
//
// One card each in Building. Show needs an open pull request. Explain comes from the reader's
// approval (on GitHub, or "read and approved" on the card). Shipped comes only from Explain.
// GitHub's events arrive late, twice, or out of order: they only ever move a card forward.

import { Refused, STAGES } from './types.ts';
import type { Cohort, Course, Crew, Card, Event, Level, Mark, Member, PullRequest, Sprint, Stage } from './types.ts';
import { award, awardNeeds, LEVEL_ORDER, MARKS, nextLevel, tallyPath, type Tally } from './points.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';
import { zonedToUtc } from './live.ts';
import { isGuide, lessonKey, lessonOpensOn } from './page.ts';
import { isCalendarDate } from './commands.ts';

export const BOARD_LIMITS = { title: 120, why: 600, goal: 160, line: 300, target: 50, sprintDays: 42, review: 400, question: 300, questions: 3, note: 300, audioBytes: 3_000_000, piece: 60_000 };
/** The actor GitHub's events run as. */
export const SYSTEM = 'system';

export const cardPath = (c: string, key: string) => `cohorts/${c}/cards/${key}`;
export const sprintPath = (c: string, crewId: string, n: number) => `cohorts/${c}/sprints/${crewId}_${n}`;
const cohortPath = (c: string) => `cohorts/${c}`;
const memberPath = (c: string, uid: string) => `cohorts/${c}/members/${uid}`;

/** "BON-14" */
export const CARD_KEY = /^[A-Z]{2,5}-\d{1,6}$/;
/** The card a branch or a pull request names: the first key at the start or in brackets. */
export function keyIn(text: string, prefix: string): string | null {
	const m = new RegExp(`(?:^|[^A-Za-z0-9])(${prefix}-\\d{1,6})(?![0-9])`, 'i').exec(text);
	return m ? m[1].toUpperCase() : null;
}

/** https://github.com/{owner}/{repo}/pull/{n} */
export function parsePullUrl(url: string): { repo: string; number: number } | null {
	const m = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})\/pull\/(\d{1,7})\/?$/.exec(url.trim());
	return m ? { repo: `${m[1]}/${m[2]}`, number: Number(m[3]) } : null;
}

const rank = (s: Stage) => STAGES.indexOf(s);

/** The ship of a lesson as a card's title: its first line, without Markdown marks. */
export function shipTitle(ship: string): string {
	const line = ship.split('\n').map((l) => l.replace(/[#*_`>[\]]/g, '').replace(/\(https?:[^)]*\)/g, '').trim()).find(Boolean) ?? '';
	return line.length > BOARD_LIMITS.title ? `${line.slice(0, BOARD_LIMITS.title - 1)}…` : line;
}

/** The last moment of a day in the cohort's time zone. */
export const endOfDay = (date: string, timeZone: string) => zonedToUtc(`${date}T23:59`, timeZone);

/** The last day of a lesson's week. */
export function lessonDueOn(cohort: Pick<Cohort, 'startsOn'>, week: number): string {
	const next = lessonOpensOn(cohort, week + 1);
	return new Date(Date.parse(`${next}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
}

// ── Commands ─────────────────────────────────────────────────────────

export type PullRequestFacts = Pick<PullRequest, 'number' | 'url' | 'lines' | 'state'>;

export type BoardCommand =
	| { type: 'addCard'; cohortId: string; crewId: string; title: string; why: string; lessonId?: string; dueOn?: string }
	| { type: 'addLessonCards'; cohortId: string; crewId: string; courseId: string; lessonId: string }
	| { type: 'editCard'; cohortId: string; key: string; title: string; why: string; lessonId?: string; dueOn?: string; reviewerId?: string }
	| { type: 'moveCard'; cohortId: string; key: string; to: Stage }
	| { type: 'linkPullRequest'; cohortId: string; key: string; url: string }
	/** Written work, here instead of GitHub (phase 12). Handing it in moves the card to Show. */
	| { type: 'writePiece'; cohortId: string; key: string; md: string; handIn: boolean }
	| { type: 'planSprint'; cohortId: string; crewId: string; goal: string; endsOn: string; target: number }
	| { type: 'writeSprintLine'; cohortId: string; crewId: string; n: number; helped: string; change: string }
	| { type: 'closeSprint'; cohortId: string; crewId: string; n: number; returned: string[] }
	| { type: 'setCrewRepo'; cohortId: string; crewId: string; repo: string }
	| { type: 'writeReview'; cohortId: string; key: string; works: string; question: string; suggestion: string }
	| { type: 'markReview'; cohortId: string; key: string; useful: boolean }
	| { type: 'setQuestions'; cohortId: string; key: string; mode: 'live' | 'recorded'; questions: Question[] }
	| { type: 'askMore'; cohortId: string; key: string; question: Question }
	| { type: 'notYet'; cohortId: string; key: string; why: string }
	| { type: 'scoreCard'; cohortId: string; key: string; works: Mark; clear: Mark; tested: Mark; explained: Mark; note: string }
	| { type: 'setLevel'; cohortId: string; userId: string; level: Level }
	/** From the server only, after the answer's sound is stored: never parsed from a browser. */
	/** Whoever explains may choose a table instead of a recording, until something was recorded. */
	| { type: 'explainMode'; cohortId: string; key: string; mode: 'live' | 'recorded' }
	| { type: 'recordAnswer'; cohortId: string; key: string; q: number; audioPath: string }
	/** From GitHub's webhooks, through the server only: never parsed from a browser. */
	| GithubCommand;

type Question = { text: string; file?: string; lines?: string };

export type GithubCommand =
	| { type: 'githubBranch'; cohortId: string; crewId: string; key: string; branch: string; ownerId?: string }
	| { type: 'githubPullRequest'; cohortId: string; crewId: string; key: string; pr: PullRequestFacts }
	| { type: 'githubApproved'; cohortId: string; crewId: string; key: string; pr: PullRequestFacts; by: string }
	| { type: 'githubChecks'; cohortId: string; crewId: string; key: string; number: number; checks: PullRequest['checks'] }
	| { type: 'githubIssue'; cohortId: string; crewId: string; title: string; number: number; url: string };

export const BOARD_TYPES = new Set<string>(['addCard', 'addLessonCards', 'editCard', 'moveCard', 'linkPullRequest', 'writePiece', 'planSprint', 'writeSprintLine', 'closeSprint', 'setCrewRepo', 'writeReview', 'markReview', 'setQuestions', 'explainMode', 'askMore', 'notYet', 'scoreCard', 'setLevel']);
/** Commands only the server sends. */
export const SERVER_TYPES = new Set<string>(['recordAnswer']);
export const GITHUB_TYPES = new Set<string>(['githubBranch', 'githubPullRequest', 'githubApproved', 'githubChecks', 'githubIssue']);

export function boardNeeds(cmd: BoardCommand, actor: Actor): string[] {
	const base = [cohortPath(cmd.cohortId), memberPath(cmd.cohortId, actor.uid)];
	switch (cmd.type) {
		case 'addCard':
		case 'setCrewRepo':
		case 'planSprint':
		case 'githubIssue':
			return base;
		case 'addLessonCards':
			return [...base, `courses/${cmd.courseId}`];
		case 'writeSprintLine':
			return [...base, sprintPath(cmd.cohortId, cmd.crewId, cmd.n)];
		case 'closeSprint':
			return [...base, sprintPath(cmd.cohortId, cmd.crewId, cmd.n), ...[...new Set(cmd.returned)].map((k) => cardPath(cmd.cohortId, k))];
		case 'editCard':
			return [...base, cardPath(cmd.cohortId, cmd.key), ...(cmd.reviewerId ? [memberPath(cmd.cohortId, cmd.reviewerId)] : [])];
		case 'markReview':
			return [...base, cardPath(cmd.cohortId, cmd.key), ...awardNeeds(cmd.cohortId, { kind: 'helping', cause: { type: 'review', id: cmd.key }, userId: '' })];
		case 'scoreCard':
			return [
				...base,
				cardPath(cmd.cohortId, cmd.key),
				...awardNeeds(cmd.cohortId, { kind: 'explaining', cause: { type: 'card', id: cmd.key }, userId: '' }),
				...awardNeeds(cmd.cohortId, { kind: 'shipping', cause: { type: 'card', id: cmd.key }, userId: '' }).slice(0, 1)
			];
		case 'setLevel':
			return [...base, memberPath(cmd.cohortId, cmd.userId), tallyPath(cmd.cohortId)];
		default:
			return [...base, cardPath(cmd.cohortId, cmd.key)];
	}
}

export function applyBoard(state: Docs, actor: Actor, cmd: BoardCommand, now: string, newId: () => string): Result {
	const nothing: Result = { docs: {}, events: [] };
	const system = actor.uid === SYSTEM;
	const cohort = state[cohortPath(cmd.cohortId)] as Cohort | null;
	if (!cohort) throw new Refused('refused.noCohort');
	const me = system ? null : ((state[memberPath(cmd.cohortId, actor.uid)] as Member | null) ?? null);
	const guide = !system && isGuide(me, actor);
	const crewOf = (id: string): Crew => {
		const crew = cohort.crews.find((c) => c.id === id);
		if (!crew) throw new Refused('refused.notFound');
		return crew;
	};
	/** In the crew, or a guide. */
	const mayWork = (crew: Crew) => {
		if (system || guide) return;
		if (!me?.active || !crew.memberIds.includes(actor.uid)) throw new Refused('refused.notInCrew');
	};
	const ev = (type: string, refs: Event['refs']): { cohortId: string; event: Event } => ({
		cohortId: cohort.id,
		event: { id: newId(), actorId: actor.uid, type, refs, at: now }
	});
	const withCrew = (crew: Crew): Cohort => ({ ...cohort, crews: cohort.crews.map((c) => (c.id === crew.id ? crew : c)) });
	const due = (dueOn?: string) => {
		if (!dueOn) return undefined;
		if (!isCalendarDate(dueOn)) throw new Refused('refused.badDate');
		return endOfDay(dueOn, cohort.timeZone);
	};
	const text = (s: string, max: number, key = 'refused.badInput') => {
		const t = s.trim();
		if (!t || t.length > max) throw new Refused(key, { max });
		return t;
	};
	const newCard = (crewId: string, fields: Partial<Card> & Pick<Card, 'title' | 'why'>, c: Cohort): [Cohort, Card] => {
		const key = `${c.cardPrefix}-${c.nextCardNumber}`;
		const card: Card = { key, crewId, stage: 'next', createdAt: now, movedAt: now, ...fields };
		return [{ ...c, nextCardNumber: c.nextCardNumber + 1 }, card];
	};

	switch (cmd.type) {
		case 'addCard': {
			const crew = crewOf(cmd.crewId);
			mayWork(crew);
			const [next, card] = newCard(crew.id, {
				title: text(cmd.title, BOARD_LIMITS.title, 'refused.cardTitle'),
				why: cmd.why.trim().slice(0, BOARD_LIMITS.why),
				...(cmd.lessonId ? { lessonId: cmd.lessonId } : {}),
				...(cmd.dueOn ? { dueAt: due(cmd.dueOn) } : {})
			}, cohort);
			return { docs: { [cohortPath(cohort.id)]: next, [cardPath(cohort.id, card.key)]: card }, events: [ev('card_added', { cardKey: card.key, crewId: crew.id })] };
		}

		case 'addLessonCards': {
			if (!guide) throw new Refused('refused.notGuide');
			const course = state[`courses/${cmd.courseId}`] as Course | null;
			const lesson = course?.lessons.find((l) => l.id === cmd.lessonId);
			if (!course || !lesson || !cohort.courseIds.includes(course.id)) throw new Refused('refused.notFound');
			const title = shipTitle(lesson.ship) || lesson.title;
			const crews = cmd.crewId === 'all' ? cohort.crews.filter((x) => !x.workshopId) : [crewOf(cmd.crewId)];
			const made = new Set(cohort.lessonCards ?? []);
			const dueAt = endOfDay(lessonDueOn(cohort, lesson.week), cohort.timeZone);
			let c = cohort;
			const docs: Result['docs'] = {};
			const events: Result['events'] = [];
			for (const crew of crews) {
				const mark = `${crew.id}/${lessonKey(course.id, lesson.id!)}`;
				if (made.has(mark)) continue;
				made.add(mark);
				for (const uid of crew.memberIds) {
					let card: Card;
					[c, card] = newCard(crew.id, { title, why: lesson.title, lessonId: lessonKey(course.id, lesson.id!), ownerId: uid, dueAt }, c);
					docs[cardPath(cohort.id, card.key)] = card;
					events.push(ev('card_added', { cardKey: card.key, crewId: crew.id, userId: uid }));
				}
			}
			if (!events.length) throw new Refused('refused.lessonCardsMade');
			docs[cohortPath(cohort.id)] = { ...c, lessonCards: [...made] };
			return { docs, events };
		}

		case 'setCrewRepo': {
			if (!guide) throw new Refused('refused.notGuide');
			const crew = crewOf(cmd.crewId);
			const repo = cmd.repo.trim();
			if (repo && !/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(repo)) throw new Refused('refused.badRepo');
			const { repo: _old, ...rest } = crew;
			return { docs: { [cohortPath(cohort.id)]: withCrew(repo ? { ...rest, repo } : rest) }, events: [] };
		}

		case 'planSprint': {
			const crew = crewOf(cmd.crewId);
			mayWork(crew);
			if (crew.sprint && !crew.sprint.closedAt) throw new Refused('refused.sprintOpen');
			if (!isCalendarDate(cmd.endsOn)) throw new Refused('refused.badDate');
			const today = now.slice(0, 10);
			const days = (Date.parse(cmd.endsOn) - Date.parse(today)) / 86_400_000;
			if (days < 1 || days > BOARD_LIMITS.sprintDays) throw new Refused('refused.sprintDays', { max: BOARD_LIMITS.sprintDays });
			if (!Number.isInteger(cmd.target) || cmd.target < 1 || cmd.target > BOARD_LIMITS.target) throw new Refused('refused.badInput');
			const n = (crew.sprint?.n ?? 0) + 1;
			const goal = text(cmd.goal, BOARD_LIMITS.goal, 'refused.sprintGoal');
			const sprint: Sprint = { crewId: crew.id, n, goal, endsOn: cmd.endsOn, target: cmd.target, startedAt: now, by: actor.uid, lines: {} };
			return {
				docs: {
					[cohortPath(cohort.id)]: withCrew({ ...crew, sprint: { n, goal, endsOn: cmd.endsOn, target: cmd.target, startedAt: now } }),
					[sprintPath(cohort.id, crew.id, n)]: sprint
				},
				events: [ev('sprint_planned', { crewId: crew.id, n })]
			};
		}

		case 'writeSprintLine': {
			const crew = crewOf(cmd.crewId);
			if (!me?.active || !crew.memberIds.includes(actor.uid)) throw new Refused('refused.notInCrew');
			const path = sprintPath(cohort.id, crew.id, cmd.n);
			const sprint = state[path] as Sprint | null;
			if (!sprint) throw new Refused('refused.notFound');
			const helped = cmd.helped.trim().slice(0, BOARD_LIMITS.line);
			const change = cmd.change.trim().slice(0, BOARD_LIMITS.line);
			if (!helped && !change) throw new Refused('refused.badInput');
			return { docs: { [path]: { ...sprint, lines: { ...sprint.lines, [actor.uid]: { helped, change, at: now } } } }, events: [] };
		}

		case 'closeSprint': {
			const crew = crewOf(cmd.crewId);
			mayWork(crew);
			const sprintDoc = state[sprintPath(cohort.id, crew.id, cmd.n)] as Sprint | null;
			if (!crew.sprint || crew.sprint.closedAt || crew.sprint.n !== cmd.n || !sprintDoc) throw new Refused('refused.noSprint');
			const docs: Result['docs'] = {};
			const building = { ...crew.building };
			const returned: string[] = [];
			for (const key of new Set(cmd.returned)) {
				const card = state[cardPath(cohort.id, key)] as Card | null;
				if (!card || card.crewId !== crew.id || card.stage === 'shipped') continue;
				if (card.ownerId && building[card.ownerId] === key) delete building[card.ownerId];
				const { ownerId: _o, reviewerId: _r, ...rest } = card;
				docs[cardPath(cohort.id, key)] = { ...rest, stage: 'next', movedAt: now };
				returned.push(key);
			}
			docs[cohortPath(cohort.id)] = withCrew({ ...crew, building, sprint: { ...crew.sprint, closedAt: now } });
			docs[sprintPath(cohort.id, crew.id, cmd.n)] = { ...sprintDoc, closedAt: now, returned };
			return { docs, events: [ev('sprint_closed', { crewId: crew.id, n: crew.sprint.n })] };
		}

		case 'setLevel': {
			if (!guide) throw new Refused('refused.notGuide');
			const path = memberPath(cohort.id, cmd.userId);
			const m = state[path] as Member | null;
			if (!m?.active || m.role !== 'member') throw new Refused('refused.notFound');
			const tally = state[tallyPath(cohort.id)] as Tally | null;
			const want = LEVEL_ORDER.indexOf(cmd.level);
			const at = LEVEL_ORDER.indexOf(m.level);
			// Down is a guide's choice. Up is one step, when everything but the guide's yes is there.
			if (want > at) {
				const step = nextLevel(m.level, tally?.users[m.userId]);
				if (step.next !== cmd.level || !step.open) throw new Refused('refused.levelNotOpen');
			}
			if (want === at) return nothing;
			return { docs: { [path]: { ...m, level: cmd.level } }, events: [ev('level_set', { userId: m.userId })] };
		}

		case 'githubIssue': {
			if (!system) throw new Refused('refused.badInput');
			const crew = crewOf(cmd.crewId);
			const [next, card] = newCard(crew.id, { title: cmd.title.trim().slice(0, BOARD_LIMITS.title) || `#${cmd.number}`, why: '', issue: { number: cmd.number, url: cmd.url } }, cohort);
			return { docs: { [cohortPath(cohort.id)]: next, [cardPath(cohort.id, card.key)]: card }, events: [ev('card_from_issue', { cardKey: card.key, crewId: crew.id, n: cmd.number })] };
		}
	}

	// ── Commands on one card ──
	const path = cardPath(cohort.id, cmd.key);
	const card = state[path] as Card | null;
	if (!card) {
		// GitHub may name a card that does not exist, or was made in another cohort: nothing to do.
		if (system) return nothing;
		throw new Refused('refused.notFound');
	}
	const crew = crewOf(card.crewId);
	if (system && 'crewId' in cmd && cmd.crewId !== crew.id) return nothing;
	const owner = card.ownerId === actor.uid;
	/** A guide, or a member at Reviewer level or above, for a card that is not theirs. */
	const examine = () => {
		if (owner && !guide) throw new Refused('refused.notOwnExplain');
		if (guide) return;
		if (!me?.active || LEVEL_ORDER.indexOf(me.level) < LEVEL_ORDER.indexOf('reviewer')) throw new Refused('refused.notGuide');
	};
	const write = (c: Card, cr: Crew = crew): Result['docs'] => {
		const docs: Result['docs'] = { [path]: c };
		if (cr !== crew) docs[cohortPath(cohort.id)] = withCrew(cr);
		return docs;
	};
	/** The crew's Building map after a card moves from one stage to another. */
	const buildingAfter = (c: Card, to: Stage): Crew => {
		const b = { ...crew.building };
		for (const [uid, k] of Object.entries(b)) if (k === c.key) delete b[uid];
		if (to === 'building' && c.ownerId) b[c.ownerId] = c.key;
		const same = JSON.stringify(b) === JSON.stringify(crew.building ?? {});
		return same ? crew : { ...crew, building: b };
	};
	const moved = (c: Card, to: Stage, refs: Event['refs'] = {}): Result => {
		const next = { ...c, stage: to, movedAt: now };
		return { docs: write(next, buildingAfter(next, to)), events: [ev('card_moved', { cardKey: c.key, crewId: crew.id, stage: to, ...refs })] };
	};

	switch (cmd.type) {
		case 'editCard': {
			mayWork(crew);
			const reviewerId = cmd.reviewerId || undefined;
			if (reviewerId) {
				if (reviewerId === card.ownerId) throw new Refused('refused.readerIsOwner');
				const r = state[memberPath(cohort.id, reviewerId)] as Member | null;
				if (!r?.active) throw new Refused('refused.notFound');
			}
			const { reviewerId: _r, dueAt: _d, lessonId: _l, ...rest } = card;
			const next: Card = {
				...rest,
				title: text(cmd.title, BOARD_LIMITS.title, 'refused.cardTitle'),
				why: cmd.why.trim().slice(0, BOARD_LIMITS.why),
				...(cmd.lessonId ? { lessonId: cmd.lessonId } : {}),
				...(cmd.dueOn ? { dueAt: due(cmd.dueOn) } : {}),
				...(reviewerId ? { reviewerId } : {})
			};
			return { docs: write(next), events: [] };
		}

		case 'linkPullRequest': {
			if (!owner && !guide) throw new Refused('refused.notYourCard');
			const pull = parsePullUrl(cmd.url);
			if (!pull) throw new Refused('refused.badPullUrl');
			if (crew.repo && pull.repo.toLowerCase() !== crew.repo.toLowerCase()) throw new Refused('refused.otherRepo', { repo: crew.repo });
			if (card.stage === 'shipped') throw new Refused('refused.shippedIsDone');
			const pr: PullRequest = { number: pull.number, url: cmd.url.trim(), lines: card.pr?.number === pull.number ? card.pr.lines : 0, state: 'open', checks: card.pr?.number === pull.number ? card.pr.checks : 'none' };
			const next = { ...card, pr };
			if (rank(card.stage) < rank('show')) return moved(next, 'show', { n: pull.number });
			return { docs: write(next), events: [ev('pr_linked', { cardKey: card.key, crewId: crew.id, n: pull.number })] };
		}

		case 'writePiece': {
			if (!owner) throw new Refused('refused.notYourCard');
			if (card.stage === 'shipped') throw new Refused('refused.shippedIsDone');
			// Once the reader approved, the words they read stay as they were.
			if (card.stage === 'explain') throw new Refused('refused.pieceLocked');
			const md = cmd.md.trim();
			if (cmd.handIn && !md) throw new Refused('refused.pieceEmpty');
			const handedIn = cmd.handIn ? now : card.piece?.handedIn;
			const next: Card = { ...card, piece: { md, at: now, ...(handedIn ? { handedIn } : {}), ...(card.piece?.shown ? { shown: true } : {}) } };
			if (cmd.handIn && rank(card.stage) < rank('show')) return moved(next, 'show');
			return { docs: write(next), events: [] };
		}

		case 'moveCard': {
			const to = cmd.to;
			if (to === card.stage) return nothing;
			// A small work goes between two partners on its own screens (small.ts).
			if (card.small) throw new Refused('refused.smallOnPath');
			if (card.stage === 'shipped') throw new Refused('refused.shippedIsDone');
			const reader = !!card.reviewerId && card.reviewerId === actor.uid;
			switch (to) {
				case 'next': {
					if (!owner && !guide) throw new Refused('refused.notYourCard');
					// Given back: anyone may take it.
					const { ownerId: _o, ...rest } = card;
					return moved(rest as Card, 'next');
				}
				case 'building': {
					let c = card;
					if (!c.ownerId) {
						// Taking it.
						if (!me?.active || !crew.memberIds.includes(actor.uid)) throw new Refused(guide ? 'refused.guideTakes' : 'refused.notInCrew');
						c = { ...c, ownerId: actor.uid };
					} else if (!owner && !guide) throw new Refused('refused.notYourCard');
					const other = crew.building?.[c.ownerId!];
					if (other && other !== c.key) throw new Refused('refused.oneInBuilding', { key: other });
					return moved(c, 'building');
				}
				case 'show': {
					if (!owner && !guide) throw new Refused('refused.notYourCard');
					if (card.pr?.state !== 'open' && !card.piece?.handedIn) throw new Refused('refused.showNeedsPull');
					return moved(card, 'show');
				}
				case 'explain': {
					if (card.stage !== 'show') throw new Refused('refused.explainFromShow');
					// The reader approves; with no reader chosen, any member but the card's owner.
					if (owner || !(guide || reader || (!card.reviewerId && me?.active))) throw new Refused('refused.readerApproves');
					return moved({ ...card, pr: card.pr && { ...card.pr, approvedBy: actor.uid } }, 'explain');
				}
				case 'shipped': {
					if (card.stage !== 'explain') throw new Refused('refused.shippedFromExplain');
					// Shipping is scoring: the explanation passes and the card is scored (scoreCard).
					throw new Refused('refused.shipByScore');
				}
			}
			throw new Refused('refused.badInput');
		}

		// ── Reading, explaining, scoring ──

		case 'writeReview': {
			if (card.stage !== 'show' && card.stage !== 'explain') throw new Refused('refused.reviewInShow');
			if (owner) throw new Refused('refused.readerIsOwner');
			if (!(guide || (card.reviewerId ? card.reviewerId === actor.uid : me?.active))) throw new Refused('refused.readerApproves');
			if (card.review?.useful !== undefined) throw new Refused('refused.reviewMarked');
			const t = (x: string) => x.trim().slice(0, BOARD_LIMITS.review);
			const review = { by: actor.uid, works: t(cmd.works), question: t(cmd.question), suggestion: t(cmd.suggestion), at: now };
			if (!review.works && !review.question && !review.suggestion) throw new Refused('refused.badInput');
			return { docs: write({ ...card, review, ...(card.reviewerId ? {} : { reviewerId: actor.uid }) }), events: [ev('review_written', { cardKey: card.key, crewId: crew.id })] };
		}

		case 'markReview': {
			if (!owner && !guide) throw new Refused('refused.notYourCard');
			if (!card.review) throw new Refused('refused.notFound');
			if (card.review.useful !== undefined) throw new Refused('refused.reviewMarked');
			let docs = write({ ...card, review: { ...card.review, useful: cmd.useful } });
			if (cmd.useful) docs = award(state, docs, cohort.id, { kind: 'helping', cause: { type: 'review', id: card.key }, userId: card.review.by, timeZone: cohort.timeZone, about: card.key }, now);
			return { docs, events: [] };
		}

		case 'setQuestions':
		case 'askMore': {
			examine();
			if (card.stage !== 'explain') throw new Refused('refused.notInExplain');
			const clean = (q: Question): Question => {
				const text = q.text.trim().slice(0, BOARD_LIMITS.question);
				if (!text) throw new Refused('refused.badInput');
				return { text, ...(q.file?.trim() ? { file: q.file.trim().slice(0, 200) } : {}), ...(q.lines?.trim() ? { lines: q.lines.trim().slice(0, 20) } : {}) };
			};
			const before = card.explanation;
			if (cmd.type === 'setQuestions') {
				if (!cmd.questions.length || cmd.questions.length > BOARD_LIMITS.questions) throw new Refused('refused.questions', { max: BOARD_LIMITS.questions });
				if (before?.answers && Object.keys(before.answers).length) throw new Refused('refused.answered');
				const explanation = { questions: cmd.questions.map(clean), mode: cmd.mode, tries: before?.tries ?? 0, by: actor.uid, at: now };
				return { docs: write({ ...card, explanation }), events: [ev('questions_set', { cardKey: card.key, crewId: crew.id })] };
			}
			if (!before?.questions.length) throw new Refused('refused.noQuestions');
			if (before.questions.length >= BOARD_LIMITS.questions + 1) throw new Refused('refused.questions', { max: BOARD_LIMITS.questions + 1 });
			const explanation = { ...before, questions: [...before.questions, clean(cmd.question)], tries: before.tries + 1 };
			return { docs: write({ ...card, explanation }), events: [ev('question_more', { cardKey: card.key, crewId: crew.id })] };
		}

		case 'explainMode': {
			if (!owner) throw new Refused('refused.notYourCard');
			if (card.stage !== 'explain' || !card.explanation?.questions.length) throw new Refused('refused.notInExplain');
			if (Object.keys(card.explanation.answers ?? {}).length) throw new Refused('refused.answered');
			return { docs: write({ ...card, explanation: { ...card.explanation, mode: cmd.mode } }), events: [] };
		}

		case 'recordAnswer': {
			if (!owner) throw new Refused('refused.notYourCard');
			const ex = card.explanation;
			if (card.stage !== 'explain' || !ex || ex.mode !== 'recorded' || !ex.questions[cmd.q]) throw new Refused('refused.notInExplain');
			if (ex.answers?.[cmd.q]) throw new Refused('refused.oneGo');
			const explanation = { ...ex, answers: { ...ex.answers, [cmd.q]: { audioPath: cmd.audioPath, at: now } } };
			return { docs: write({ ...card, explanation }), events: [ev('answer_recorded', { cardKey: card.key, crewId: crew.id, n: cmd.q + 1 })] };
		}

		case 'notYet': {
			examine();
			if (card.stage !== 'explain') throw new Refused('refused.notInExplain');
			const { explanation: ex, ...rest } = card;
			const next: Card = { ...rest, notYet: { why: cmd.why.trim().slice(0, BOARD_LIMITS.note), by: actor.uid, at: now }, ...(ex ? { explanation: { questions: [], mode: ex.mode, tries: ex.tries + 1 } } : {}) };
			const r = moved(next, 'building');
			return { docs: r.docs, events: r.events.map((e) => ({ ...e, event: { ...e.event, type: 'not_yet' } })) };
		}

		case 'scoreCard': {
			examine();
			if (card.stage !== 'explain') throw new Refused('refused.notInExplain');
			if (!card.explanation?.questions.length) throw new Refused('refused.noQuestions');
			if (!card.ownerId) throw new Refused('refused.notFound');
			const marks = [cmd.works, cmd.clear, cmd.tested, cmd.explained];
			if (!marks.every((m) => MARKS.includes(m))) throw new Refused('refused.badInput');
			const note = cmd.note.trim().slice(0, BOARD_LIMITS.note);
			if (!note) throw new Refused('refused.scoreNote');
			// Below 2 on Explained is "not yet", in those words.
			if (cmd.explained < 2) throw new Refused('refused.explainedLow');
			const score = { works: cmd.works, clear: cmd.clear, tested: cmd.tested, explained: cmd.explained, note, by: actor.uid, at: now };
			const shipped = { ...card, score, explanation: { ...card.explanation, passed: true, by: actor.uid, at: now }, stage: 'shipped' as Stage, movedAt: now };
			let docs = write(shipped, buildingAfter(shipped, 'shipped'));
			docs = award(state, docs, cohort.id, { kind: 'explaining', cause: { type: 'card', id: card.key }, userId: card.ownerId, about: card.key }, now);
			docs = award(state, docs, cohort.id, { kind: 'shipping', cause: { type: 'card', id: card.key }, userId: card.ownerId, about: card.key }, now);
			return { docs, events: [ev('card_moved', { cardKey: card.key, crewId: crew.id, stage: 'shipped' })] };
		}

		// ── From GitHub: forward only, and the same event twice changes nothing ──

		case 'githubBranch': {
			if (card.branch === cmd.branch && rank(card.stage) >= rank('building')) return nothing;
			let c: Card = { ...card, branch: cmd.branch };
			if (!c.ownerId && cmd.ownerId && crew.memberIds.includes(cmd.ownerId)) c = { ...c, ownerId: cmd.ownerId };
			if (c.stage === 'next' && c.ownerId) return moved(c, 'building');
			return { docs: write(c), events: [] };
		}

		case 'githubPullRequest': {
			const pr = mergePull(card.pr, cmd.pr);
			const c: Card = { ...card, pr };
			const events: Result['events'] = [];
			if (pr.state !== card.pr?.state && (pr.state === 'merged' || pr.state === 'closed')) events.push(ev(pr.state === 'merged' ? 'pr_merged' : 'pr_closed', { cardKey: card.key, crewId: crew.id, n: pr.number }));
			if (pr.state === 'open' && rank(card.stage) < rank('show')) {
				const r = moved(c, 'show', { n: pr.number });
				return { docs: r.docs, events: [...r.events, ...events] };
			}
			if (JSON.stringify(pr) === JSON.stringify(card.pr)) return nothing;
			return { docs: write(c), events };
		}

		case 'githubApproved': {
			const pr = { ...mergePull(card.pr, cmd.pr), approvedBy: cmd.by };
			const c: Card = { ...card, pr };
			if (rank(card.stage) < rank('explain')) return moved(c, 'explain', { n: pr.number });
			if (JSON.stringify(pr) === JSON.stringify(card.pr)) return nothing;
			return { docs: write(c), events: [] };
		}

		case 'githubChecks': {
			if (!card.pr || card.pr.number !== cmd.number || card.pr.checks === cmd.checks) return nothing;
			return { docs: write({ ...card, pr: { ...card.pr, checks: cmd.checks } }), events: [] };
		}
	}
}

/** What we know of a pull request after one more event. Merged and closed never go back to open. */
export function mergePull(old: PullRequest | undefined, facts: PullRequestFacts): PullRequest {
	const same = old?.number === facts.number;
	const state = same && old!.state === 'merged' ? 'merged' : same && old!.state === 'closed' && facts.state === 'open' ? 'open' : facts.state;
	return {
		number: facts.number,
		url: facts.url,
		lines: facts.lines || (same ? old!.lines : 0),
		state,
		checks: same ? old!.checks : 'none',
		...(same && old!.approvedBy ? { approvedBy: old!.approvedBy } : {})
	};
}

export function parseBoard(c: Record<string, unknown>, bad: () => never): BoardCommand | null {
	if (!BOARD_TYPES.has(String(c.type))) return null;
	const id = (v: unknown) => (typeof v === 'string' && ID.test(v) ? v : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const opt = (v: unknown, max: number) => (v === undefined || v === '' ? undefined : str(v, max));
	const key = (v: unknown) => (typeof v === 'string' && CARD_KEY.test(v) ? v : bad());
	const lesson = (v: unknown) => {
		const s = opt(v, 260);
		return s === undefined ? undefined : /^[a-z0-9-]{1,64}\/[A-Za-z0-9-]{1,128}$/.test(s) ? s : bad();
	};
	const question = (v: unknown): Question => {
		if (!v || typeof v !== 'object') bad();
		const q = v as Record<string, unknown>;
		return { text: str(q.text, 1000), file: opt(q.file, 300), lines: opt(q.lines, 40) };
	};
	const cohortId = id(c.cohortId);
	switch (c.type) {
		case 'addCard':
			return { type: 'addCard', cohortId, crewId: id(c.crewId), title: str(c.title, 400), why: str(c.why ?? '', 2000), lessonId: lesson(c.lessonId), dueOn: opt(c.dueOn, 10) };
		case 'addLessonCards':
			return { type: 'addLessonCards', cohortId, crewId: id(c.crewId), courseId: typeof c.courseId === 'string' && /^[a-z0-9-]{1,64}$/.test(c.courseId) ? c.courseId : bad(), lessonId: id(c.lessonId) };
		case 'editCard':
			return { type: 'editCard', cohortId, key: key(c.key), title: str(c.title, 400), why: str(c.why ?? '', 2000), lessonId: lesson(c.lessonId), dueOn: opt(c.dueOn, 10), reviewerId: c.reviewerId ? id(c.reviewerId) : undefined };
		case 'moveCard':
			return { type: 'moveCard', cohortId, key: key(c.key), to: STAGES.includes(c.to as Stage) ? (c.to as Stage) : bad() };
		case 'linkPullRequest':
			return { type: 'linkPullRequest', cohortId, key: key(c.key), url: str(c.url, 300) };
		case 'writePiece':
			return { type: 'writePiece', cohortId, key: key(c.key), md: str(c.md ?? '', BOARD_LIMITS.piece), handIn: c.handIn === true };
		case 'planSprint':
			return { type: 'planSprint', cohortId, crewId: id(c.crewId), goal: str(c.goal, 400), endsOn: str(c.endsOn, 10), target: Number.isInteger(c.target) ? (c.target as number) : bad() };
		case 'writeSprintLine':
			return { type: 'writeSprintLine', cohortId, crewId: id(c.crewId), n: Number.isInteger(c.n) && (c.n as number) > 0 ? (c.n as number) : bad(), helped: str(c.helped ?? '', 1000), change: str(c.change ?? '', 1000) };
		case 'closeSprint': {
			const r = c.returned ?? [];
			if (!Array.isArray(r) || r.length > 100) bad();
			return { type: 'closeSprint', cohortId, crewId: id(c.crewId), n: Number.isInteger(c.n) && (c.n as number) > 0 ? (c.n as number) : bad(), returned: (r as unknown[]).map(key) };
		}
		case 'setCrewRepo':
			return { type: 'setCrewRepo', cohortId, crewId: id(c.crewId), repo: str(c.repo ?? '', 160) };
		case 'writeReview':
			return { type: 'writeReview', cohortId, key: key(c.key), works: str(c.works ?? '', 1000), question: str(c.question ?? '', 1000), suggestion: str(c.suggestion ?? '', 1000) };
		case 'markReview':
			return typeof c.useful === 'boolean' ? { type: 'markReview', cohortId, key: key(c.key), useful: c.useful } : bad();
		case 'setQuestions': {
			const qs = c.questions;
			if (!Array.isArray(qs) || qs.length > 10) bad();
			return { type: 'setQuestions', cohortId, key: key(c.key), mode: c.mode === 'live' ? 'live' : c.mode === 'recorded' ? 'recorded' : bad(), questions: (qs as unknown[]).map(question) };
		}
		case 'explainMode':
			return { type: 'explainMode', cohortId, key: key(c.key), mode: c.mode === 'live' || c.mode === 'recorded' ? c.mode : bad() };
		case 'askMore':
			return { type: 'askMore', cohortId, key: key(c.key), question: question(c.question) };
		case 'notYet':
			return { type: 'notYet', cohortId, key: key(c.key), why: str(c.why ?? '', 1000) };
		case 'scoreCard': {
			const m = (v: unknown) => (MARKS.includes(v as Mark) ? (v as Mark) : bad());
			return { type: 'scoreCard', cohortId, key: key(c.key), works: m(c.works), clear: m(c.clear), tested: m(c.tested), explained: m(c.explained), note: str(c.note ?? '', 1000) };
		}
		case 'setLevel':
			return LEVEL_ORDER.includes(c.level as Level) ? { type: 'setLevel', cohortId, userId: id(c.userId), level: c.level as Level } : bad();
	}
	return null;
}

// ── Places to ask about ──────────────────────────────────────────────

export interface ChangedFile {
	filename: string;
	additions: number;
	patch?: string;
}
export interface Place {
	file: string;
	lines: string;
	label: string;
	size: number;
}

const SKIP = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb|poetry\.lock|Cargo\.lock|go\.sum|composer\.lock)$|(^|\/)(dist|build|vendor|node_modules|\.svelte-kit|coverage)\/|\.min\.(js|css)$|\.(map|snap|lock|svg|png|jpg|jpeg|gif|webp|ico|pdf)$|(^|\/)generated\//i;
const DEFINES = /^\s*(export\s+)?(default\s+)?(async\s+)?(function\b|def\s|class\s|(const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(async\s*)?(\(|function|[A-Za-z_$][\w$]*\s*=>))/;

/**
 * Where to ask: blocks of lines the member added, longest function first, never lock files or
 * generated files. From the pull request's patches (GitHub's "files" of a pull request).
 */
export function suggestPlaces(files: ChangedFile[], max = 6): Place[] {
	const places: Place[] = [];
	for (const f of files) {
		if (SKIP.test(f.filename) || !f.patch) continue;
		let line = 0;
		let start = 0;
		let label = '';
		let size = 0;
		const close = () => {
			if (size >= 3) places.push({ file: f.filename, lines: `${start}-${start + size - 1}`, label, size });
			size = 0;
			label = '';
		};
		for (const raw of f.patch.split('\n')) {
			const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(raw);
			if (hunk) {
				close();
				line = Number(hunk[1]);
				continue;
			}
			if (raw.startsWith('+')) {
				const code = raw.slice(1);
				if (DEFINES.test(code) && size > 0) close();
				if (size === 0) {
					start = line;
					label = code.trim().slice(0, 80);
				}
				size++;
				line++;
			} else {
				close();
				if (!raw.startsWith('-')) line++;
			}
		}
		close();
	}
	return places.sort((a, b) => Number(DEFINES.test(b.label)) - Number(DEFINES.test(a.label)) || b.size - a.size).slice(0, max);
}
