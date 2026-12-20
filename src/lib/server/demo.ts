// The demo cohort for the laptop stage: one guide, 12 members in 3 crews, one course.
// Loaded into the emulators when the server starts. Never runs against a real project.
// The people are made up. They have names and nothing else.

import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import { applyCommand, type Actor } from '#lib/domain/commands.ts';
import type { Cohort, Course, CourseLesson, Locale, Member, User } from '#lib/domain/types.ts';

export const DEMO_COHORT = 'demo-cohort';
const COURSE = 'build-with-ai';
const SAMPLE_LESSON = { n: 1, id: 'put-your-name-on-the-internet' };
const AT = '2026-12-01T09:00:00.000Z';

export interface DemoPerson {
	uid: string;
	name: string;
	role: 'owner' | 'member';
	crew?: string;
	locale: Locale;
}

const CREWS = [
	{ id: 'aleph', name: 'Aleph', members: ['Noam', 'Eden', 'Yael', 'Alex'] },
	{ id: 'bet', name: 'Bet', members: ['Dani', 'Maya', 'Sam', 'Tal'] },
	{ id: 'gimel', name: 'Gimel', members: ['Uri', 'Gal', 'Lior', 'Ben'] }
];

const uidOf = (name: string) => `demo-${name.toLowerCase()}`;

/** The guide is also the owner: they made the cohort. Languages alternate so both are on show. */
export const DEMO_PEOPLE: DemoPerson[] = [
	{ uid: uidOf('Ronnie'), name: 'Ronnie', role: 'owner', locale: 'en' },
	...CREWS.flatMap((crew) =>
		crew.members.map((name) => ({ uid: uidOf(name), name, role: 'member' as const, crew: crew.name }))
	).map((p, i) => ({ ...p, locale: (i % 2 ? 'he' : 'en') as Locale }))
];

const user = (p: DemoPerson): User => ({
	id: p.uid,
	name: p.name,
	email: `${p.name.toLowerCase()}@example.com`,
	locale: p.locale,
	agreedAt: AT,
	voiceMayBeRecorded: true,
	ageBand: 'adult',
	cohortIds: [DEMO_COHORT],
	createdAt: AT
});

/** The course as `courses/build-with-ai/course.yaml` describes it. */
export async function readCourse(id: string, root = 'courses'): Promise<Course> {
	const raw = parse(await readFile(`${root}/${id}/course.yaml`, 'utf8')) as {
		id: string;
		title: Record<Locale, string>;
		weeks: number;
		lessons: { n: number; week: number; title: string; ship: string }[];
	};
	const lessons: CourseLesson[] = raw.lessons.map(({ n, week, title, ship }) => ({
		...(n === SAMPLE_LESSON.n && id === COURSE ? { id: SAMPLE_LESSON.id } : {}),
		n,
		week,
		title,
		ship
	}));
	return { id: raw.id, title: raw.title, weeks: raw.weeks, lessons };
}

/** Load the demo cohort, unless it is already there. */
export async function seedDemo(db: Firestore, auth: Auth): Promise<'seeded' | 'already'> {
	if ((await db.doc(`cohorts/${DEMO_COHORT}`).get()).exists) return 'already';

	for (const p of DEMO_PEOPLE) {
		await auth.createUser({ uid: p.uid, displayName: p.name, email: user(p).email, emailVerified: true }).catch((e) => {
			if ((e as { code?: string }).code !== 'auth/uid-already-exists') throw e;
		});
		if (p.role === 'owner') await auth.setCustomUserClaims(p.uid, { owner: true });
	}

	const batch = db.batch();
	for (const p of DEMO_PEOPLE) batch.set(db.doc(`users/${p.uid}`), user(p));
	const course = await readCourse(COURSE);
	batch.set(db.doc(`courses/${COURSE}`), course);

	// The owner makes the cohort the way the app does: with the createCohort command.
	const owner = DEMO_PEOPLE[0];
	const actor: Actor = { uid: owner.uid, owner: true };
	let n = 0;
	const made = applyCommand(
		{ [`users/${owner.uid}`]: user(owner), [`courses/${COURSE}`]: course },
		actor,
		{ type: 'createCohort', name: 'Demo cohort', courseIds: [COURSE], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON' },
		AT,
		() => (n++ === 0 ? DEMO_COHORT : `demo-event-${n}`)
	);
	const cohort = made.docs[`cohorts/${DEMO_COHORT}`] as Cohort;
	cohort.crews = CREWS.map((c) => ({ id: c.id, name: c.name, memberIds: c.members.map(uidOf) }));
	for (const [path, doc] of Object.entries(made.docs)) batch.set(db.doc(path), doc!);
	for (const { cohortId, event } of made.events) batch.set(db.doc(`cohorts/${cohortId}/events/${event.id}`), event);

	// Members join without invitations here, so the demo starts full.
	for (const crew of CREWS) {
		for (const name of crew.members) {
			const member: Member = { userId: uidOf(name), name, role: 'member', crewId: crew.id, level: 'apprentice', away: false, active: true };
			batch.set(db.doc(`cohorts/${DEMO_COHORT}/members/${member.userId}`), member);
			batch.set(db.doc(`cohorts/${DEMO_COHORT}/private/${member.userId}`), { userId: member.userId, paid: false, pauses: [] });
		}
	}
	await batch.commit();
	return 'seeded';
}
