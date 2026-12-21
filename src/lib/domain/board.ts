// The board: five stages, cards, sprints, and what GitHub tells us. Pure: time and ids come in.
//
//   next → building → show → explain → shipped
//
// One card each in Building. Show needs an open pull request. Explain comes from the reader's
// approval (on GitHub, or "read and approved" on the card). Shipped comes only from Explain.
// GitHub's events arrive late, twice, or out of order: they only ever move a card forward.

import { Refused, STAGES } from './types.ts';
import type { Cohort, Course, Crew, Card, Event, Member, PullRequest, Sprint, Stage } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { ID } from './doors.ts';
import { zonedToUtc } from './live.ts';
import { isGuide, lessonKey, lessonOpensOn } from './page.ts';
import { isCalendarDate } from './commands.ts';

export const BOARD_LIMITS = { title: 120, why: 600, goal: 160, line: 300, target: 50, sprintDays: 42 };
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
	| { type: 'planSprint'; cohortId: string; crewId: string; goal: string; endsOn: string; target: number }
	| { type: 'writeSprintLine'; cohortId: string; crewId: string; n: number; helped: string; change: string }
	| { type: 'closeSprint'; cohortId: string; crewId: string; n: number; returned: string[] }
	| { type: 'setCrewRepo'; cohortId: string; crewId: string; repo: string }
	/** From GitHub's webhooks, through the server only: never parsed from a browser. */
	| GithubCommand;

export type GithubCommand =
	| { type: 'githubBranch'; cohortId: string; crewId: string; key: string; branch: string; ownerId?: string }
	| { type: 'githubPullRequest'; cohortId: string; crewId: string; key: string; pr: PullRequestFacts }
	| { type: 'githubApproved'; cohortId: string; crewId: string; key: string; pr: PullRequestFacts; by: string }
	| { type: 'githubChecks'; cohortId: string; crewId: string; key: string; number: number; checks: PullRequest['checks'] }
	| { type: 'githubIssue'; cohortId: string; crewId: string; title: string; number: number; url: string };

export const BOARD_TYPES = new Set<string>(['addCard', 'addLessonCards', 'editCard', 'moveCard', 'linkPullRequest', 'planSprint', 'writeSprintLine', 'closeSprint', 'setCrewRepo']);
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
			const crews = cmd.crewId === 'all' ? cohort.crews : [crewOf(cmd.crewId)];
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

		case 'moveCard': {
			const to = cmd.to;
			if (to === card.stage) return nothing;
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
					if (card.pr?.state !== 'open') throw new Refused('refused.showNeedsPull');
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
					if (!guide) throw new Refused('refused.notGuide');
					return moved(card, 'shipped');
				}
			}
			throw new Refused('refused.badInput');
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
	}
	return null;
}
