// Who waits for which course (atlas/ONBOARDING.md, step 3). Someone with no account keeps a code in this
// browser, and can see and take back their own waiting with it. The database has only its hash.
import type { Cookies } from '@sveltejs/kit';
import type { Firestore } from 'firebase-admin/firestore';
import { oncePer, suits, waitIdOf, waitPath } from '#lib/domain/waits.ts';
import type { Hours, Wait } from '#lib/domain/types.ts';
import { hashOf } from './codes.ts';

const COOKIE = 'waits';
const YEAR_S = 365 * 86_400;
/** The waits this browser made: course, id, code. */
const kept = (cookies: Cookies) =>
	(cookies.get(COOKIE) ?? '').split('.').flatMap((x) => {
		const m = /^([a-z0-9-]{1,64})~([A-Za-z0-9-]{1,128})~([A-Za-z0-9_-]{32})$/.exec(x);
		return m ? [{ course: m[1], id: m[2], code: m[3] }] : [];
	});
const keep = (cookies: Cookies, all: ReturnType<typeof kept>) =>
	all.length ? cookies.set(COOKIE, all.slice(-12).map((x) => `${x.course}~${x.id}~${x.code}`).join('.'), { path: '/c', httpOnly: true, sameSite: 'lax', maxAge: YEAR_S }) : cookies.delete(COOKIE, { path: '/c' });
export const keepWait = (cookies: Cookies, course: string, id: string, code: string) => keep(cookies, [...kept(cookies).filter((x) => x.course !== course), { course, id, code }]);
export const dropWait = (cookies: Cookies, course: string) => keep(cookies, kept(cookies).filter((x) => x.course !== course));

export interface MyWait {
	id: string;
	email: string;
	days: number[];
	hours: Hours[];
	/** The code that takes it back, for someone with no account. */
	code: string;
}
/** My own waiting for a course, with an account or from this browser. */
export async function myWait(db: Firestore, course: string, uid: string | null, cookies: Cookies): Promise<MyWait | null> {
	const here = kept(cookies).find((x) => x.course === course);
	const ids = [...(uid ? [waitIdOf(course, uid)] : []), ...(here ? [here.id] : [])];
	if (!ids.length) return null;
	for (const d of await db.getAll(...ids.map((x) => db.doc(waitPath(x))))) {
		const w = d.data() as Wait | undefined;
		// Told already: they wait no more.
		if (!w || w.told || !(w.userId ? w.userId === uid : here && w.keyHash === hashOf(here.code))) continue;
		return { id: w.id, email: w.email, days: w.days, hours: w.hours, code: w.userId ? '' : here!.code };
	}
	return null;
}

const all = async (db: Firestore, course?: string): Promise<Wait[]> => {
	const at = db.collection('waits');
	return (await (course ? at.where('courseId', '==', course) : at).limit(2000).get()).docs.map((d) => d.data() as Wait);
};
/** How many people wait for each course. For anyone: numbers only. */
export async function waitCounts(db: Firestore, course?: string): Promise<Record<string, number>> {
	const n: Record<string, Set<string>> = {};
	for (const w of await all(db, course)) if (!w.told) (n[w.courseId] ??= new Set()).add(w.email);
	return Object.fromEntries(Object.entries(n).map(([c, who]) => [c, who.size]));
}
/** For the owner, before opening a group: who waits for what, and what suits most of them. */
export async function waitsByCourse(db: Firestore): Promise<Record<string, { n: number; days: number[]; hours: Hours[] }>> {
	const by: Record<string, Wait[]> = {};
	for (const w of await all(db)) if (!w.told) (by[w.courseId] ??= []).push(w);
	return Object.fromEntries(Object.entries(by).map(([c, ws]) => [c, { n: oncePer(ws).length, ...suits(oncePer(ws)) }]));
}
/** Everyone's waiting for a course that nobody was told about: for the command that opens its group. */
export const waitIdsFor = async (db: Firestore, course: string, max: number): Promise<string[]> => (await all(db, course)).filter((w) => !w.told).sort((a, b) => a.at.localeCompare(b.at)).slice(0, max).map((w) => w.id);
/** Those to write to, now that this group is open. */
export async function toldOf(db: Firestore, cohort: string): Promise<{ ids: string[]; emails: string[] }> {
	const ws = (await db.collection('waits').where('told.cohortId', '==', cohort).get()).docs.map((d) => d.data() as Wait);
	return { ids: ws.map((w) => w.id), emails: oncePer(ws).map((w) => w.email) };
}
/** The courses this person waits for. */
export const coursesWaited = async (db: Firestore, uid: string): Promise<string[]> => (await db.collection('waits').where('userId', '==', uid).get()).docs.filter((d) => !d.get('told')).map((d) => String(d.get('courseId')));
