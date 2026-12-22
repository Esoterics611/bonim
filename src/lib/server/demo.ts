// The demo cohort for the laptop stage: one guide, 12 members in 3 crews, one course.
// Loaded into the emulators when the server starts. Never runs against a real project.
// The people are made up. They have names and nothing else.

import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import { applyCommand, needs, type Actor, type Command, type Docs } from '#lib/domain/commands.ts';
import { lessonPath, readCourseDir } from './courses.ts';
import { wallTime, zonedToUtc } from '#lib/domain/live.ts';
import type { Work } from '#lib/domain/work.ts';
import { READY_PLAN } from '#lib/domain/workshop.ts';
import type { Card, Cohort, KeptQuestion, Locale, Member, PageNote, PathChoice, Question, LiveSession, Sprint, User, Workshop, NightLine, OpenNight } from '#lib/domain/types.ts';

export const DEMO_COHORT = 'demo-cohort';
/** The owner's books, whole, as courses in English; then the first two courses. */
const BANKING = 'decentralized-investment-banking';
const LAW = 'defi-derivatives-law';
const BOOKS = [BANKING, LAW, 'market-making', 'stat-arb', 'options-desk', 'buyside-foundations'];
const COURSES = [...BOOKS, 'build-with-ai', 'chochmat-hatzeruf'];
/** The book's first two chapters, and a section of either: where the demo's people are. */
const [ONE, TWO] = [`${BANKING}/emergence`, `${BANKING}/financial-analysis`];
const AT = '2026-12-01T09:00:00.000Z';

export interface DemoPerson {
	uid: string;
	name: string;
	/** The name in English letters: for the address and the GitHub name. */
	en: string;
	role: 'owner' | 'member';
	crew?: string;
	locale: Locale;
}

const CREWS = [
	{ id: 'aleph', name: 'אלף', members: ['Noam', 'Eden', 'Yael', 'Alex'] },
	{ id: 'bet', name: 'בית', members: ['Dani', 'Maya', 'Sam', 'Tal'] },
	{ id: 'gimel', name: 'גימל', members: ['Uri', 'Gal', 'Lior', 'Ben'] }
];

/** What people see. The ids, the addresses and the crews' lists stay in English letters. */
const HE: Record<string, string> = { Ronnie: 'רוני', Noam: 'נועם', Eden: 'עדן', Yael: 'יעל', Alex: 'אלכס', Dani: 'דני', Maya: 'מאיה', Sam: 'סם', Tal: 'טל', Uri: 'אורי', Gal: 'גל', Lior: 'ליאור', Ben: 'בן' };
const uidOf = (name: string) => `demo-${name.toLowerCase()}`;

/** The guide is also the owner: they made the cohort. Languages alternate so both are on show. */
export const DEMO_PEOPLE: DemoPerson[] = [
	{ uid: uidOf('Ronnie'), name: HE.Ronnie, en: 'Ronnie', role: 'owner', locale: 'en' },
	...CREWS.flatMap((crew) =>
		crew.members.map((name) => ({ uid: uidOf(name), name: HE[name], en: name, role: 'member' as const, crew: crew.name }))
	).map((p, i) => ({ ...p, locale: (i % 2 ? 'he' : 'en') as Locale }))
];

const user = (p: DemoPerson): User => ({
	id: p.uid,
	name: p.name,
	email: `${p.en.toLowerCase()}@example.com`,
	// So the replayed webhooks (scripts/webhooks) can tell who pushed.
	githubLogin: `${p.en.toLowerCase()}-demo`,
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
	const seated = ['Eden', 'Sam', 'Tal', 'Lior'];
	for (const p of DEMO_PEOPLE) batch.set(db.doc(`users/${p.uid}`), user(p));
	const courses = COURSES.map((id) => readCourseDir(id));
	// A book is large: each course is written on its own, before the cohort that takes it.
	for (const { course, lessons } of courses) {
		const own = db.batch();
		own.set(db.doc(`courses/${course.id}`), course);
		for (const lesson of lessons) own.set(db.doc(lessonPath(lesson)), lesson);
		await own.commit();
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
	// The cohort starts later; the guide has opened the books whole, and the first lesson of
	// each of the others.
	cohort.opened = courses.flatMap(({ course }) => course.lessons.filter((l) => l.id && (BOOKS.includes(course.id) || l.n === 1)).map((l) => `${course.id}/${l.id}`));
	const board = demoBoard(cohort);
	const workshop = demoWorkshop(cohort, seated);
	const works = demoMade(cohort);
	for (const [path, doc] of Object.entries(made.docs)) batch.set(db.doc(path), doc!);
	for (const { cohortId, event } of made.events) batch.set(db.doc(`cohorts/${cohortId}/events/${event.id}`), event);

	// Members join without invitations here, so the demo starts full.
	for (const crew of CREWS) {
		for (const name of crew.members) {
			const member: Member = { userId: uidOf(name), name: HE[name], role: 'member', crewId: crew.id, level: 'apprentice', away: name === 'Dani', active: true, ...(seated.includes(name) ? { seats: ['w-demo-ws-1'] } : {}) };
			batch.set(db.doc(`cohorts/${DEMO_COHORT}/members/${member.userId}`), member);
			batch.set(db.doc(`cohorts/${DEMO_COHORT}/private/${member.userId}`), { userId: member.userId, paid: false, pauses: [] });
		}
	}
	for (const [path, doc] of Object.entries(demoPage())) batch.set(db.doc(path), doc);
	for (const [path, doc] of Object.entries(demoToday())) batch.set(db.doc(path), doc);
	for (const [path, doc] of Object.entries(board)) batch.set(db.doc(path), doc);
	for (const [path, doc] of Object.entries({ ...workshop, ...works, ...demoEarlier(cohort) })) batch.set(db.doc(path), doc);
	await batch.commit();
	await seedGroups(db);
	return 'seeded';
}

/**
 * Groups anyone can find, for walking the way in (atlas/ONBOARDING.md): one that is open, one where the guide
 * is asked, and one with a single seat. The people in them are made up, and are only there to sit. Made with
 * the same commands the app uses.
 */
async function seedGroups(db: Firestore) {
	const now = new Date().toISOString();
	const owner: Actor = { uid: DEMO_PEOPLE[0].uid, owner: true };
	const ahead = (weeks: number, day: number) => {
		const d = new Date(Date.now() + weeks * 7 * 86_400_000);
		d.setUTCDate(d.getUTCDate() + ((day - d.getUTCDay() + 7) % 7));
		return d.toISOString().slice(0, 10);
	};
	const run = async (actor: Actor, cmd: Command, ids: () => string) => {
		const state: Docs = {};
		for (let i = 0; i < 2; i++) {
			const more = needs(cmd, actor, state).filter((p) => !(p in state));
			if (more.length) (await db.getAll(...more.map((p) => db.doc(p)))).forEach((d, k) => (state[more[k]] = d.data() ?? null));
		}
		const made = applyCommand(state, actor, cmd, now, ids);
		const batch = db.batch();
		for (const [path, doc] of Object.entries(made.docs)) if (doc) batch.set(db.doc(path), doc);
			else batch.delete(db.doc(path));
		await batch.commit();
	};
	// People who wait for a course with no group: made up, with addresses that lead nowhere.
	const waits: [string, number[], ('morning' | 'evening')[]][] = [['stat-arb', [2, 3], ['evening']], ['stat-arb', [3], ['evening']], ['stat-arb', [3, 5], ['evening', 'morning']], ['stat-arb', [], []], [BANKING, [0, 2], ['evening']], [BANKING, [2], ['evening']], [BANKING, [5], ['morning']]];
	for (const [i, [courseId, days, hours]] of waits.entries()) await run({ uid: 'visitor-demo', owner: false }, { type: 'waitFor', courseId, email: `demo-${i + 1}@example.test`, days, hours, keyHash: '0'.repeat(64) }, () => `demo-wait-${i + 1}`);
	const names = ['נועה', 'עומר', 'דניאל', 'טליה', 'אסף', 'שיר', 'ליאור', 'גיא', 'מיכל', 'איתי', 'רותם', 'יונתן'];
	const groups = [
		{ id: 'demo-making', courseId: 'market-making', first: ahead(3, 0), time: '20:30', seats: 12, door: 'open' as const, day: 'ראשון', line: 'קוראים יחד, ומתווכחים על המחיר.', sit: [0, 1, 2, 3, 4, 5, 6] },
		{ id: 'demo-law', courseId: LAW, first: ahead(4, 3), time: '20:00', seats: 10, door: 'ask' as const, day: 'רביעי', line: 'כל בקשה נקראת, ונענית תוך יומיים.', sit: [7, 8] },
		{ id: 'demo-options', courseId: 'options-desk', first: ahead(5, 5), time: '09:30', seats: 8, door: 'open' as const, day: 'שישי', line: '', sit: [9, 10, 11, 0, 3, 5, 7] }
	];
	for (const g of groups) {
		const title = (await db.doc(`courses/${g.courseId}`).get()).get('title.he') as string;
		let n = 0;
		await run(owner, { type: 'openGroup', courseId: g.courseId, guideId: owner.uid, name: `${title}, ${g.day}`, firstEvening: g.first, time: g.time, minutes: 90, seats: g.seats, door: 'open', ...(g.line ? { line: g.line } : {}) }, () => (n++ ? `demo-open-${g.id}` : g.id));
		for (const i of g.sit) await run({ uid: `demo-sits-${i}`, owner: false }, { type: 'sitDown', cohortId: g.id, name: names[i], locale: 'he', agree: true, adult: true, letter: i % 4 !== 3 }, () => `demo-sat-${i}`);
		if (g.door === 'ask') {
			await db.doc(`cohorts/${g.id}`).update({ door: 'ask' });
			await run({ uid: 'demo-asks-1', owner: false }, { type: 'sitDown', cohortId: g.id, name: 'אביגיל', locale: 'he', agree: true, adult: true, letter: true, words: 'שנתיים של חוזים חכמים, ואף פעם לא היה לי ברור מה מותר.' }, () => 'demo-ask-1');
		}
	}
}

/**
 * Twelve people at different points of their path (phase 19). Noam is in the second chapter of the
 * book, with Gal for a partner a section ahead; Eden finished both and has work sent back; Alex
 * builds; Sam reads Tal's change; Maya is in the first chapter and Uri
 * at the start of the law book; Dani is away; Ben is just
 * back; Yael is on the first day. One session ended two days ago, with "what you missed".
 */
function demoToday(): Record<string, object> {
	const now = Date.now();
	const ago = (h: number) => new Date(now - h * 3_600_000).toISOString();
	const c = `cohorts/${DEMO_COHORT}`;
	const docs: Record<string, object> = {};
	/** Lessons finished whole, each with how many hours ago; then sections finished one at a time, with what was said. */
	const read = (name: string, done: Record<string, number>, sections: Record<string, [hours: number, said?: string]> = {}) =>
		(docs[`${c}/reading/${uidOf(name)}`] = {
			userId: uidOf(name), place: {}, done: Object.fromEntries(Object.entries(done).map(([k, h]) => [k, ago(h)])),
			tries: Object.fromEntries(Object.entries(sections).map(([k, [h, said]]) => [k, { at: ago(h), ...(said ? { said } : {}) }]))
		});
	const [site, gates] = ['build-with-ai/put-your-name-on-the-internet', 'chochmat-hatzeruf/the-231-gates'];
	const [overview, statements, lido] = [`${TWO}/chapter-2-overview`, `${TWO}/2-1-dao-financial-statements`, `${TWO}/case-study-lido-income-statement`];
	read('Noam', { [gates]: 200, [site]: 160, [ONE]: 50 }, {
		[overview]: [28, 'אין דוח אחד לפתוח, אז קודם מחליטים אילו מקורות מרכיבים את התמונה.'],
		[statements]: [26, 'לפני כל מספר של הכנסה שואלים מי באמת מקבל אותו.']
	});
	read('Gal', { [ONE]: 60 }, {
		[overview]: [44, 'הנתונים פתוחים לכולם, והעבודה היא לחבר אותם.'],
		[statements]: [40, 'אותו אוצר נראה אחר לגמרי בלי הטוקנים של הארגון עצמו.'],
		[lido]: [20, 'מתוך 525 מיליון נשארים לארגון 26, וזה בקושי מכסה את ההוצאות.']
	});
	read('Eden', { [ONE]: 90, [TWO]: 40 });
	read('Alex', { [gates]: 90, [ONE]: 30 });
	const [first, why, entity] = ['part-i-overview', '1-1-why-this-field-must-exist', '1-2-the-dao-as-an-economic-entity'].map((x) => `${ONE}/${x}`);
	read('Dani', {}, { [first]: [102], [why]: [100] });
	read('Maya', {}, { [first]: [50], [why]: [48], [entity]: [30] });
	read('Uri', {}, { [`${LAW}/landscape/about-this-book`]: [50], [`${LAW}/landscape/part-i-overview`]: [30] });
	for (const name of ['Sam', 'Tal', 'Lior', 'Ben']) read(name, { [ONE]: 50 });
	// The pairs of these two weeks.
	const day = (d: number) => new Date(now + d * 86_400_000).toISOString().slice(0, 10);
	const groups = [['Noam', 'Gal'], ['Eden', 'Yael'], ['Sam', 'Tal'], ['Alex', 'Maya'], ['Uri', 'Lior', 'Ben']].map((g) => g.map(uidOf));
	docs[`${c}/rounds/r1`] = { id: 'r1', n: 1, from: day(-4), to: day(9), state: 'announced', groups: groups.map((memberIds) => ({ memberIds })) };
	groups.forEach((memberIds, i) => (docs[`${c}/pairs/r1-${i}`] = { id: `r1-${i}`, n: 1, memberIds, from: day(-4), to: day(9), ...(i ? {} : { weekly: { day: 3, time: '21:00' } }) }));
	// Crew Bet: one card to take, and Tal's change waiting for Sam's reading.
	const bet = (n: number, title: string, stage: Card['stage'], more: Partial<Card> = {}): Card => ({ key: `BON-${n}`, crewId: 'bet', title, why: '', stage, createdAt: ago(40), movedAt: ago(20), ...more });
	docs[`${c}/cards/BON-9`] = bet(9, 'רשימת כל השערים לפי האות הראשונה', 'next');
	docs[`${c}/cards/BON-10`] = bet(10, 'כפתור שמעתיק צירוף', 'show', { ownerId: uidOf('Tal'), reviewerId: uidOf('Sam'), pr: { number: 3, url: 'https://github.com/bonim-demo/bet/pull/3', lines: 48, state: 'open', checks: 'passed' } });
	// Dani is away (since three days); Ben came back two days ago after a week.
	docs[`${c}/private/${uidOf('Dani')}`] = { userId: uidOf('Dani'), paid: false, pauses: [{ from: ago(72) }] };
	docs[`${c}/private/${uidOf('Ben')}`] = { userId: uidOf('Ben'), paid: false, pauses: [{ from: ago(9 * 24), to: ago(48) }] };
	// A session that ended two days ago, with two lines for whoever missed it. Eden was there.
	docs[`${c}/live/demo-live-1`] = {
		id: 'demo-live-1', courseId: 'chochmat-hatzeruf', lessonId: 'the-231-gates', guideId: uidOf('Ronnie'), startsLocal: '', timeZone: 'Asia/Jerusalem',
		startsAt: ago(50), minutes: 90, state: 'ended', startedAt: ago(50), endedAt: ago(48.5), marks: [], hands: [], sharers: [],
		missed: { text: 'עברנו על 231 השערים ובנינו יחד את הלולאה הכפולה.\nלקרוא שוב את "כל זוג" לפני השיעור הבא.', by: uidOf('Ronnie'), at: ago(48) }
	};
	docs[`${c}/live/demo-live-1/attendance/${uidOf('Eden')}`] = { userId: uidOf('Eden'), liveSeconds: 4800 };
	return docs;
}

/**
 * The book's first part, "Foundations", open as a workshop: four of six seats taken, two evenings
 * planned, and one draft the team can see, with notes on it.
 */
function demoWorkshop(cohort: Cohort, seated: string[]): Record<string, object> {
	const c = `cohorts/${DEMO_COHORT}`;
	const now = Date.now();
	const ago = (h: number) => new Date(now - h * 3_600_000).toISOString();
	const [eden, sam, tal, lior] = seated.map(uidOf);
	const id = 'demo-ws-1';
	const key = `${cohort.cardPrefix}-${cohort.nextCardNumber}`;
	cohort.nextCardNumber++;
	cohort.crews = [...cohort.crews, { id: `w-${id}`, name: 'Foundations', memberIds: seated.map(uidOf), workshopId: id, building: { [sam]: key } }];
	const evening = (n: number, days: number): LiveSession => {
		const startsLocal = `${wallTime(now + days * 86_400_000, 'Asia/Jerusalem').slice(0, 10)}T20:00`;
		return { id: `demo-evening-${n}`, courseId: BANKING, lessonId: 'financial-analysis', guideId: uidOf('Ronnie'), startsLocal, timeZone: 'Asia/Jerusalem', startsAt: zonedToUtc(startsLocal, 'Asia/Jerusalem'), minutes: 60, state: 'planned', marks: [], hands: [], sharers: [], workshopId: id, plan: READY_PLAN, planAt: 0 };
	};
	return {
		[`${c}/live/demo-evening-1`]: evening(1, 3),
		[`${c}/live/demo-evening-2`]: evening(2, 6),
		[`${c}/workshops/${id}`]: {
			id, key: `${BANKING}/foundations`, guideId: uidOf('Ronnie'), crewId: `w-${id}`, seats: 6, memberIds: [eden, sam, tal, lior],
			parts: {}, works: { [sam]: key }, evenings: ['demo-evening-1', 'demo-evening-2'], state: 'running', createdAt: ago(48)
		} satisfies Workshop,
		[`${c}/cards/${key}`]: {
			key, crewId: `w-${id}`, title: 'Arbitrum, on paper and in practice', why: 'Foundations', stage: 'building', ownerId: sam, lessonId: TWO, createdAt: ago(40), movedAt: ago(40),
			piece: { md: 'On paper this is one of the wealthiest DAOs ever created. Almost all of it is its own token.\n\n| US$ millions | Notional | With a 65% discount |\n|---|---|---|\n| ARB holdings | 3,500 | 1,225 |\n| Stablecoins and ETH | 35 | 35 |\n| Other assets | 15 | 15 |\n| **Total assets** | **3,550** | **1,275** |\n\nThe money it could spend tomorrow is the second line.', at: ago(5), shown: true },
			notes: [
				{ id: 'n1', by: eden, kind: 'works', text: 'השורה האחרונה אומרת הכול.', at: ago(4) },
				{ id: 'n2', by: tal, kind: 'question', text: 'למה דווקא 65 אחוז, ולא 30?', at: ago(3) }
			]
		} satisfies Card
	};
}

/** Three works Noam finished, and one of Gal's that waits to be explained (phase 22). */
function demoMade(cohort: Cohort): Record<string, object> {
	const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
	const docs: Record<string, object> = {};
	const add = (days: number, title: string, why: string, lessonId: string, md: string, more: Partial<Card>) => {
		const key = `${cohort.cardPrefix}-${cohort.nextCardNumber++}`;
		docs[`cohorts/${DEMO_COHORT}/cards/${key}`] = { key, crewId: 'aleph', title, why, stage: 'shipped', lessonId, createdAt: ago(days + 5), movedAt: ago(days), piece: { md, at: ago(days + 1), handedIn: ago(days + 1) }, ...more } satisfies Card;
	};
	const [noam, ronnie] = [uidOf('Noam'), uidOf('Ronnie')];
	const score = (note: string, days: number): Partial<Card> => ({ score: { works: 4, clear: 3, tested: 3, explained: 4, note, by: ronnie, at: ago(days) } });
	add(12, 'Uniswap: who decides, and who earns', 'A profile of the DAO I will follow through the course.', ONE, 'Uniswap is a Protocol DAO: it governs an exchange that no company runs.\n\nWhoever holds UNI votes on it.\n\nWhoever supplies the liquidity earns the trading fees.\n\nIn the book these are two different groups, and the second one is paid. My question for the course: what is a vote worth when no money comes with it?', { small: true, ownerId: noam, reviewerId: uidOf('Gal'), explanation: { questions: [{ text: 'מי מפסיד אם הכסף עובר לבעלי הטוקן?' }], mode: 'live', tries: 0, by: uidOf('Gal'), at: ago(12), passed: true } });
	docs[`cohorts/${DEMO_COHORT}/paths/${noam}`] = { userId: noam, order: [], small: { [ONE]: `${cohort.cardPrefix}-${cohort.nextCardNumber - 1}` }, changedAt: ago(12) } satisfies PathChoice;
	add(7, 'Lido: from rewards to treasury', 'Where 525 million dollars go before any of it reaches the DAO.', ONE, '| US$ millions a year | |\n|---|---|\n| Staking rewards | 525 |\n| Commission, 10% | 52.5 |\n| Half of it, to the DAO | 26.25 |\n\nUsing the first line in a valuation would overstate the DAO twenty times over.', { ownerId: noam, reviewerId: uidOf('Eden'), ...score('המספרים ברורים. חסר תאריך לנתונים.', 7) });
	add(2, 'Two runways for one treasury', 'The same DAO has 70 months, or 20.', ONE, '| If the native token | Runway in months |\n|---|---|\n| can be sold at full price | 70 |\n| cannot be sold | 20 |\n\nStablecoins 50, ETH 30 and native tokens 200, in millions, with 4 million going out every month. The second line is the one to plan by.', { ownerId: noam, reviewerId: uidOf('Eden'), ...score('הסבר שלם, בלי דף.', 2), notes: [{ id: 'm1', by: uidOf('Gal'), kind: 'works', text: 'שתי השורות זו מתחת לזו עושות את כל העבודה.', at: ago(4) }] });
	add(1, 'The fee switch, in two columns', 'What one vote does to the cash flow of a DAO.', ONE, '| US$ millions a year | Without | With 15% |\n|---|---|---|\n| Fees to the treasury | 0 | 75 |\n| Costs, at the low end | 30 | 30 |\n| **Left over** | **-30** | **45** |\n\nThe question the table cannot answer is how many liquidity providers would leave.', { ownerId: uidOf('Gal'), reviewerId: noam, stage: 'explain', explanation: { mode: 'recorded', tries: 0, by: ronnie, at: ago(1), questions: [{ text: 'מה צריך לקרות כדי שהעמודה השנייה תהיה שגויה?' }] } });
	// An open night that is on now: Noam and Gal said yes to theirs (phase 24).
	const mine = Object.entries(docs).filter(([, d]) => (d as Card).stage === 'shipped').map(([, d]) => d as Card);
	const nightAt = `cohorts/${DEMO_COHORT}/nights/demo-night`;
	docs[nightAt] = { id: 'demo-night', link: 'demonight2026open', title: 'ערב פתוח', guideId: ronnie, startsAt: ago(0.05), endsAt: new Date(Date.now() + 4 * 3_600_000).toISOString(), state: 'open', works: mine.map((x) => ({ key: x.key, uid: x.ownerId!, state: 'yes', q: null })), lines: { [mine[2].key]: 1, [mine[1].key]: 1 }, createdAt: ago(3) } satisfies OpenNight;
	docs[`${nightAt}/lines/l1`] = { id: 'l1', key: mine[2].key, name: 'דנה', text: 'בדיוק כזה ראיתי אתמול', ask: false, at: ago(0.02), guest: 'guest-demo' } satisfies NightLine;
	docs[`${nightAt}/lines/l2`] = { id: 'l2', key: mine[1].key, name: 'יוסי', text: 'ומה קורה כשהמחיר יורד?', ask: true, at: ago(0.01), guest: 'guest-demo' } satisfies NightLine;
	// Ronnie walks around for two hours, and Eden's hand is up at a try (phase 23).
	const c = `cohorts/${DEMO_COHORT}`;
	docs[`${c}/tables/office-${ronnie}`] = { id: `office-${ronnie}`, kind: 'office', guideId: ronnie, until: new Date(Date.now() + 2 * 3_600_000).toISOString() };
	docs[`${c}/hands/${uidOf('Eden')}`] = { userId: uidOf('Eden'), name: HE.Eden, at: new Date().toISOString(), where: `/path/${TWO}/case-study-arbitrum-balance-sheet`, room: 'open-demohand', text: 'איך בוחרים את גובה ההנחה על הטוקנים?' };
	return docs;
}

/** An earlier group, long finished: two books its makers put in the course's library and on the public shelf. */
function demoEarlier(cohort: Cohort): Record<string, object> {
	const id = 'demo-earlier';
	const at = new Date(Date.now() - 200 * 86_400_000).toISOString();
	const docs: Record<string, object> = {
		[`cohorts/${id}`]: { ...cohort, id, name: 'מחזור קודם', startsOn: at.slice(0, 10), status: 'finished', crews: [{ id: 'one', name: 'צוות ראשון', memberIds: ['demo-shira', 'demo-omer'] }], opened: [], nextCardNumber: 3 } satisfies Cohort
	};
	const add = (n: number, uid: string, name: string, courseId: string, lessonId: string, title: string, why: string, book: string, md: string) => {
		const key = `BON-${n}`;
		docs[`cohorts/${id}/members/${uid}`] = { userId: uid, name, role: 'member', crewId: 'one', level: 'builder', away: false, active: true } satisfies Member;
		docs[`cohorts/${id}/cards/${key}`] = { key, crewId: 'one', title, why, stage: 'shipped', ownerId: uid, lessonId: `${courseId}/${lessonId}`, createdAt: at, movedAt: at, piece: { md, at, handedIn: at } } satisfies Card;
		docs[`works/${id}_${uid}`] = { id: `${id}_${uid}`, link: `demoearlier${n}book`, userId: uid, authorName: name, cohortId: id, courseId, title: book, opening: why, chapters: [key], on: true, library: true, shelf: true, at, publishedAt: at } satisfies Work;
	};
	add(1, 'demo-shira', 'שירה', BANKING, 'financial-analysis', 'Rich on paper', 'What a treasury is worth on the day it has to pay someone.', 'Rich on paper', '| US$ millions | |\n|---|---|\n| In its own token | 200 |\n| In stablecoins | 50 |\n| In ETH | 30 |\n\nTwo thirds of this treasury can only be spent by hurting it. The example is the one in the review questions of Chapter 2.');
	add(2, 'demo-omer', 'עומר', BANKING, 'integration', 'What day one was missing', 'What Fei and Rari left for later.', 'What day one was missing', 'The code was not reviewed line by line.\n\nNobody owned the risk of both sides together.\n\nThe two communities had never said what they would do after a loss.\n\nNo one had agreed who decides in an emergency.\n\nAnd the people who could have fixed it were free to leave.');
	return docs;
}

/** A few questions, answers and notes on the first lesson, so the page is not empty. */
function demoPage(): Record<string, object> {
	const q = (id: string, blockId: string, who: string, body: string, answers: [string, string][] = [], extra: Partial<Question> = {}): Question => ({
		id,
		courseId: 'chochmat-hatzeruf',
		lessonId: 'the-231-gates',
		blockId,
		authorId: uidOf(who),
		authorName: HE[who],
		body,
		answers: answers.map(([name, text], i) => ({
			id: `${id}-a${i}`,
			authorId: uidOf(name),
			authorName: HE[name],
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
	const inBook = { courseId: BANKING, lessonId: 'financial-analysis' };
	const questions = [
		q('demo-b1', 's3-17', 'Gal', 'מאיפה לוקחים את החלוקה של חצי-חצי? היא קבועה או שהארגון יכול לשנות אותה?', [['Ronnie', 'היא נקבעת בהצבעה, ולכן היא יכולה להשתנות. כשכותבים על זה, רושמים תאריך ליד המספר.']], inBook),
		q('demo-b2', 's3-22', 'Eden', 'שכר בטוקנים נכנס לטבלה הזאת, או רק מה שיוצא בדולרים?', [], inBook),
		q('demo-b3', 's2-8', 'Alex', 'אז מי שמצטט את 500 המיליון פשוט טועה?', [['Gal', 'לא טועה, מודד דבר אחר: כמה העסק מגלגל, לא כמה הארגון מקבל.']], inBook),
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
		authorName: HE.Ronnie,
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
	// Kept without a name (the asker did not agree), with a long answer: the printed page must hold it.
	docs['courses/chochmat-hatzeruf/kept/earlier_demo-k2'] = {
		id: 'earlier_demo-k2',
		cohortId: 'earlier',
		cohortName: 'Cohort 0',
		lessonId: 'the-231-gates',
		blockId: 'every-pair',
		body: 'למה דווקא 231 ולא 462? הרי אפשר לקרוא כל זוג משני הצדדים.',
		answers: [
			{
				guide: true,
				body: 'כי הספר סופר שערים ולא כיוונים. אל ול"א הם שער אחד: אותן שתי אותיות, נקראות פעם מכאן ופעם משם. אם הייתם סופרים כל כיוון לחוד, הייתם מקבלים 22 כפול 21, כלומר 462, וכל שער היה נספר פעמיים. נסו לכתוב את זה בקוד: לולאה כפולה שעוברת על כל זוג, ובדיקה שמדלגת על זוג שכבר ראיתם הפוך. ספרו כמה זוגות נשארו. אחר כך מחקו את הבדיקה וספרו שוב. ההפרש הוא בדיוק מה שהספר חוסך: הוא שומר כל שער פעם אחת. https://example.org/a-very-long-address-that-should-wrap-inside-the-narrow-column-without-breaking-anything'
			}
		],
		at: AT
	} satisfies KeptQuestion;
	return docs;
}

/**
 * Crew Aleph's board, as in design/before/Board.png: a sprint on now, cards in every stage, and the
 * repository `bonim-demo/aleph`, so `npm run webhook:replay` can move a card with nobody touching it.
 */
function demoBoard(cohort: Cohort): Record<string, object> {
	const now = Date.now();
	const ago = (h: number) => new Date(now - h * 3_600_000).toISOString();
	const day = (d: number) => new Date(now + d * 86_400_000).toISOString().slice(0, 10);
	const pr = (n: number, state: 'open' | 'merged', approvedBy?: string) => ({ number: n, url: `https://github.com/bonim-demo/aleph/pull/${n}`, lines: 40 + n * 13, state, checks: 'passed' as const, ...(approvedBy ? { approvedBy } : {}) });
	const score = (works: 1 | 2 | 3 | 4, clear: 1 | 2 | 3 | 4, tested: 1 | 2 | 3 | 4, explained: 1 | 2 | 3 | 4, note: string) => ({ works, clear, tested, explained, note, by: uidOf('Ronnie'), at: ago(48) });
	const card = (n: number, title: string, stage: Card['stage'], hours: number, more: Partial<Card> = {}): Card => ({
		key: `BON-${n}`, crewId: 'aleph', title, why: '', stage, createdAt: ago(hours + 24), movedAt: ago(hours), ...more
	});
	const cards = [
		card(1, 'דף שמציג את 22 האותיות', 'shipped', 70, { ownerId: uidOf('Noam'), pr: pr(1, 'merged', uidOf('Alex')), lessonId: 'build-with-ai/put-your-name-on-the-internet', score: score(4, 4, 3, 4, 'ברור ונקי. בפעם הבאה: בדיקה לאות שחסרה.') }),
		card(2, 'תוכנה שמחשבת את 231 הצירופים', 'shipped', 50, { ownerId: uidOf('Alex'), pr: pr(2, 'merged', uidOf('Noam')), score: score(4, 3, 3, 3, 'עובד. כדאי לומר למה דווקא לולאה כפולה.') }),
		card(3, 'טופס שבודק אם צירוף נמצא בטבלה', 'explain', 3, { ownerId: uidOf('Eden'), reviewerId: uidOf('Yael'), pr: pr(4, 'open', uidOf('Yael')), review: { by: uidOf('Yael'), works: 'הטופס מוצא כל צירוף שניסיתי', question: 'מה קורה עם אות סופית?', suggestion: 'להראות את השער שבו נמצא הצירוף', at: ago(4) }, explanation: { questions: [{ text: 'למה בחרתם לחפש בלולאה ולא בטבלה מוכנה?', file: 'src/gates.js', lines: '12-30' }, { text: 'מה הבדיקה שלכם בודקת, ומה היא לא בודקת?' }], mode: 'recorded', tries: 0, by: uidOf('Ronnie'), at: ago(2) } }),
		card(4, 'חיפוש צירוף לפי שתי אותיות', 'show', 20, { ownerId: uidOf('Yael'), reviewerId: uidOf('Eden'), pr: pr(5, 'open') }),
		card(5, 'גלגל שמסובב את האותיות', 'building', 5, { ownerId: uidOf('Alex'), branch: 'BON-5-wheel' }),
		card(6, 'הסבר קצר בדף על החוק של 22', 'building', 26, { ownerId: uidOf('Eden'), notYet: { why: 'ההסבר נכון, אבל חסרה דוגמה עם אות סופית. הוסיפו אחת ונסו שוב.', by: uidOf('Ronnie'), at: ago(26) } }),
		card(7, 'הדפסה של הטבלה בדף אחד', 'next', 30),
		card(8, 'לשאול שני אנשים מה חסר בדף', 'next', 30),
		// Written work, no GitHub (phase 12): a shipped insight, and one handed in for its reader.
		card(11, 'למה 231 ולא 462', 'shipped', 160, {
			ownerId: uidOf('Noam'),
			reviewerId: uidOf('Alex'),
			lessonId: 'chochmat-hatzeruf/the-231-gates',
			piece: {
				md: 'הספר אומר: "רל״א שערים". אבל אם כל אות נפגשת עם כל אחת מ־21 האחרות, יוצא 22 כפול 21, כלומר 462.\n\n> "ואין בטובה למעלה מענג, ואין ברעה למטה מנגע."\n\nהקושיה נפתרת כשרואים ש**שער** אינו כיוון. אל ול״א הם אותו שער: אותן שתי אותיות, נקראות פעם מכאן ופעם משם. ענג ונגע הם אותו שער, ובו הדבר והפכו.\n\nמכאן חידוש קטן: הספר לא סופר מה כתוב, אלא מה אפשר לקרוא. כל שער מחזיק את שני הכיוונים, ולכן 462 חלקי 2 הם 231.',
				at: ago(60),
				handedIn: ago(60)
			},
			review: { by: uidOf('Alex'), works: 'הקושיה ברורה והתירוץ עומד', question: 'האם יש שער שבו שני הכיוונים שווים?', suggestion: 'להביא את הדוגמה של ענג ונגע כבר בפתיחה', at: ago(55) },
			score: score(4, 4, 3, 3, 'חידוש אמיתי. בפעם הבאה: מקור נוסף מחוץ לספר.')
		}),
		card(12, 'שער אחד, שני כיוונים: ענג ונגע', 'show', 6, {
			ownerId: uidOf('Eden'),
			reviewerId: uidOf('Alex'),
			piece: { md: 'ענג ונגע הם אותן שלוש אותיות. בשער אחד יש גם הטוב שבשיאו וגם הרע שבשפלו.\n\nמה שמכריע הוא הכיוון: מאיפה מתחילים לקרוא.', at: ago(6), handedIn: ago(6) }
		})
	];
	const goal = 'עשרה אנשים משתמשים בדף השערים';
	const sprint: Sprint = { crewId: 'aleph', n: 1, goal, endsOn: day(9), target: 6, startedAt: ago(24 * 5), by: uidOf('Noam'), lines: {} };
	cohort.nextCardNumber = 13;
	cohort.crews = cohort.crews.map((c) =>
		c.id === 'aleph'
			? { ...c, repo: 'bonim-demo/aleph', sprint: { n: 1, goal, endsOn: sprint.endsOn, target: 6, startedAt: sprint.startedAt }, building: { [uidOf('Alex')]: 'BON-5', [uidOf('Eden')]: 'BON-6' } }
			: c
	);
	const docs: Record<string, object> = { [`cohorts/${DEMO_COHORT}/sprints/aleph_1`]: sprint };
	for (const c of cards) docs[`cohorts/${DEMO_COHORT}/cards/${c.key}`] = c;
	// Their points, as scoring paid them: 10 for explaining and 20 for shipping, each.
	const users: Record<string, object> = {};
	for (const [key, who] of [['BON-1', 'Noam'], ['BON-2', 'Alex'], ['BON-11', 'Noam']] as const) {
		for (const [kind, points] of [['explaining', 10], ['shipping', 20]] as const) {
			const id = `${kind}_card_${key}`;
			docs[`cohorts/${DEMO_COHORT}/points/${id}`] = { id, userId: uidOf(who), kind, points, cause: { type: 'card', id: key }, at: ago(48), about: key };
		}
		const was = users[uidOf(who)] as { total: number; lines: number; shipped: number } | undefined;
		users[uidOf(who)] = { total: (was?.total ?? 0) + 30, lines: (was?.lines ?? 0) + 2, shipped: (was?.shipped ?? 0) + 1, useful: 0, helpingWeeks: {} };
	}
	docs[`cohorts/${DEMO_COHORT}/tally/all`] = { users };
	const ev = (id: string, actorId: string, type: string, refs: object, h: number) => (docs[`cohorts/${DEMO_COHORT}/events/${id}`] = { id, actorId, type, refs: { crewId: 'aleph', ...refs }, at: ago(h) });
	// The card sent back to Eden, with its notice.
	docs[`users/${uidOf('Eden')}/notices/demo-n1`] = { id: 'demo-n1', kind: 'answered', cohortId: DEMO_COHORT, text: 'notice.sentBack', vars: { key: 'BON-6' }, href: `/build?c=${DEMO_COHORT}&crew=aleph&card=BON-6`, at: ago(26), by: uidOf('Ronnie') };
	ev('demo-b1', uidOf('Yael'), 'card_moved', { cardKey: 'BON-3', stage: 'explain' }, 3);
	ev('demo-b2', 'system', 'card_moved', { cardKey: 'BON-5', stage: 'building' }, 5);
	ev('demo-b3', uidOf('Yael'), 'pr_linked', { cardKey: 'BON-4', n: 5 }, 20);
	return docs;
}
