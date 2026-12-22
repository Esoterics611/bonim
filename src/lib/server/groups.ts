// Groups as people see them (atlas/ONBOARDING.md, step 2). What a stranger gets from here: the evening,
// the seats, who guides, and the first letter of those who agreed to it. Never a name or an address.

import type { Firestore } from 'firebase-admin/firestore';
import { inviteProblem } from '#lib/domain/doors.ts';
import { askPath, groupState, isGroup, seatProblem, seatsLeft, weekNow, type Group } from '#lib/domain/groups.ts';
import { fieldOf, triesOf } from '#lib/domain/path.ts';
import type { Cohort, Course, Door, Field, GroupAsk, Invite, LiveSession, Member, MemberPrivate, Reading } from '#lib/domain/types.ts';
import { CODE, hashOf } from './codes.ts';
import { lessonsOf } from './kept-lessons.ts';

export interface GroupCard {
	id: string;
	courseId: string;
	title: string;
	question: string;
	field: Field;
	tone: 'full' | 'pale' | 'ink';
	/** 0 is Sunday. */
	day: number;
	time: string;
	minutes: number;
	startsOn: string;
	/** 0: it has not begun. */
	week: number;
	seats: number;
	left: number;
	state: 'open' | 'full' | 'closed';
	door: Door;
	/** Those who sit, in the order they came. Empty: they did not agree to be shown. */
	letters: string[];
}
const ID = /^[A-Za-z0-9-]{1,128}$/;
const letterOf = (name: string) => [...name.trim()][0] ?? '';

function cardOf(c: Group, course: Course, members: Member[], now: string): GroupCard {
	const by = new Map(members.map((m) => [m.userId, m]));
	return {
		id: c.id, courseId: course.id, title: course.title.he ?? course.title.en, question: course.face?.question ?? course.title.he, field: fieldOf(course), tone: course.face?.tone ?? 'full',
		...c.evening, startsOn: c.startsOn, week: weekNow(c, now), seats: c.seats, left: seatsLeft(c), state: groupState(c, now), door: c.door,
		letters: c.seated.map((u) => (by.get(u)?.letter ? letterOf(by.get(u)!.name) : ''))
	};
}
const membersOf = async (db: Firestore, c: string) => (await db.collection(`cohorts/${c}/members`).get()).docs.map((d) => d.data() as Member);

/** The groups anyone can find, soonest first. One that is full stays, on its course's page only. */
export async function groupsOn(db: Firestore, now: string, courseId?: string): Promise<GroupCard[]> {
	const found = (await db.collection('cohorts').where('door', 'in', ['open', 'ask']).get()).docs.map((d) => d.data() as Cohort).filter(isGroup).filter((c) => (!courseId || c.courseIds[0] === courseId) && groupState(c, now) !== 'closed' && (courseId || seatsLeft(c) > 0));
	const cards = await Promise.all(found.map(async (c) => {
		const [course, members] = await Promise.all([db.doc(`courses/${c.courseIds[0]}`).get(), membersOf(db, c.id)]);
		return course.exists ? cardOf(c, course.data() as Course, members, now) : null;
	}));
	return cards.filter((x) => !!x).sort((a, b) => a.startsOn.localeCompare(b.startsOn) || a.time.localeCompare(b.time));
}

/** The card of one group, for the top of the pages that lead to a seat. `at`: /g/<id>/sit, or an invite's /join/<code>. */
export async function groupOf(db: Firestore, at: string): Promise<GroupCard | null> {
	const [, id] = /^\/g\/([A-Za-z0-9-]{1,128})\/sit$/.exec(at) ?? [];
	const [, code] = /^\/join\/([A-Za-z0-9_-]{32})$/.exec(at) ?? [];
	const invite = code ? ((await db.doc(`invites/${hashOf(code)}`).get()).data() as Invite | undefined) : undefined;
	if (!id && !invite) return null;
	const found = await read(db, id ?? invite!.cohortId);
	// A group behind a link is not shown to someone without it.
	return found && (invite || found.c.door !== 'link') ? cardOf(found.c, found.course, [], new Date().toISOString()) : null;
}
async function read(db: Firestore, id: string) {
	if (!ID.test(id)) return null;
	const c = (await db.doc(`cohorts/${id}`).get()).data() as Cohort | undefined;
	if (!isGroup(c)) return null;
	const course = (await db.doc(`courses/${c.courseIds[0]}`).get()).data() as Course | undefined;
	return course ? { c, course } : null;
}

export interface GroupView {
	card: GroupCard;
	guide: { name: string; line: string };
	/** Where I stand: not in, waiting for an answer, refused, at the table, or guiding it. */
	me: 'out' | 'asked' | 'no' | 'line' | 'in' | 'guide';
	/** In the line of a full group: my place in it. With a free seat I may sit, and this says why I was called. */
	place: number;
	/** Why nobody can sit now, as a dictionary key. */
	problem: string | null;
	/** For whoever is in: the address their calendar follows, without the site's own. */
	calendar: { path: string; evenings: string[] } | null;
	/** They came with an invite that works: the door is open to them. */
	key: string;
	/** At the table: everyone's letter, my place, and what there is to do until the first evening. */
	inside: null | {
		name: string;
		at: number;
		/** The next evening, as an instant. Null: none is planned. */
		next: string | null;
		evenings: number;
		first: { href: string; title: string; minutes: number; done: boolean } | null;
		begun: boolean;
	};
}
/** A group, for whoever looks. Null: there is no such group. `hidden`: it opens only with a link, and they have none. */
export async function groupView(db: Firestore, id: string, uid: string | null, code: string | null, now: string): Promise<GroupView | { hidden: { courseId: string; title: string } } | null> {
	const found = await read(db, id);
	if (!found) return null;
	const { c, course } = found;
	const [members, askDoc, inviteDoc] = await Promise.all([membersOf(db, id), uid ? db.doc(askPath(id, uid)).get() : null, code && CODE.test(code) ? db.doc(`invites/${hashOf(code)}`).get() : null]);
	const mine = members.find((m) => m.userId === uid && m.active);
	const invite = inviteDoc?.data() as Invite | undefined;
	const key = !!invite && invite.cohortId === id && invite.role === 'member' && !inviteProblem(invite, now);
	if (!mine && !key && c.door === 'link') return { hidden: { courseId: course.id, title: course.title.he ?? course.title.en } };
	const ask = askDoc?.data() as GroupAsk | undefined;
	const place = uid ? (c.waiting?.indexOf(uid) ?? -1) + 1 : 0;
	const me = mine ? (mine.role === 'member' ? 'in' : 'guide') : ask?.state === 'new' ? 'asked' : ask?.state === 'no' && !key ? 'no' : place && !seatsLeft(c) ? 'line' : 'out';
	const own = mine ? ((await db.doc(`cohorts/${id}/private/${uid}`).get()).data() as MemberPrivate | undefined)?.calendar : undefined;
	const ahead = own ? (await db.collection(`cohorts/${id}/live`).where('state', '==', 'planned').get()).docs.map((d) => d.data() as LiveSession).filter((s) => s.startsAt > now && !s.workshopId).map((s) => s.startsLocal).sort() : [];
	const card = cardOf(c, course, members, now);
	// At the table everyone knows everyone.
	if (mine) card.letters = c.seated.map((u) => letterOf(members.find((m) => m.userId === u)?.name ?? ''));
	return {
		card, me, place, key: key ? code! : '',
		calendar: own ? { path: `/calendar/${id}/${uid}/${own}.ics`, evenings: ahead } : null,
		guide: { name: members.find((m) => m.userId === c.guideId)?.name ?? '', line: c.line ?? '' },
		problem: me === 'out' ? seatProblem(c, now, key) : null,
		inside: me === 'in' ? await insideOf(db, c, course, mine!, now) : null
	};
}

async function insideOf(db: Firestore, c: Group, course: Course, me: Member, now: string): Promise<GroupView['inside']> {
	const [live, reading, pages] = await Promise.all([
		db.collection(`cohorts/${c.id}/live`).where('state', '==', 'planned').get(),
		db.doc(`cohorts/${c.id}/reading/${me.userId}`).get(),
		lessonsOf(db, course.id)
	]);
	const ahead = live.docs.map((d) => d.data() as LiveSession).filter((s) => s.startsAt > now && !s.workshopId).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
	const read = reading.data() as Reading | undefined;
	const [lessonId, at] = course.face?.open?.split('/') ?? [];
	const page = pages.find((l) => l.id === lessonId && l.locale === 'he') ?? pages.find((l) => l.id === lessonId);
	const first = page && triesOf(page).find((t) => t.at === at);
	const key = first ? `${course.id}/${lessonId}/${at}` : '';
	return {
		name: me.name, at: c.seated.indexOf(me.userId), next: ahead[0]?.startsAt ?? null, evenings: ahead.length,
		first: first ? { href: `/path/${key}?cohort=${c.id}`, title: first.title, minutes: first.minutes, done: !!read?.tries?.[key] || !!read?.done[`${course.id}/${lessonId}`] } : null,
		begun: weekNow(c, now) > 0
	};
}

/** Requests that wait for a guide's answer, oldest first. */
export const asksOf = async (db: Firestore, c: string): Promise<GroupAsk[]> =>
	(await db.collection(`cohorts/${c}/asks`).where('state', '==', 'new').get()).docs.map((d) => d.data() as GroupAsk).sort((a, b) => a.at.localeCompare(b.at));
/** Who waits in the line of a full group, in order, for its guide. */
export async function lineOf(db: Firestore, c: Cohort): Promise<{ userId: string; name: string; email: string }[]> {
	if (!c.waiting?.length) return [];
	const users = await db.getAll(...c.waiting.map((u) => db.doc(`users/${u}`)));
	return users.filter((u) => u.exists).map((u) => ({ userId: u.id, name: String(u.get('name') ?? ''), email: String(u.get('email') ?? '') }));
}
