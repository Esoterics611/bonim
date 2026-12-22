// Phase 2, doors: invites, joining, the guide desk and the public application.
// Pure, like the rest of the domain: `now` and `newId` are passed in.
// Two fields are never taken from a browser: an invite's `codeHash` (the server makes
// the code and hashes it) and the joining person's `email` (from their verified sign-in).

import { Refused } from './types.ts';
import type {
	Application,
	Cohort,
	Crew,
	Event,
	Invite,
	Locale,
	Member,
	MemberPrivate,
	Notice,
	Rate,
	User,
	Workshop
} from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';

export type DoorsCommand =
	| {
			type: 'createInvite';
			cohortId: string;
			role: 'guide' | 'member';
			email?: string;
			many: boolean;
			days: number;
			codeHash: string;
	  }
	| { type: 'revokeInvite'; cohortId: string; inviteId: string }
	| {
			type: 'joinCohort';
			cohortId: string;
			codeHash: string;
			name: string;
			locale: Locale;
			agree: boolean;
			adult: boolean;
			voiceMayBeRecorded: boolean;
			email?: string;
			githubLogin?: string;
	  }
	| { type: 'setGithubLogin'; githubLogin: string }
	| { type: 'setUpOwner'; name: string; email: string; locale: Locale }
	| { type: 'removeMember'; cohortId: string; userId: string }
	/** The owner adds someone already in the network (they joined another cohort and agreed to the rules). Desk only. */
	| { type: 'addMember'; cohortId: string; userId: string }
	| { type: 'setPaid'; cohortId: string; userId: string; paid: boolean }
	| { type: 'createCrew'; cohortId: string; name: string }
	| { type: 'assignCrew'; cohortId: string; userId: string; crewId: string | null }
	| { type: 'applyToJoin'; name: string; contact: string; link?: string; words?: string; courseId?: string; locale: Locale }
	| { type: 'decideApplication'; cohortId: string; applicationId: string; accept: boolean; codeHash: string };

type Of<T extends DoorsCommand['type']> = Extract<DoorsCommand, { type: T }>;

/** Applications one visitor may send in a day. */
export const APPLY_LIMIT = 3;
/** Days an invite made by accepting an application lasts. */
export const APPLICATION_INVITE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;
const LIMITS = { name: 80, crew: 40, crews: 12, contact: 200, link: 300, words: 200, days: 60 };

export const ID = /^[A-Za-z0-9-]{1,128}$/;
export const HASH = /^[a-f0-9]{64}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const at = (cohortId: string, rest = '') => `cohorts/${cohortId}${rest}`;
const memberPath = (cohortId: string, uid: string) => at(cohortId, `/members/${uid}`);
const privatePath = (cohortId: string, uid: string) => at(cohortId, `/private/${uid}`);

export function doorsNeeds(cmd: DoorsCommand, actor: Actor): string[] {
	switch (cmd.type) {
		case 'createInvite':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid)];
		case 'revokeInvite':
			return [memberPath(cmd.cohortId, actor.uid), `invites/${cmd.inviteId}`];
		case 'joinCohort':
			return [
				`invites/${cmd.codeHash}`,
				at(cmd.cohortId),
				memberPath(cmd.cohortId, actor.uid),
				privatePath(cmd.cohortId, actor.uid),
				`users/${actor.uid}`
			];
		case 'removeMember':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), memberPath(cmd.cohortId, cmd.userId)];
		case 'addMember':
			return [at(cmd.cohortId), `users/${cmd.userId}`, memberPath(cmd.cohortId, cmd.userId), privatePath(cmd.cohortId, cmd.userId)];
		case 'setPaid':
			return [memberPath(cmd.cohortId, actor.uid), privatePath(cmd.cohortId, cmd.userId)];
		case 'createCrew':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid)];
		case 'assignCrew':
			return [at(cmd.cohortId), memberPath(cmd.cohortId, actor.uid), memberPath(cmd.cohortId, cmd.userId)];
		case 'setGithubLogin':
		case 'setUpOwner':
			return [`users/${actor.uid}`];
		case 'applyToJoin':
			return [`rates/${actor.uid}`];
		case 'decideApplication':
			return [memberPath(cmd.cohortId, actor.uid), `applications/${cmd.applicationId}`];
	}
}

export function applyDoors(state: Docs, actor: Actor, cmd: DoorsCommand, now: string, newId: () => string): Result {
	switch (cmd.type) {
		case 'createInvite':
			return createInvite(state, actor, cmd, now);
		case 'revokeInvite':
			return revokeInvite(state, actor, cmd);
		case 'joinCohort':
			return joinCohort(state, actor, cmd, now, newId);
		case 'removeMember':
			return removeMember(state, actor, cmd, now, newId);
		case 'addMember':
			return addMember(state, actor, cmd, now, newId);
		case 'setPaid':
			return setPaid(state, actor, cmd);
		case 'createCrew':
			return createCrew(state, actor, cmd, newId);
		case 'assignCrew':
			return assignCrew(state, actor, cmd);
		case 'setGithubLogin':
			return setGithubLogin(state, actor, cmd);
		case 'setUpOwner':
			return setUpOwner(state, actor, cmd, now);
		case 'applyToJoin':
			return applyToJoin(state, actor, cmd, now, newId);
		case 'decideApplication':
			return decideApplication(state, actor, cmd, now);
	}
}

// ── Who may ──────────────────────────────────────────────────────────

function read<T>(state: Docs, path: string): T | null {
	return (state[path] as T | null | undefined) ?? null;
}

/** The owner, or an active guide of this cohort. Returns whether they are the owner. */
export function mustGuide(state: Docs, actor: Actor, cohortId: string): { owner: boolean } {
	const me = read<Member>(state, memberPath(cohortId, actor.uid));
	const owner = actor.owner || (me?.active === true && me.role === 'owner');
	if (owner) return { owner };
	if (me?.active && me.role === 'guide') return { owner: false };
	throw new Refused('refused.notGuide');
}

// ── Invites ──────────────────────────────────────────────────────────

function newInvite(
	cmd: { cohortId: string; role: Invite['role']; many: boolean; codeHash: string },
	actor: Actor,
	now: string,
	days: number,
	extra: Partial<Invite> = {}
): Invite {
	if (!HASH.test(cmd.codeHash)) throw new Refused('refused.badInput');
	return {
		id: cmd.codeHash,
		cohortId: cmd.cohortId,
		role: cmd.role,
		many: cmd.many,
		expiresAt: new Date(Date.parse(now) + days * DAY_MS).toISOString(),
		createdBy: actor.uid,
		createdAt: now,
		uses: [],
		revoked: false,
		...extra
	};
}

function createInvite(state: Docs, actor: Actor, cmd: Of<'createInvite'>, now: string): Result {
	const { owner } = mustGuide(state, actor, cmd.cohortId);
	if (!read<Cohort>(state, at(cmd.cohortId))) throw new Refused('refused.noCohort');
	if (cmd.role === 'guide' && !owner) throw new Refused('refused.notOwner');
	if (!Number.isInteger(cmd.days) || cmd.days < 1 || cmd.days > LIMITS.days) {
		throw new Refused('refused.badDays', { max: LIMITS.days });
	}
	const extra: Partial<Invite> = {};
	if (cmd.email !== undefined && cmd.email.trim() !== '') {
		const email = cmd.email.trim().toLowerCase();
		if (!EMAIL.test(email) || email.length > LIMITS.contact) throw new Refused('refused.badEmail');
		extra.email = email;
	}
	return { docs: { [`invites/${cmd.codeHash}`]: newInvite(cmd, actor, now, cmd.days, extra) }, events: [] };
}

function revokeInvite(state: Docs, actor: Actor, cmd: Of<'revokeInvite'>): Result {
	const { owner } = mustGuide(state, actor, cmd.cohortId);
	const invite = read<Invite>(state, `invites/${cmd.inviteId}`);
	if (!invite || invite.cohortId !== cmd.cohortId) throw new Refused('invite.unknown');
	if (invite.role === 'guide' && !owner) throw new Refused('refused.notOwner');
	if (invite.revoked) return { docs: {}, events: [] };
	return { docs: { [`invites/${cmd.inviteId}`]: { ...invite, revoked: true } }, events: [] };
}

/** Why an invite cannot be used now, or null. The join page asks before anyone signs in. */
export function inviteProblem(invite: Invite | null, now: string): string | null {
	if (!invite) return 'invite.unknown';
	if (invite.revoked) return 'invite.revoked';
	if (now >= invite.expiresAt) return 'invite.expired';
	if (!invite.many && invite.uses.length > 0) return 'invite.used';
	return null;
}

// ── Joining ──────────────────────────────────────────────────────────

function joinCohort(state: Docs, actor: Actor, cmd: Of<'joinCohort'>, now: string, newId: () => string): Result {
	// First, before reading anything: under 18 waits for phase 9b and UNDER_18_OPEN.
	if (cmd.adult !== true) throw new Refused('join.notYet');
	if (cmd.agree !== true) throw new Refused('join.mustAgree');

	const invite = read<Invite>(state, `invites/${cmd.codeHash}`);
	const cohort = read<Cohort>(state, at(cmd.cohortId));
	if (!invite || !cohort || invite.cohortId !== cmd.cohortId) throw new Refused('invite.unknown');
	if (cohort.ages !== 'adult') throw new Refused('join.notYet');

	const already = read<Member>(state, memberPath(cmd.cohortId, actor.uid));
	if (already?.active) return { docs: {}, events: [] };
	if (already) throw new Refused('join.removed');

	const problem = inviteProblem(invite, now);
	const usedByMe = invite.uses.some((u) => u.userId === actor.uid);
	if (problem && !(problem === 'invite.used' && usedByMe)) throw new Refused(problem);
	if (invite.email && invite.email !== cmd.email?.trim().toLowerCase()) throw new Refused('invite.otherEmail');

	const me = read<User>(state, `users/${actor.uid}`);
	const name = cmd.name.trim();
	if (!me && (!name || name.length > LIMITS.name)) throw new Refused('refused.badName', { max: LIMITS.name });

	const user: User = me
		? {
				...me,
				cohortIds: [...new Set([...(me.cohortIds ?? []), cmd.cohortId])],
				agreedAt: now,
				voiceMayBeRecorded: cmd.voiceMayBeRecorded,
				voiceSaidAt: now,
				...(cmd.githubLogin ? { githubLogin: cmd.githubLogin } : {})
			}
		: {
				id: actor.uid,
				name,
				email: cmd.email?.trim().toLowerCase() ?? '',
				locale: cmd.locale,
				agreedAt: now,
				voiceMayBeRecorded: cmd.voiceMayBeRecorded,
				voiceSaidAt: now,
				ageBand: 'adult',
				cohortIds: [cmd.cohortId],
				...(cmd.githubLogin ? { githubLogin: cmd.githubLogin } : {}),
				createdAt: now
			};
	const member: Member = {
		userId: actor.uid,
		name: user.name,
		role: invite.role,
		level: 'apprentice',
		away: false,
		active: true
	};
	const own: MemberPrivate = { userId: actor.uid, paid: false, pauses: [] };
	return {
		docs: {
			...seatIn(cohort, actor.uid, invite.role),
			[`users/${actor.uid}`]: user,
			[memberPath(cmd.cohortId, actor.uid)]: member,
			[privatePath(cmd.cohortId, actor.uid)]: own,
			[`invites/${cmd.codeHash}`]: { ...invite, uses: [...invite.uses, { userId: actor.uid, name: user.name, at: now }] }
		},
		events: [{ cohortId: cmd.cohortId, event: event(newId(), actor, 'member_joined', now, { userId: actor.uid }) }]
	};
}

/** The server reads the login from GitHub itself, never from the browser. */
function setGithubLogin(state: Docs, actor: Actor, cmd: Of<'setGithubLogin'>): Result {
	const me = read<User>(state, `users/${actor.uid}`);
	if (!me) throw new Refused('refused.noUser');
	if (!/^[A-Za-z0-9-]{1,39}$/.test(cmd.githubLogin)) throw new Refused('refused.badInput');
	if (me.githubLogin === cmd.githubLogin) return { docs: {}, events: [] };
	return { docs: { [`users/${actor.uid}`]: { ...me, githubLogin: cmd.githubLogin } }, events: [] };
}

/** Run by `npm run owner:grant`: the owner gets an account record before any cohort exists. */
function setUpOwner(state: Docs, actor: Actor, cmd: Of<'setUpOwner'>, now: string): Result {
	if (!actor.owner) throw new Refused('refused.notOwner');
	if (read<User>(state, `users/${actor.uid}`)) return { docs: {}, events: [] };
	const user: User = {
		id: actor.uid,
		name: cmd.name.trim().slice(0, LIMITS.name) || cmd.email,
		email: cmd.email.toLowerCase(),
		locale: cmd.locale,
		agreedAt: now,
		voiceMayBeRecorded: true,
		ageBand: 'adult',
		cohortIds: [],
		createdAt: now
	};
	return { docs: { [`users/${actor.uid}`]: user }, events: [] };
}

// ── The guide desk ───────────────────────────────────────────────────

/** The workshops someone sits in: their seats are freed when they are removed. */
export const seatsOfMember = (state: Docs, c: string, uid: string): string[] =>
	((state[at(c)] as Cohort | null)?.crews ?? []).filter((x) => x.workshopId && x.memberIds.includes(uid)).map((x) => `cohorts/${c}/workshops/${x.workshopId}`);

/** Off their seat in the group, off every crew (later places grant access by crew), and off each workshop. */
export function standUp(state: Docs, cohortId: string, them: Member): Result['docs'] {
	const uid = them.userId;
	const cohort = read<Cohort>(state, at(cohortId));
	const { crewId: _crew, seats: _seats, left: _left, ...rest } = them;
	const docs: Result['docs'] = { [memberPath(cohortId, uid)]: { ...rest, active: false } };
	if (cohort && (cohort.seated?.includes(uid) || cohort.crews.some((c) => c.memberIds.includes(uid)))) {
		docs[at(cohortId)] = {
			...cohort,
			...(cohort.seated ? { seated: cohort.seated.filter((id) => id !== uid) } : {}),
			crews: cohort.crews.map((c) => ({ ...c, memberIds: c.memberIds.filter((id) => id !== uid) }))
		};
	}
	for (const path of seatsOfMember(state, cohortId, uid)) {
		const w = state[path] as Workshop | null | undefined;
		if (!w) continue;
		const { [uid]: _w, ...works } = w.works ?? {};
		docs[path] = { ...w, memberIds: w.memberIds.filter((u) => u !== uid), parts: Object.fromEntries(Object.entries(w.parts ?? {}).filter(([p, u]) => u !== uid || w.told?.[p])), marks: Object.fromEntries(Object.entries(w.marks ?? {}).filter(([p]) => w.parts?.[p] !== uid || w.told?.[p])), works };
	}
	return docs;
}
/** A seat was freed in a full group: everyone in its line is told. The first to sit has it. */
export function seatFreed(was: Cohort | null, next: Cohort | null, actor: Actor, now: string, newId: () => string): Result['docs'] {
	if (!was?.seats || !next?.seats || !next.waiting?.length || (was.seated?.length ?? 0) < was.seats || (next.seated?.length ?? 0) >= next.seats) return {};
	return Object.fromEntries(next.waiting.map((uid) => {
		const id = newId();
		return [`users/${uid}/notices/${id}`, { id, kind: 'answer', cohortId: next.id, text: 'notice.seatFree', vars: { group: next.name }, href: `/g/${next.id}`, at: now, by: actor.uid } satisfies Notice];
	}));
}
/** A seat for someone who comes in by an invite or by the owner's hand: a group with seats is never over full. */
function seatIn(cohort: Cohort, uid: string, role: Member['role']): Result['docs'] {
	if (!cohort.seats || role !== 'member' || cohort.seated?.includes(uid)) return {};
	if ((cohort.seated?.length ?? 0) >= cohort.seats) throw new Refused('group.full');
	return { [at(cohort.id)]: { ...cohort, seated: [...(cohort.seated ?? []), uid] } };
}

function removeMember(state: Docs, actor: Actor, cmd: Of<'removeMember'>, now: string, newId: () => string): Result {
	const { owner } = mustGuide(state, actor, cmd.cohortId);
	const them = read<Member>(state, memberPath(cmd.cohortId, cmd.userId));
	if (!them) throw new Refused('refused.noMember');
	if (them.role !== 'member' && !owner) throw new Refused('refused.notOwner');
	if (cmd.userId === actor.uid) throw new Refused('refused.notSelf');
	if (!them.active) return { docs: {}, events: [] };
	const docs = standUp(state, cmd.cohortId, them);
	return {
		docs: { ...docs, ...seatFreed(read<Cohort>(state, at(cmd.cohortId)), (docs[at(cmd.cohortId)] as Cohort | undefined) ?? null, actor, now, newId) },
		events: [{ cohortId: cmd.cohortId, event: event(newId(), actor, 'member_removed', now, { userId: cmd.userId }) }]
	};
}

function addMember(state: Docs, actor: Actor, cmd: Of<'addMember'>, now: string, newId: () => string): Result {
	if (!actor.owner) throw new Refused('refused.notOwner');
	const cohort = read<Cohort>(state, at(cmd.cohortId));
	const user = read<User>(state, `users/${cmd.userId}`);
	if (!cohort || !user) throw new Refused('refused.notFound');
	// The same doors as an invite: an adult cohort, an adult who has agreed to the network rules.
	if (cohort.ages !== 'adult' || user.ageBand !== 'adult') throw new Refused('join.notYet');
	if (!user.agreedAt) throw new Refused('join.mustAgree');
	const was = read<Member>(state, memberPath(cmd.cohortId, cmd.userId));
	if (was?.active) return { docs: {}, events: [] };
	const member: Member = { ...(was ?? { userId: user.id, role: 'member', level: 'apprentice', away: false }), name: user.name, active: true } as Member;
	const own = read<MemberPrivate>(state, privatePath(cmd.cohortId, cmd.userId)) ?? { userId: user.id, paid: false, pauses: [] };
	return {
		docs: {
			...seatIn(cohort, user.id, member.role),
			[`users/${cmd.userId}`]: { ...user, cohortIds: [...new Set([...(user.cohortIds ?? []), cmd.cohortId])] },
			[memberPath(cmd.cohortId, cmd.userId)]: member,
			[privatePath(cmd.cohortId, cmd.userId)]: own
		},
		events: [{ cohortId: cmd.cohortId, event: event(newId(), actor, 'member_joined', now, { userId: cmd.userId }) }]
	};
}

function setPaid(state: Docs, actor: Actor, cmd: Of<'setPaid'>): Result {
	mustGuide(state, actor, cmd.cohortId);
	const own = read<MemberPrivate>(state, privatePath(cmd.cohortId, cmd.userId));
	if (!own) throw new Refused('refused.noMember');
	if (own.paid === cmd.paid) return { docs: {}, events: [] };
	return { docs: { [privatePath(cmd.cohortId, cmd.userId)]: { ...own, paid: cmd.paid } }, events: [] };
}

function createCrew(state: Docs, actor: Actor, cmd: Of<'createCrew'>, newId: () => string): Result {
	mustGuide(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, at(cmd.cohortId));
	if (!cohort) throw new Refused('refused.noCohort');
	const name = cmd.name.trim();
	if (!name || name.length > LIMITS.crew) throw new Refused('refused.badName', { max: LIMITS.crew });
	if (cohort.crews.filter((c) => !c.workshopId).length >= LIMITS.crews) throw new Refused('refused.tooManyCrews', { max: LIMITS.crews });
	if (cohort.crews.some((c) => c.name.toLowerCase() === name.toLowerCase())) throw new Refused('refused.crewExists');
	const crew: Crew = { id: newId(), name, memberIds: [] };
	return { docs: { [at(cmd.cohortId)]: { ...cohort, crews: [...cohort.crews, crew] } }, events: [] };
}

function assignCrew(state: Docs, actor: Actor, cmd: Of<'assignCrew'>): Result {
	mustGuide(state, actor, cmd.cohortId);
	const cohort = read<Cohort>(state, at(cmd.cohortId));
	const them = read<Member>(state, memberPath(cmd.cohortId, cmd.userId));
	if (!cohort) throw new Refused('refused.noCohort');
	if (!them?.active) throw new Refused('refused.noMember');
	if (cmd.crewId !== null && !cohort.crews.some((c) => c.id === cmd.crewId && !c.workshopId)) throw new Refused('refused.noCrew');

	const crews = cohort.crews.map((c) => {
		// A workshop's team is by seats, not moved from here.
		if (c.workshopId) return c;
		const others = c.memberIds.filter((id) => id !== cmd.userId);
		return { ...c, memberIds: c.id === cmd.crewId ? [...others, cmd.userId] : others };
	});
	const { crewId: _old, ...rest } = them;
	const member: Member = cmd.crewId === null ? rest : { ...rest, crewId: cmd.crewId };
	return { docs: { [at(cmd.cohortId)]: { ...cohort, crews }, [memberPath(cmd.cohortId, cmd.userId)]: member }, events: [] };
}

// ── The public application ──────────────────────────────────────────

export function wordCount(s: string): number {
	return s.trim().split(/\s+/).filter(Boolean).length;
}

function applyToJoin(state: Docs, actor: Actor, cmd: Of<'applyToJoin'>, now: string, newId: () => string): Result {
	// Counted first, so refused sends still cannot be repeated without limit.
	const rate = read<Rate>(state, `rates/${actor.uid}`);
	const sameDay = rate !== null && Date.parse(now) - Date.parse(rate.windowStart) < DAY_MS;
	if (sameDay && rate.count >= APPLY_LIMIT) throw new Refused('apply.tooMany');

	const name = cmd.name.trim();
	const contact = cmd.contact.trim();
	const link = cmd.link?.trim() || undefined;
	const words = cmd.words?.trim() || undefined;
	if (!name || name.length > LIMITS.name) throw new Refused('refused.badName', { max: LIMITS.name });
	if (contact.length < 3 || contact.length > LIMITS.contact) throw new Refused('apply.badContact');
	if (link && (!/^https?:\/\/\S{3,}$/i.test(link) || link.length > LIMITS.link)) throw new Refused('apply.badLink');
	if (words && (wordCount(words) > LIMITS.words || words.length > LIMITS.words * 20)) {
		throw new Refused('apply.tooLong', { max: LIMITS.words });
	}
	if (!link && !words) throw new Refused('apply.needWork');

	const id = newId();
	const application: Application = {
		id,
		name,
		contact,
		...(link ? { link } : {}),
		...(words ? { words } : {}),
		...(cmd.courseId ? { courseId: cmd.courseId } : {}),
		locale: cmd.locale,
		at: now,
		status: 'new'
	};
	const next: Rate = sameDay ? { windowStart: rate.windowStart, count: rate.count + 1 } : { windowStart: now, count: 1 };
	return { docs: { [`applications/${id}`]: application, [`rates/${actor.uid}`]: next }, events: [] };
}

function decideApplication(state: Docs, actor: Actor, cmd: Of<'decideApplication'>, now: string): Result {
	mustGuide(state, actor, cmd.cohortId);
	const application = read<Application>(state, `applications/${cmd.applicationId}`);
	if (!application) throw new Refused('apply.unknown');
	if (application.status !== 'new') throw new Refused('apply.decided');
	if (!cmd.accept) {
		return {
			docs: { [`applications/${cmd.applicationId}`]: { ...application, status: 'declined', decidedBy: actor.uid } },
			events: []
		};
	}
	const invite = newInvite({ cohortId: cmd.cohortId, role: 'member', many: false, codeHash: cmd.codeHash }, actor, now, APPLICATION_INVITE_DAYS, {
		applicationId: application.id
	});
	return {
		docs: {
			[`applications/${cmd.applicationId}`]: {
				...application,
				status: 'accepted',
				decidedBy: actor.uid,
				inviteId: invite.id
			},
			[`invites/${invite.id}`]: invite
		},
		events: []
	};
}

function event(id: string, actor: Actor, type: string, when: string, refs: Event['refs'] = {}): Event {
	return { id, actorId: actor.uid, type, refs, at: when };
}

// ── Untrusted input ─────────────────────────────────────────────────

/**
 * The doors commands a browser may send to POST /api/command. `codeHash` is left
 * empty for the server to fill. Joining and applying have their own pages.
 */
export function parseDoors(c: Record<string, unknown>, bad: () => never): DoorsCommand | null {
	const str = (v: unknown, max: number): string => (typeof v === 'string' && v.length <= max ? v : bad());
	const id = (v: unknown): string => {
		const s = str(v, 128);
		return ID.test(s) ? s : bad();
	};
	const bool = (v: unknown): boolean => (typeof v === 'boolean' ? v : bad());
	switch (c.type) {
		case 'createInvite':
			return {
				type: 'createInvite',
				cohortId: id(c.cohortId),
				role: c.role === 'guide' || c.role === 'member' ? c.role : bad(),
				...(c.email === undefined || c.email === '' ? {} : { email: str(c.email, 200) }),
				many: bool(c.many),
				days: typeof c.days === 'number' ? c.days : bad(),
				codeHash: ''
			};
		case 'revokeInvite': {
			const inviteId = str(c.inviteId, 64);
			return { type: 'revokeInvite', cohortId: id(c.cohortId), inviteId: HASH.test(inviteId) ? inviteId : bad() };
		}
		case 'removeMember':
			return { type: 'removeMember', cohortId: id(c.cohortId), userId: id(c.userId) };
		case 'addMember':
			return { type: 'addMember', cohortId: id(c.cohortId), userId: id(c.userId) };
		case 'setPaid':
			return { type: 'setPaid', cohortId: id(c.cohortId), userId: id(c.userId), paid: bool(c.paid) };
		case 'createCrew':
			return { type: 'createCrew', cohortId: id(c.cohortId), name: str(c.name, 200) };
		case 'assignCrew':
			return {
				type: 'assignCrew',
				cohortId: id(c.cohortId),
				userId: id(c.userId),
				crewId: c.crewId === null ? null : id(c.crewId)
			};
		case 'decideApplication':
			return {
				type: 'decideApplication',
				cohortId: id(c.cohortId),
				applicationId: id(c.applicationId),
				accept: bool(c.accept),
				codeHash: ''
			};
		default:
			return null;
	}
}
