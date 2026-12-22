// In your corner (phase 9b, atlas/IN_YOUR_CORNER.md), the part for everyone: a member invites
// someone to see what they make. The supporter is not a member: they have no user document and
// no cohort, only their supports. Each item is off until the member turns it on. Under 18 is
// post-MVP (SCOPE.md): only adults invite for now. Pure: time and ids come in.

import { Refused } from './types.ts';
import type { Card, MemberPrivate, Notice, Support, SupportInvite, SupportItem, Try, User } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';
import { cardPath } from './board.ts';
import { userNoticePath } from './today.ts';

export const CORNER = { max: 3, days: 14, name: 80, line: 300, home: 200 };
/** What a member can turn on for a supporter now. `demo`: open nights where a work of theirs stands (phase 24). */
export const SUPPORTER_SHARES: SupportItem[] = ['week', 'try', 'scores', 'sessions', 'demo'];

export const supportPath = (id: string) => `supports/${id}`;
export const supportInvitePath = (hash: string) => `supportInvites/${hash}`;

/** Whether a supporter may see an item now: the support is on, and the member turned the item on. */
export function canSee(s: Pick<Support, 'shares' | 'endedAt'> | null | undefined, item: SupportItem): boolean {
	return !!s && !s.endedAt && s.shares.includes(item);
}

export type CornerCommand =
	| { type: 'inviteSupporter'; codeHash: string; shares: SupportItem[] }
	| { type: 'acceptSupport'; codeHash: string; memberId: string; name: string }
	| { type: 'setShares'; supportId: string; shares: SupportItem[] }
	/** `memberId` names whose list it leaves, so a supporter leaving keeps the member's count right. */
	| { type: 'endSupport'; supportId: string; memberId: string }
	| { type: 'setHomeQuestion'; cohortId: string; lessonKey: string; text: string }
	| { type: 'tryWork'; supportId: string; cohortId: string; cardKey: string; line: string };

export const CORNER_TYPES = new Set<string>(['inviteSupporter', 'acceptSupport', 'setShares', 'endSupport', 'setHomeQuestion', 'tryWork']);

export function cornerNeeds(cmd: CornerCommand, actor: Actor): string[] {
	switch (cmd.type) {
		case 'inviteSupporter':
			return [`users/${actor.uid}`, supportInvitePath(cmd.codeHash)];
		case 'acceptSupport':
			return [supportInvitePath(cmd.codeHash), `users/${cmd.memberId}`];
		case 'setShares':
			return [supportPath(cmd.supportId)];
		case 'endSupport':
			return [supportPath(cmd.supportId), `users/${cmd.memberId}`];
		case 'setHomeQuestion':
			return [`cohorts/${cmd.cohortId}/members/${actor.uid}`, `cohorts/${cmd.cohortId}/private/${actor.uid}`];
		case 'tryWork':
			return [supportPath(cmd.supportId), cardPath(cmd.cohortId, cmd.cardKey), `users/${actor.uid}`];
	}
}

export function applyCorner(state: Docs, actor: Actor, cmd: CornerCommand, now: string, newId: () => string): Result {
	const one = (path: string, doc: object | null): Result => ({ docs: { [path]: doc }, events: [] });
	switch (cmd.type) {
		case 'inviteSupporter': {
			const me = state[`users/${actor.uid}`] as User | null;
			if (!me) throw new Refused('refused.noUser');
			if (me.ageBand !== 'adult') throw new Refused('refused.cornerAdult');
			if ((me.corner ?? []).length >= CORNER.max) throw new Refused('refused.cornerFull', { max: CORNER.max });
			if (state[supportInvitePath(cmd.codeHash)]) throw new Refused('refused.badInput');
			const invite: SupportInvite = {
				id: cmd.codeHash,
				memberId: actor.uid,
				memberName: me.name,
				shares: shares(cmd.shares),
				createdAt: now,
				expiresAt: new Date(Date.parse(now) + CORNER.days * 86_400_000).toISOString()
			};
			return one(supportInvitePath(cmd.codeHash), invite);
		}
		case 'acceptSupport': {
			const invite = state[supportInvitePath(cmd.codeHash)] as SupportInvite | null;
			const member = state[`users/${cmd.memberId}`] as User | null;
			if (!invite || invite.memberId !== cmd.memberId || !member) throw new Refused('corner.unknown');
			if (invite.revoked || invite.usedBy || invite.expiresAt < now) throw new Refused('corner.used');
			if (actor.uid === invite.memberId) throw new Refused('corner.self');
			if ((member.corner ?? []).length >= CORNER.max) throw new Refused('refused.cornerFull', { max: CORNER.max });
			const name = cmd.name.trim();
			if (!name || name.length > CORNER.name) throw new Refused('refused.badName', { max: CORNER.name });
			const id = newId();
			const support: Support = { id, memberId: member.id, supporterId: actor.uid, kind: 'supporter', shares: invite.shares, from: now, supporterName: name, memberName: member.name };
			const notice: Notice = { id: newId(), kind: 'waits', cohortId: member.cohortIds[0] ?? '', text: 'notice.cornerJoined', vars: { name }, href: '/me/corner', at: now, by: actor.uid };
			return {
				docs: {
					[supportPath(id)]: support,
					[supportInvitePath(cmd.codeHash)]: { ...invite, usedBy: actor.uid },
					[`users/${member.id}`]: { ...member, corner: [...(member.corner ?? []), id] },
					[userNoticePath(member.id, notice.id)]: notice
				},
				events: []
			};
		}
		case 'setShares': {
			const s = state[supportPath(cmd.supportId)] as Support | null;
			if (!s || s.memberId !== actor.uid) throw new Refused('refused.notFound');
			if (s.endedAt) throw new Refused('corner.ended');
			return one(supportPath(s.id), { ...s, shares: shares(cmd.shares) });
		}
		case 'endSupport': {
			// The member ends it at once; a supporter may also leave. The other is told only that it ended.
			const s = state[supportPath(cmd.supportId)] as Support | null;
			if (!s || s.memberId !== cmd.memberId || (s.memberId !== actor.uid && s.supporterId !== actor.uid)) throw new Refused('refused.notFound');
			if (s.endedAt) return { docs: {}, events: [] };
			const member = state[`users/${s.memberId}`] as User | null;
			return {
				docs: {
					[supportPath(s.id)]: { ...s, endedAt: now },
					...(member ? { [`users/${member.id}`]: { ...member, corner: (member.corner ?? []).filter((x) => x !== s.id) } } : {})
				},
				events: []
			};
		}
		case 'setHomeQuestion': {
			const me = state[`cohorts/${cmd.cohortId}/members/${actor.uid}`];
			if (!me) throw new Refused('refused.notInCohort');
			const priv = (state[`cohorts/${cmd.cohortId}/private/${actor.uid}`] as MemberPrivate | null) ?? { userId: actor.uid, paid: false, pauses: [] };
			const text = cmd.text.trim();
			if (text.length > CORNER.home) throw new Refused('refused.tooLong', { max: CORNER.home });
			const { [cmd.lessonKey]: _old, ...rest } = priv.homeQuestions ?? {};
			return one(`cohorts/${cmd.cohortId}/private/${actor.uid}`, { ...priv, homeQuestions: text ? { ...rest, [cmd.lessonKey]: text } : rest });
		}
		case 'tryWork': {
			const s = state[supportPath(cmd.supportId)] as Support | null;
			if (!s || s.supporterId !== actor.uid || !canSee(s, 'try')) throw new Refused('refused.notFound');
			const card = state[cardPath(cmd.cohortId, cmd.cardKey)] as Card | null;
			if (!card || card.ownerId !== s.memberId || card.stage !== 'shipped') throw new Refused('refused.notFound');
			const line = cmd.line.trim();
			if (!line || line.length > CORNER.line) throw new Refused('refused.tooLong', { max: CORNER.line });
			const tried: Try = { id: newId(), cohortId: cmd.cohortId, cardKey: card.key, line, at: now };
			const notice: Notice = { id: newId(), kind: 'waits', cohortId: cmd.cohortId, text: 'notice.tried', vars: { name: s.supporterName, key: card.key }, href: '/me/corner', at: now, by: actor.uid };
			return { docs: { [`supports/${s.id}/tries/${tried.id}`]: tried, [userNoticePath(s.memberId, notice.id)]: notice }, events: [] };
		}
	}
}

const shares = (items: SupportItem[]) => SUPPORTER_SHARES.filter((x) => items.includes(x));

export function parseCorner(c: Record<string, unknown>, bad: () => never): CornerCommand | null {
	if (typeof c.type !== 'string' || !CORNER_TYPES.has(c.type)) return null;
	const ID = /^[A-Za-z0-9-]{1,128}$/;
	const id = (v: unknown) => (typeof v === 'string' && ID.test(v) ? v : bad());
	const hash = (v: unknown) => (typeof v === 'string' && /^[a-f0-9]{64}$/.test(v) ? v : bad());
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : bad());
	const items = (v: unknown) => (Array.isArray(v) && v.every((x) => SUPPORTER_SHARES.includes(x as SupportItem)) ? (v as SupportItem[]) : bad());
	switch (c.type) {
		case 'inviteSupporter':
			return { type: 'inviteSupporter', codeHash: hash(c.codeHash), shares: items(c.shares) };
		case 'acceptSupport':
			return { type: 'acceptSupport', codeHash: hash(c.codeHash), memberId: id(c.memberId), name: str(c.name, 200) };
		case 'setShares':
			return { type: 'setShares', supportId: id(c.supportId), shares: items(c.shares) };
		case 'endSupport':
			return { type: 'endSupport', supportId: id(c.supportId), memberId: id(c.memberId) };
		case 'setHomeQuestion': {
			const key = str(c.lessonKey, 140);
			if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(key)) bad();
			return { type: 'setHomeQuestion', cohortId: id(c.cohortId), lessonKey: key, text: str(c.text, 1000) };
		}
		case 'tryWork': {
			const key = str(c.cardKey, 12);
			if (!/^[A-Z]{2,5}-\d{1,6}$/.test(key)) bad();
			return { type: 'tryWork', supportId: id(c.supportId), cohortId: id(c.cohortId), cardKey: key, line: str(c.line, 1000) };
		}
	}
	return null;
}
