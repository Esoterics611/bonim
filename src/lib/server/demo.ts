// The demo cohort for the laptop stage: one guide, 12 members in 3 crews, one course.
// Loaded into the emulators when the server starts. Never runs against a real project.
// The people are made up. They have names and nothing else.

import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import { applyCommand, type Actor } from '#lib/domain/commands.ts';
import { lessonPath, readCourseDir } from './courses.ts';
import type { Cohort, KeptQuestion, Locale, Member, PageNote, Question, User } from '#lib/domain/types.ts';

export const DEMO_COHORT = 'demo-cohort';
/** The first real course, then the sample from phase 1. */
const COURSES = ['chochmat-hatzeruf', 'build-with-ai'];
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
	cohortIds: p.role === 'owner' ? [] : [DEMO_COHORT],
	createdAt: AT
});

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
	const courses = COURSES.map((id) => readCourseDir(id));
	for (const { course, lessons } of courses) {
		batch.set(db.doc(`courses/${course.id}`), course);
		for (const lesson of lessons) batch.set(db.doc(lessonPath(lesson)), lesson);
	}

	// The owner makes the cohort the way the app does: with the createCohort command.
	const owner = DEMO_PEOPLE[0];
	const actor: Actor = { uid: owner.uid, owner: true };
	let n = 0;
	const made = applyCommand(
		{ [`users/${owner.uid}`]: user(owner), ...Object.fromEntries(courses.map(({ course }) => [`courses/${course.id}`, course])) },
		actor,
		{ type: 'createCohort', name: 'Demo cohort', courseIds: COURSES, startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON' },
		AT,
		() => (n++ === 0 ? DEMO_COHORT : `demo-event-${n}`)
	);
	const cohort = made.docs[`cohorts/${DEMO_COHORT}`] as Cohort;
	cohort.crews = CREWS.map((c) => ({ id: c.id, name: c.name, memberIds: c.members.map(uidOf) }));
	// The cohort starts later; the guide has opened the first lesson of each course early.
	cohort.opened = courses.map(({ course }) => `${course.id}/${course.lessons[0].id}`);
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
	for (const [path, doc] of Object.entries(demoPage())) batch.set(db.doc(path), doc);
	await batch.commit();
	return 'seeded';
}

/** A few questions, answers and notes on the first lesson, so the page is not empty. */
function demoPage(): Record<string, object> {
	const q = (id: string, blockId: string, who: string, body: string, answers: [string, string][] = [], extra: Partial<Question> = {}): Question => ({
		id,
		courseId: 'chochmat-hatzeruf',
		lessonId: 'the-231-gates',
		blockId,
		authorId: uidOf(who),
		authorName: who,
		body,
		answers: answers.map(([name, text], i) => ({
			id: `${id}-a${i}`,
			authorId: uidOf(name),
			authorName: name,
			guide: name === 'Ronnie',
			body: text,
			at: AT
		})),
		resolved: answers.length > 0,
		kept: false,
		nameInPrint: false,
		at: AT,
		...extra
	});
	const questions = [
		q('demo-q1', 'the-book', 'Eden', 'Do I need to read Hebrew for this?', [['Yael', 'No. The letters and their places are enough.']]),
		q('demo-q2', 'the-rule', 'Alex', 'Why does 22 count as 0?', [['Ronnie', 'Think of a clock with 22 hours. After ת comes א again.']], { kept: true }),
		q('demo-q3', 'the-rule', 'Noam', 'Is the sum the same in every row of the book?'),
		q('demo-q4', 'odd-even', 'Maya', 'What happens to the two letters on the fold?')
	];
	const docs: Record<string, object> = {};
	for (const x of questions) docs[`cohorts/${DEMO_COHORT}/questions/${x.id}`] = x;
	const note: PageNote = {
		id: 'demo-note-1',
		courseId: 'chochmat-hatzeruf',
		lessonId: 'the-231-gates',
		blockId: 'program-intro',
		authorId: uidOf('Ronnie'),
		authorName: 'Ronnie',
		body: 'Let them run it before reading it. Then read it line by line together.',
		at: AT
	};
	docs[`cohorts/${DEMO_COHORT}/pageNotes/${note.id}`] = note;
	// A question an earlier cohort's guide kept, as later cohorts see it.
	docs['courses/chochmat-hatzeruf/kept/earlier_demo-k1'] = {
		id: 'earlier_demo-k1',
		cohortId: 'earlier',
		cohortName: 'Cohort 0',
		lessonId: 'the-231-gates',
		blockId: 'every-pair',
		body: 'Why does the book print some pairs twice?',
		authorName: 'Dana',
		answers: [{ guide: true, body: 'Each even row joins the two letters on its fold. Find which row each copy belongs to.' }],
		at: AT
	} satisfies KeptQuestion;
	return docs;
}
