// In your corner, on the server: the week page a supporter sees, made from what the member
// shipped. The member's preview ("see exactly what they see") calls the same function and the
// page draws it with the same component. Only what the member turned on leaves the server;
// never other members' work or names, messages, recordings or what the member wrote on a lesson.

import type { Card, Cohort, Course, LiveSession, Member, MemberPrivate, OpenNight, Support, Try, User } from '#lib/domain/types.ts';
import { canSee } from '#lib/domain/corner.ts';
import { courseWeek, isAway } from '#lib/domain/today.ts';
import { lessonKey } from '#lib/domain/page.ts';
import { db } from './firebase.ts';
import { readLesson } from './lessons.ts';

const DAY = 86_400_000;

export interface WeekView {
	supportId: string;
	memberName: string;
	supporterName: string;
	/** What the supporter is allowed to see, for the page to say what is not there. */
	shares: Support['shares'];
	cohortId: string | null;
	shipped: { key: string; title: string; url: string | null; tests: boolean; score: number[] | null }[];
	building: string | null;
	home: { question: string; lessonKey: string; lessonTitle: string } | null;
	coming: { startsAt: string; title: string; minutes: number }[];
	/** An open night where a work of the member stands. */
	night: { href: string; title: string; startsAt: string; on: boolean } | null;
	ended: boolean;
}

/** The member's cohort for the page: the first one they take part in as a member. */
async function cohortOf(member: User): Promise<{ cohort: Cohort; me: Member } | null> {
	for (const id of member.cohortIds ?? []) {
		const [c, m] = await db.getAll(db.doc(`cohorts/${id}`), db.doc(`cohorts/${id}/members/${member.id}`));
		const me = m.data() as Member | undefined;
		if (c.exists && me?.active && me.role === 'member') return { cohort: c.data() as Cohort, me };
	}
	return null;
}

export async function weekView(support: Support, now = new Date().toISOString()): Promise<WeekView> {
	const base: WeekView = { supportId: support.id, memberName: support.memberName, supporterName: support.supporterName, shares: support.shares, cohortId: null, shipped: [], building: null, home: null, coming: [], night: null, ended: !!support.endedAt };
	if (support.endedAt) return base;
	const member = (await db.doc(`users/${support.memberId}`).get()).data() as User | undefined;
	const seat = member ? await cohortOf(member) : null;
	if (!seat) return base;
	const { cohort, me } = seat;
	const c = cohort.id;
	const priv = (await db.doc(`cohorts/${c}/private/${support.memberId}`).get()).data() as MemberPrivate | undefined;
	// Away: a supporter sees nothing (atlas/IN_YOUR_CORNER.md), not even that.
	if (isAway(priv?.pauses)) return { ...base, cohortId: c };

	const view: WeekView = { ...base, cohortId: c };
	if (canSee(support, 'week') || canSee(support, 'try') || canSee(support, 'scores')) {
		const cards = (await db.collection(`cohorts/${c}/cards`).where('ownerId', '==', support.memberId).get()).docs.map((d) => d.data() as Card);
		const since = new Date(Date.parse(now) - 7 * DAY).toISOString();
		view.shipped = cards
			.filter((x) => x.stage === 'shipped' && x.movedAt >= since)
			.sort((a, b) => b.movedAt.localeCompare(a.movedAt))
			.map((x) => ({
				key: x.key,
				title: x.title,
				url: x.pr?.url ?? null,
				tests: x.pr?.checks === 'passed',
				score: canSee(support, 'scores') && x.score ? [x.score.works, x.score.clear, x.score.tested, x.score.explained] : null
			}));
		if (canSee(support, 'week')) view.building = cards.find((x) => x.stage === 'building' || x.stage === 'show' || x.stage === 'explain')?.title ?? null;
	}
	if (canSee(support, 'week')) {
		// "Ask this at home": this week's lesson's home line, or the member's own question.
		const week = Math.max(1, courseWeek(cohort, now));
		for (const id of cohort.courseIds) {
			const course = (await db.doc(`courses/${id}`).get()).data() as Course | undefined;
			const l = course?.lessons.find((x) => x.id && x.week === week);
			if (!l?.id) continue;
			const key = lessonKey(id, l.id);
			const own = priv?.homeQuestions?.[key];
			const question = own ?? (await readLesson(db, id, l.id, 'he'))?.lesson.home ?? '';
			if (question) {
				view.home = { question, lessonKey: key, lessonTitle: l.title };
				break;
			}
		}
	}
	if (canSee(support, 'sessions')) {
		const live = (await db.collection(`cohorts/${c}/live`).where('state', '==', 'planned').get()).docs.map((d) => d.data() as LiveSession);
		const titles = new Map<string, string>();
		for (const id of cohort.courseIds) for (const l of ((await db.doc(`courses/${id}`).get()).data() as Course | undefined)?.lessons ?? []) if (l.id) titles.set(lessonKey(id, l.id), l.title);
		view.coming = live
			.filter((s) => s.startsAt >= now && (!s.workshopId || !!me.seats?.includes(`w-${s.workshopId}`)))
			.sort((a, b) => a.startsAt.localeCompare(b.startsAt))
			.slice(0, 3)
			.map((s) => ({ startsAt: s.startsAt, title: titles.get(lessonKey(s.courseId, s.lessonId)) ?? '', minutes: s.minutes }));
	}
	if (canSee(support, 'demo')) {
		const nights = (await db.collection(`cohorts/${c}/nights`).where('state', 'in', ['planned', 'open']).get()).docs.map((d) => d.data() as OpenNight);
		const mine = nights.filter((n) => n.endsAt > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).flatMap((n) => n.works.filter((w) => w.uid === support.memberId && w.state === 'yes').map((w) => ({ n, w })))[0];
		if (mine) view.night = { href: `/night/${mine.n.link}?by=${mine.w.key}`, title: mine.n.title, startsAt: mine.n.startsAt, on: mine.n.state === 'open' };
	}
	return view;
}

/** What supporters wrote after trying the member's work, newest first. */
export async function triesFor(supports: Support[]): Promise<(Try & { name: string })[]> {
	const all = await Promise.all(supports.map(async (s) => (await db.collection(`supports/${s.id}/tries`).orderBy('at', 'desc').limit(10).get()).docs.map((d) => ({ ...(d.data() as Try), name: s.supporterName }))));
	return all.flat().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
}
