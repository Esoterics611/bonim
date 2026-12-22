// Who may read a lesson, against the Firestore emulator: `npm run test:emulator`.
import { deleteApp, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Cohort, Course, Lesson, Member, User } from '#lib/domain/types.ts';
import { anyLesson, lessonPage, readLesson, seatFor, seatsOf } from './lessons.ts';

const PROJECT = 'demo-bonim-lessons';
let app: App;
let db: Firestore;

const cohort = (id: string): Cohort => ({
	id, name: id, courseIds: ['tz'], startsOn: '2027-01-10', timeZone: 'Asia/Jerusalem', cardPrefix: 'BON',
	nextCardNumber: 1, crews: [], status: 'running', ages: 'adult'
});
const member = (userId: string, role: Member['role'], active = true): Member => ({ userId, name: userId, role, level: 'apprentice', away: false, active });
const user = (id: string, cohortIds: string[]) => ({ id, name: id, email: `${id}@example.com`, locale: 'en', cohortIds }) as unknown as User;
const course: Course = { id: 'tz', title: { en: 'TZ', he: 'TZ' }, weeks: 1, lessons: [{ id: 'gates', n: 1, week: 1, title: 'Gates', ship: 'It' }] };
const lesson: Lesson = {
	id: 'gates', courseId: 'tz', n: 1, week: 1, title: 'Gates', locale: 'en', minutes: 5, version: 1, ship: 'It', explain: ['Secret explain'], home: 'Secret home',
	blocks: [{ id: 'rows', kind: 'text', md: 'The secret text.' }, { id: 'ship', kind: 'ship', md: 'It' }]
};

beforeAll(() => {
	app = initializeApp({ projectId: PROJECT }, PROJECT);
	db = getFirestore(app);
});
afterAll(() => deleteApp(app));
beforeEach(async () => {
	const host = process.env.FIRESTORE_EMULATOR_HOST;
	await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
	await db.doc('cohorts/c1').set(cohort('c1'));
	await db.doc('cohorts/c2').set({ ...cohort('c2'), courseIds: ['other'] });
	await db.doc('cohorts/c1/members/u-in').set(member('u-in', 'member'));
	await db.doc('cohorts/c1/members/u-gone').set(member('u-gone', 'member', false));
	await db.doc('cohorts/c2/members/u-out').set(member('u-out', 'member'));
	await db.doc('cohorts/c1/members/u-guide').set(member('u-guide', 'guide'));
	await db.doc('courses/tz/lessons/gates_en').set(lesson);
});

const seat = async (uid: string, cohorts: string[]) => seatFor(await seatsOf(db, { uid, owner: false }, user(uid, cohorts)), 'tz');

describe('reading a lesson', () => {
	it('is found when it is written in Hebrew only, as the desk writes it', async () => {
		await db.doc('courses/tz/lessons/gates_en').delete();
		await db.doc('courses/tz/lessons/gates_he').set({ ...lesson, locale: 'he' });
		expect((await anyLesson(db, 'tz', 'gates'))?.locale).toBe('he');
		expect(await readLesson(db, 'tz', 'gates', 'en')).toMatchObject({ lesson: { locale: 'he' }, fallback: false });
		expect(await anyLesson(db, 'tz', 'none')).toBeNull();
	});

	it('is for active members of a cohort that takes the course', async () => {
		expect(await seat('u-in', ['c1'])).not.toBeNull();
		expect(await seat('u-out', ['c2'])).toBeNull();
		expect(await seat('u-gone', ['c1'])).toBeNull();
		// Claiming a cohort in one's own user document is not enough.
		expect(await seat('u-out', ['c1', 'c2'])).toBeNull();
	});

	it('before its day a member sees the date and none of the text; the guide sees it all', async () => {
		const before = '2027-01-01T10:00:00.000Z';
		const m = await lessonPage(db, (await seat('u-in', ['c1']))!, course, 'gates', 'en', before);
		expect(m).toMatchObject({ open: false, blocks: [] });
		for (const secret of ['The secret text', 'Secret explain', 'Secret home']) expect(JSON.stringify(m)).not.toContain(secret);
		const g = await lessonPage(db, (await seat('u-guide', ['c1']))!, course, 'gates', 'en', before);
		expect(g?.blocks.map((b) => b.id)).toEqual(['rows', 'ship']);
	});

	it('in Hebrew falls back to English until the Hebrew is written', async () => {
		const p = await lessonPage(db, (await seat('u-in', ['c1']))!, course, 'gates', 'he', '2027-01-10T10:00:00.000Z');
		expect(p).toMatchObject({ open: true, fallback: true });
	});
});
