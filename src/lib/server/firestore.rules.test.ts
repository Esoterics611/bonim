// Firestore rules, run against the emulator: `npm run test:emulator`.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
	assertFails,
	assertSucceeds,
	initializeTestEnvironment,
	type RulesTestEnvironment
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';

let env: RulesTestEnvironment;
const NOAM = 'u-noam';
const EDEN = 'u-eden';

beforeAll(async () => {
	const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
	if (!host) throw new Error('Run with the Firestore emulator: npm run test:emulator');
	env = await initializeTestEnvironment({
		projectId: 'demo-bonim-rules',
		firestore: { rules: readFileSync('firestore.rules', 'utf8'), host, port: Number(port) }
	});
});

afterAll(async () => {
	await env?.cleanup();
});

beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (ctx) => {
		const db = ctx.firestore();
		await setDoc(doc(db, `users/${NOAM}`), { id: NOAM, name: 'Noam', locale: 'en' });
		await setDoc(doc(db, `users/${EDEN}`), { id: EDEN, name: 'Eden', locale: 'he' });
		await setDoc(doc(db, 'cohorts/c1'), { id: 'c1', name: 'Cohort 1' });
		await setDoc(doc(db, 'courses/build-with-ai'), { id: 'build-with-ai' });
		await setDoc(doc(db, `requests/${NOAM}/ids/abc12345`), { uid: NOAM, at: 'x' });
		await setDoc(doc(db, `cohorts/c1/members/${NOAM}`), { userId: NOAM, role: 'member', active: true });
		await setDoc(doc(db, `cohorts/c1/private/${NOAM}`), { userId: NOAM, paid: false });
		await setDoc(doc(db, 'cohorts/c2'), { id: 'c2', name: 'Cohort 2' });
		await setDoc(doc(db, `cohorts/c2/members/${EDEN}`), { userId: EDEN, role: 'member', active: true });
		await setDoc(doc(db, `invites/${'a'.repeat(64)}`), { cohortId: 'c1', role: 'member' });
		await setDoc(doc(db, 'applications/a1'), { name: 'Dana', contact: 'dana@example.test' });
		await setDoc(doc(db, 'rates/visitor-1'), { count: 1 });
	});
});

const as = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

describe('a user document', () => {
	it('can be read by its own person', async () => {
		await assertSucceeds(getDoc(doc(as(NOAM), `users/${NOAM}`)));
	});

	it('cannot be read by anyone else, or by a visitor', async () => {
		await assertFails(getDoc(doc(as(EDEN), `users/${NOAM}`)));
		await assertFails(getDoc(doc(as(null), `users/${NOAM}`)));
	});

	it('cannot be listed, not even filtered to oneself', async () => {
		await assertFails(getDocs(collection(as(NOAM), 'users')));
		await assertFails(getDocs(query(collection(as(NOAM), 'users'), where('id', '==', NOAM))));
	});

	it('cannot be written by the browser, not even by its own person', async () => {
		const db = as(NOAM);
		await assertFails(updateDoc(doc(db, `users/${NOAM}`), { locale: 'he' }));
		await assertFails(setDoc(doc(db, `users/${NOAM}`), { id: NOAM, name: 'Noam', locale: 'he' }));
		await assertFails(deleteDoc(doc(db, `users/${NOAM}`)));
		await assertFails(setDoc(doc(as('u-new'), 'users/u-new'), { id: 'u-new', name: 'New' }));
	});
});

describe('everything else', () => {
	it('is closed to members and visitors, for reading and writing', async () => {
		for (const db of [as(NOAM), as(null)]) {
			await assertFails(getDoc(doc(db, 'cohorts/c1')));
			await assertFails(getDoc(doc(db, 'courses/build-with-ai')));
			await assertFails(getDoc(doc(db, `requests/${NOAM}/ids/abc12345`)));
			await assertFails(setDoc(doc(db, 'cohorts/c2'), { id: 'c2' }));
			await assertFails(setDoc(doc(db, 'anything/at-all'), { x: 1 }));
		}
	});
});

describe('phase 2: doors', () => {
	it('a member cannot read another cohort, or its people', async () => {
		await assertFails(getDoc(doc(as(NOAM), 'cohorts/c2')));
		await assertFails(getDoc(doc(as(NOAM), `cohorts/c2/members/${EDEN}`)));
		await assertFails(getDocs(collection(as(NOAM), 'cohorts/c2/members')));
	});

	it('a pause leaves nothing others can read: not the periods, not notices, not devices (phase 9)', async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			await setDoc(doc(db, `cohorts/c1/private/${EDEN}`), { userId: EDEN, paid: false, pauses: [{ from: '2027-01-12T10:00:00Z' }] });
			await setDoc(doc(db, `users/${EDEN}/notices/n1`), { id: 'n1', kind: 'waits' });
			await setDoc(doc(db, `users/${EDEN}/push/d1`), { id: 'd1', endpoint: 'https://push.example/1' });
			await setDoc(doc(db, 'cohorts/c1/notices/n2'), { id: 'n2', kind: 'live' });
		});
		const noam = as(NOAM);
		await assertFails(getDoc(doc(noam, `cohorts/c1/private/${EDEN}`)));
		await assertFails(getDocs(collection(noam, 'cohorts/c1/private')));
		await assertFails(getDoc(doc(noam, `users/${EDEN}/notices/n1`)));
		await assertFails(getDoc(doc(noam, `users/${EDEN}/push/d1`)));
		await assertFails(getDocs(collection(noam, 'cohorts/c1/notices')));
		// Supporters' data is read through the server only (phase 9b).
		await assertFails(getDocs(collection(noam, 'supports')));
		await assertFails(getDoc(doc(noam, 'supportInvites/x')));
		// A record's address is claimed through the server only (phase 10): nobody writes or lists them.
		await assertFails(getDocs(collection(noam, 'records')));
		await assertFails(setDoc(doc(noam, 'records/noam-levi'), { address: 'noam-levi', userId: NOAM }));
		// Not even one's own: Today reads them through the server.
		await assertFails(getDoc(doc(as(EDEN), `cohorts/c1/private/${EDEN}`)));
		await assertFails(setDoc(doc(as(EDEN), `users/${EDEN}/push/d2`), { endpoint: 'https://x' }));
	});

	it('a member cannot change their own role, or come back after being removed', async () => {
		const db = as(NOAM);
		await assertFails(updateDoc(doc(db, `cohorts/c1/members/${NOAM}`), { role: 'guide' }));
		await assertFails(updateDoc(doc(db, `cohorts/c1/members/${NOAM}`), { active: true }));
		await assertFails(updateDoc(doc(db, `cohorts/c1/private/${NOAM}`), { paid: true }));
		await assertFails(setDoc(doc(db, `cohorts/c2/members/${NOAM}`), { userId: NOAM, role: 'member', active: true }));
	});

	it('nobody lists users, not even a member of a cohort', async () => {
		await assertFails(getDocs(collection(as(NOAM), 'users')));
		await assertFails(getDocs(collection(as(EDEN), 'users')));
	});

	it('invites, applications and visit counts are read and written only by the server', async () => {
		for (const db of [as(NOAM), as(null), env.authenticatedContext('u-owner', { owner: true }).firestore()]) {
			await assertFails(getDoc(doc(db, `invites/${'a'.repeat(64)}`)));
			await assertFails(getDocs(collection(db, 'invites')));
			await assertFails(setDoc(doc(db, `invites/${'b'.repeat(64)}`), { cohortId: 'c1', role: 'guide' }));
			await assertFails(getDoc(doc(db, 'applications/a1')));
			await assertFails(setDoc(doc(db, 'applications/a2'), { name: 'Spam' }));
			await assertFails(getDoc(doc(db, 'rates/visitor-1')));
			await assertFails(setDoc(doc(db, 'rates/visitor-1'), { count: 0 }));
		}
	});
});

describe('groups', () => {
	it('who sits, who asks and what they wrote are never read from a browser', async () => {
		await env.withSecurityRulesDisabled(async (c) => {
			await setDoc(doc(c.firestore(), 'cohorts/g1'), { id: 'g1', door: 'ask', seats: 12, seated: [NOAM] });
			await setDoc(doc(c.firestore(), `cohorts/g1/members/${NOAM}`), { userId: NOAM, name: 'Noam', role: 'member', active: true });
			await setDoc(doc(c.firestore(), `cohorts/g1/asks/${EDEN}`), { userId: EDEN, email: 'e@example.test', words: 'x', state: 'new' });
			await setDoc(doc(c.firestore(), 'waits/w1'), { id: 'w1', courseId: 'x', email: 'w@example.test', userId: NOAM });
			await setDoc(doc(c.firestore(), `cohorts/g1/private/${NOAM}`), { userId: NOAM, calendar: 'secret' });
		});
		for (const who of [null, NOAM, EDEN]) {
			await assertFails(getDoc(doc(as(who), 'cohorts/g1')));
			await assertFails(getDoc(doc(as(who), `cohorts/g1/asks/${EDEN}`)));
			await assertFails(getDocs(collection(as(who), 'cohorts/g1/asks')));
			await assertFails(updateDoc(doc(as(who), 'cohorts/g1'), { door: 'open' }));
			// Who waits for a course, and the secret end of a calendar's address.
			await assertFails(getDoc(doc(as(who), 'waits/w1')));
			await assertFails(getDocs(collection(as(who), 'waits')));
			await assertFails(getDoc(doc(as(who), `cohorts/g1/private/${NOAM}`)));
			await assertFails(setDoc(doc(as(who), `cohorts/g1/asks/${EDEN}`), { userId: EDEN, state: 'yes' }));
		}
	});
});

describe('the owner claim', () => {
	it('opens nothing more in the browser: owners act through commands too', async () => {
		const db = env.authenticatedContext('u-owner', { owner: true }).firestore();
		await assertFails(getDoc(doc(db, `users/${NOAM}`)));
		await assertFails(getDoc(doc(db, 'cohorts/c1')));
		await assertFails(getDocs(collection(db, 'users')));
		await assertFails(setDoc(doc(db, 'cohorts/c2'), { id: 'c2' }));
		await assertFails(setDoc(doc(db, 'courses/new'), { id: 'new' }));
		await assertFails(getDoc(doc(db, `requests/${NOAM}/ids/abc12345`)));
	});
});

describe('phase 3: the page', () => {
	it('lessons, questions, notes, kept questions and reading places are read only through the server', async () => {
		for (const db of [as(NOAM), as(null)]) {
			await assertFails(getDoc(doc(db, 'courses/chochmat-hatzeruf/lessons/the-231-gates_en')));
			await assertFails(getDocs(collection(db, 'courses/chochmat-hatzeruf/lessons')));
			await assertFails(getDocs(collection(db, 'courses/chochmat-hatzeruf/kept')));
			await assertFails(getDocs(collection(db, 'cohorts/c1/questions')));
			await assertFails(getDocs(collection(db, 'cohorts/c1/pageNotes')));
			await assertFails(getDoc(doc(db, `cohorts/c1/reading/${NOAM}`)));
		}
	});

	it('a member cannot write a question, answer or note straight into the database', async () => {
		const db = as(NOAM);
		await assertFails(setDoc(doc(db, 'cohorts/c1/questions/q1'), { id: 'q1', authorId: NOAM, body: 'Hi' }));
		await assertFails(setDoc(doc(db, 'cohorts/c1/pageNotes/n1'), { id: 'n1', body: 'Note' }));
		await assertFails(setDoc(doc(db, 'courses/chochmat-hatzeruf/kept/c1_q1'), { id: 'c1_q1' }));
		await assertFails(setDoc(doc(db, `cohorts/c1/reading/${NOAM}`), { userId: NOAM, place: {}, done: {} }));
	});
});

describe('phase 6: talk, pace and presence', () => {
	const GUIDE = 'u-guide';
	const MAYA = 'u-maya';
	const GONE = 'u-gone';
	const msg = 'cohorts/c1/channels';

	beforeEach(async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			const put = (path: string, data: object) => setDoc(doc(db, path), data);
			await put(`cohorts/c1/members/${NOAM}`, { userId: NOAM, role: 'member', active: true, crewId: 'aleph' });
			await put(`cohorts/c1/members/${MAYA}`, { userId: MAYA, role: 'member', active: true, crewId: 'bet' });
			await put(`cohorts/c1/members/${GUIDE}`, { userId: GUIDE, role: 'guide', active: true });
			await put(`cohorts/c1/members/${GONE}`, { userId: GONE, role: 'member', active: false, crewId: 'aleph' });
			await put('cohorts/c1/pairs/r1-0', { id: 'r1-0', memberIds: [NOAM, GONE] });
			await put('cohorts/c1/pairs/r1-1', { id: 'r1-1', memberIds: [MAYA, 'u-other'] });
			for (const ch of ['cohort', 'crew-aleph', 'crew-bet', 'pair-r1-0', 'pair-r1-1', `guides-${NOAM}`, `guides-${MAYA}`]) {
				await put(`${msg}/${ch}/messages/m0`, { id: 'm0', authorId: GUIDE, body: 'Welcome', at: Timestamp.now() });
			}
			await put(`cohorts/c2/channels/cohort/messages/m0`, { id: 'm0', authorId: EDEN, body: 'Other cohort', at: Timestamp.now() });
			await put('cohorts/c1/tables/office-u-guide', { id: 'office-u-guide', kind: 'office', guideId: GUIDE, until: '2027-01-01T00:00:00Z' });
			await put('cohorts/c1/rounds/r2', { id: 'r2', state: 'draft', groups: [{ memberIds: [NOAM, MAYA] }] });
			await put('cohorts/c1/reports/x1', { id: 'x1', by: NOAM, about: MAYA, why: 'Rude' });
			await put('cohorts/c1/hidden/m9', { channelId: 'cohort', by: GUIDE });
		});
	});

	/** A message and its pace, in one batch, as the browser sends them. */
	function say(db: ReturnType<typeof as>, ch: string, id: string, data: Record<string, unknown> = {}, pace: Record<string, unknown> = {}) {
		const b = writeBatch(db);
		b.set(doc(db, `${msg}/${ch}/messages/${id}`), { id, authorId: NOAM, body: 'Hello', at: serverTimestamp(), ...data });
		b.set(doc(db, `cohorts/c1/pace/${NOAM}`), { at: serverTimestamp(), channel: ch, message: id, ...pace });
		return b.commit();
	}

	it('a member reads the cohort, their crew, their pair and their own channel with the guides', async () => {
		const db = as(NOAM);
		for (const ch of ['cohort', 'crew-aleph', 'pair-r1-0', `guides-${NOAM}`]) await assertSucceeds(getDocs(collection(db, `${msg}/${ch}/messages`)));
	});

	it("a member cannot read another crew's channel, another pair's, another member's with the guides, or another cohort", async () => {
		const db = as(NOAM);
		for (const ch of ['crew-bet', 'pair-r1-1', `guides-${MAYA}`, 'live_l1', 'anything']) {
			await assertFails(getDocs(collection(db, `${msg}/${ch}/messages`)));
			await assertFails(getDoc(doc(db, `${msg}/${ch}/messages/m0`)));
		}
		await assertFails(getDocs(collection(db, 'cohorts/c2/channels/cohort/messages')));
	});

	it('someone removed, or a visitor, reads no channel, not even their old crew or pair', async () => {
		for (const db of [as(GONE), as(null)]) {
			for (const ch of ['cohort', 'crew-aleph', 'pair-r1-0']) await assertFails(getDocs(collection(db, `${msg}/${ch}/messages`)));
		}
	});

	it("guides and the owner read every channel of the cohort, each member's channel with the guides included", async () => {
		for (const db of [as(GUIDE), env.authenticatedContext('u-owner', { owner: true }).firestore()]) {
			for (const ch of ['cohort', 'crew-aleph', 'crew-bet', 'pair-r1-1', `guides-${NOAM}`, `guides-${MAYA}`]) {
				await assertSucceeds(getDocs(collection(db, `${msg}/${ch}/messages`)));
			}
		}
	});

	it('a message is written by its own author, at the server time, with the pace in the same batch', async () => {
		await assertSucceeds(say(as(NOAM), 'crew-aleph', 'm1'));
	});

	it('a message without its pace, as someone else, or with the browser\'s own clock is refused', async () => {
		const db = as(NOAM);
		await assertFails(setDoc(doc(db, `${msg}/cohort/messages/m1`), { id: 'm1', authorId: NOAM, body: 'Hi', at: serverTimestamp() }));
		await assertFails(say(db, 'cohort', 'm2', { authorId: MAYA }));
		await assertFails(say(db, 'cohort', 'm3', { at: Timestamp.fromMillis(Date.now()) }));
		await assertFails(say(db, 'cohort', 'm4', { id: 'm5' }));
		await assertFails(say(db, 'cohort', 'm6', {}, { message: 'm7' }));
		await assertFails(say(db, 'cohort', 'm8', {}, { channel: 'crew-aleph' }));
	});

	it('a message of the wrong length, with extra fields, or in a channel not theirs is refused', async () => {
		const db = as(NOAM);
		await assertFails(say(db, 'cohort', 'm1', { body: 'x'.repeat(4001) }));
		await assertFails(say(db, 'cohort', 'm2', { body: '' }));
		await assertFails(say(db, 'cohort', 'm3', { hiddenBy: NOAM }));
		await assertFails(say(db, 'cohort', 'm4', { editedAt: serverTimestamp() }));
		await assertFails(say(db, 'crew-bet', 'm5'));
		await assertFails(say(db, 'pair-r1-1', 'm6'));
		await assertSucceeds(say(db, 'cohort', 'm7', { body: 'x'.repeat(4000) }));
	});

	it('files must be pictures or files this cohort took in, at most four', async () => {
		const db = as(NOAM);
		const pic = { path: 'cohorts/c1/pictures/AAAAAAAAAAAAAAAAAAAA', kind: 'image', name: 'board.jpg' };
		await assertFails(say(db, 'cohort', 'm1', { body: '', files: [{ ...pic, path: 'cohorts/c2/pictures/AAAAAAAAAAAAAAAAAAAA' }] }));
		await assertFails(say(db, 'cohort', 'm2', { body: '', files: [{ ...pic, kind: 'file' }] }));
		await assertFails(say(db, 'cohort', 'm3', { body: '', files: [pic, pic, pic, pic, pic] }));
		await assertFails(say(db, 'cohort', 'm4', { body: '', files: [{ ...pic, url: 'https://elsewhere.example' }] }));
		await assertSucceeds(say(db, 'cohort', 'm5', { body: '', files: [pic, { path: 'cohorts/c1/files/BBBBBBBBBBBBBBBBBBBB', kind: 'file', name: 'notes.pdf' }] }));
	});

	it('one message every 3 seconds: the second within 3 seconds is refused', async () => {
		const db = as(NOAM);
		await assertSucceeds(say(db, 'cohort', 'm1'));
		await assertFails(say(db, 'cohort', 'm2'));
	});

	it('the pace cannot be moved on alone, or onto a message that is there already', async () => {
		const db = as(NOAM);
		await assertFails(setDoc(doc(db, `cohorts/c1/pace/${NOAM}`), { at: serverTimestamp(), channel: 'cohort', message: 'm1' }));
		await assertFails(setDoc(doc(db, `cohorts/c1/pace/${NOAM}`), { at: serverTimestamp(), channel: 'cohort', message: 'm0' }));
		await assertFails(setDoc(doc(as(MAYA), `cohorts/c1/pace/${NOAM}`), { at: serverTimestamp(), channel: 'cohort', message: 'm1' }));
	});

	it('the author edits the words for 15 minutes; nobody else, and nothing else', async () => {
		await assertSucceeds(say(as(NOAM), 'cohort', 'm1'));
		const path = `${msg}/cohort/messages/m1`;
		await assertSucceeds(updateDoc(doc(as(NOAM), path), { body: 'Hello again', editedAt: serverTimestamp() }));
		await assertFails(updateDoc(doc(as(NOAM), path), { body: 'Hi', editedAt: Timestamp.now() }));
		await assertFails(updateDoc(doc(as(NOAM), path), { authorId: MAYA, editedAt: serverTimestamp() }));
		await assertFails(updateDoc(doc(as(NOAM), path), { hiddenBy: NOAM, editedAt: serverTimestamp() }));
		await assertFails(updateDoc(doc(as(GUIDE), path), { body: 'Changed', editedAt: serverTimestamp() }));
		await assertFails(deleteDoc(doc(as(NOAM), path)));
	});

	it('after 15 minutes, or once a guide hid it, the words stay as they are', async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			await setDoc(doc(ctx.firestore(), `${msg}/cohort/messages/old`), { id: 'old', authorId: NOAM, body: 'Old', at: Timestamp.fromMillis(Date.now() - 16 * 60_000) });
			await setDoc(doc(ctx.firestore(), `${msg}/cohort/messages/hid`), { id: 'hid', authorId: NOAM, body: '', at: Timestamp.now(), hiddenBy: GUIDE });
		});
		await assertFails(updateDoc(doc(as(NOAM), `${msg}/cohort/messages/old`), { body: 'New', editedAt: serverTimestamp() }));
		await assertFails(updateDoc(doc(as(NOAM), `${msg}/cohort/messages/hid`), { body: 'Back', editedAt: serverTimestamp() }));
	});

	it('a guide hides through the server only, never by writing the message', async () => {
		await assertFails(updateDoc(doc(as(GUIDE), `${msg}/cohort/messages/m0`), { body: '', hiddenBy: GUIDE }));
		await assertFails(deleteDoc(doc(as(GUIDE), `${msg}/cohort/messages/m0`)));
	});

	it('presence is written by its own person at the server time, and read by the cohort only', async () => {
		const mine = doc(as(NOAM), `cohorts/c1/presence/${NOAM}`);
		await assertSucceeds(setDoc(mine, { at: serverTimestamp(), where: '/hall' }));
		await assertSucceeds(getDocs(collection(as(MAYA), 'cohorts/c1/presence')));
		await assertSucceeds(setDoc(mine, { at: serverTimestamp(), where: '/learn/c/l#b-x', para: 2, table: 'crew-aleph' }));
		await assertSucceeds(deleteDoc(mine));
		await assertFails(setDoc(mine, { at: serverTimestamp(), where: '/hall', table: 'live_c1_l1' }));
		await assertFails(setDoc(mine, { at: serverTimestamp(), where: '/hall', para: 'two' }));
		await assertFails(setDoc(doc(as(MAYA), `cohorts/c1/presence/${NOAM}`), { at: serverTimestamp(), where: '/hall' }));
		await assertFails(setDoc(mine, { at: Timestamp.now(), where: '/hall' }));
		await assertFails(setDoc(mine, { at: serverTimestamp(), where: '/hall', name: 'Ronnie' }));
		await assertFails(setDoc(doc(as(GONE), `cohorts/c1/presence/${GONE}`), { at: serverTimestamp(), where: '/hall' }));
		await assertFails(setDoc(doc(as(EDEN), `cohorts/c1/presence/${EDEN}`), { at: serverTimestamp(), where: '/hall' }));
		await assertFails(getDocs(collection(as(EDEN), 'cohorts/c1/presence')));
		await assertFails(getDocs(collection(as(null), 'cohorts/c1/presence')));
	});

	it('office hours are read by the cohort and written by the server only', async () => {
		await assertSucceeds(getDocs(collection(as(NOAM), 'cohorts/c1/tables')));
		await assertFails(getDocs(collection(as(EDEN), 'cohorts/c1/tables')));
		await assertFails(setDoc(doc(as(GUIDE), 'cohorts/c1/tables/office-u-guide'), { until: '2099-01-01T00:00:00Z' }));
	});

	it('draft pairs, pairs, reports and hidden messages are read only through the server', async () => {
		for (const db of [as(NOAM), as(GUIDE), as(MAYA)]) {
			await assertFails(getDoc(doc(db, 'cohorts/c1/rounds/r2')));
			await assertFails(getDocs(collection(db, 'cohorts/c1/pairs')));
			await assertFails(getDoc(doc(db, 'cohorts/c1/reports/x1')));
			await assertFails(getDoc(doc(db, 'cohorts/c1/hidden/m9')));
			await assertFails(setDoc(doc(db, 'cohorts/c1/reports/x2'), { by: NOAM }));
		}
	});
});

describe('phase 6: a cohort under 18', () => {
	const GUIDE = 'u-guide';
	const GUIDE2 = 'u-guide2';
	const MAYA = 'u-maya';

	beforeEach(async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			await setDoc(doc(db, 'cohorts/y1'), { id: 'y1', ages: 'under18' });
			for (const [uid, role] of [[NOAM, 'member'], [MAYA, 'member'], [GUIDE, 'guide'], [GUIDE2, 'guide']]) {
				await setDoc(doc(db, `cohorts/y1/members/${uid}`), { userId: uid, role, active: true });
			}
			await setDoc(doc(db, `cohorts/y1/channels/guides-${NOAM}/messages/m0`), { id: 'm0', authorId: GUIDE, body: 'Hi', at: Timestamp.now() });
		});
	});

	it("a member's channel with the guides is shared by every guide: no adult talks with one member alone", async () => {
		await assertSucceeds(getDocs(collection(as(GUIDE), `cohorts/y1/channels/guides-${NOAM}/messages`)));
		await assertSucceeds(getDocs(collection(as(GUIDE2), `cohorts/y1/channels/guides-${NOAM}/messages`)));
		await assertSucceeds(getDocs(collection(as(NOAM), `cohorts/y1/channels/guides-${NOAM}/messages`)));
		await assertFails(getDocs(collection(as(MAYA), `cohorts/y1/channels/guides-${NOAM}/messages`)));
	});

	it('there is no channel between one guide and one member, or between any two people', async () => {
		for (const ch of [`guide-${GUIDE}-${NOAM}`, `dm-${NOAM}-${MAYA}`, `${GUIDE}`]) {
			await assertFails(getDocs(collection(as(GUIDE), `cohorts/y1/channels/${ch}/messages`)));
			const db = as(NOAM);
			const b = writeBatch(db);
			b.set(doc(db, `cohorts/y1/channels/${ch}/messages/m1`), { id: 'm1', authorId: NOAM, body: 'Hi', at: serverTimestamp() });
			b.set(doc(db, `cohorts/y1/pace/${NOAM}`), { at: serverTimestamp(), channel: ch, message: 'm1' });
			await assertFails(b.commit());
		}
	});
});

describe('phase 23: who is here', () => {
	const MAYA = 'u-maya';
	beforeEach(async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			for (const u of [NOAM, MAYA]) await setDoc(doc(db, `cohorts/c1/members/${u}`), { userId: u, role: 'member', active: true });
			await setDoc(doc(db, `cohorts/c1/hands/${NOAM}`), { userId: NOAM, text: 'help' });
			await setDoc(doc(db, 'cohorts/c1/hours/usual'), { n: {} });
		});
	});
	it('a hand is seen by whoever raised it, and written by the server only', async () => {
		await assertSucceeds(getDoc(doc(as(NOAM), `cohorts/c1/hands/${NOAM}`)));
		await assertFails(getDoc(doc(as(MAYA), `cohorts/c1/hands/${NOAM}`)));
		await assertFails(getDocs(collection(as(MAYA), 'cohorts/c1/hands')));
		await assertFails(setDoc(doc(as(NOAM), `cohorts/c1/hands/${NOAM}`), { userId: NOAM }));
		await assertFails(getDoc(doc(as(NOAM), 'cohorts/c1/hours/usual')));
	});
	it('takes a stop as a table and one line of words, and no other shape', async () => {
		const mine = doc(as(NOAM), `cohorts/c1/presence/${NOAM}`);
		const base = { at: serverTimestamp(), where: '/here' };
		await assertSucceeds(setDoc(mine, { ...base, table: 'try-stat.l1.p-mean', say: 'x'.repeat(120) }));
		await assertSucceeds(setDoc(mine, { ...base, table: 'ev-evening-1.2-0' }));
		await assertFails(setDoc(mine, { ...base, table: 'ev-evening-1' }));
		await assertFails(setDoc(mine, { ...base, table: 'try-stat.l1' }));
		await assertFails(setDoc(mine, { ...base, table: 'try-stat/l1/p-mean' }));
		await assertFails(setDoc(mine, { ...base, say: 'x'.repeat(121) }));
	});
});

describe('phase 21: a workshop', () => {
	const MAYA = 'u-maya';
	beforeEach(async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			await setDoc(doc(db, `cohorts/c1/members/${NOAM}`), { userId: NOAM, role: 'member', active: true, crewId: 'aleph', seats: ['w-one'] });
			await setDoc(doc(db, `cohorts/c1/members/${MAYA}`), { userId: MAYA, role: 'member', active: true, crewId: 'bet' });
			await setDoc(doc(db, 'cohorts/c1/nights/n1'), { id: 'n1', link: 'secret' });
			await setDoc(doc(db, 'cohorts/c1/nights/n1/lines/l1'), { id: 'l1', guest: 'g' });
			await setDoc(doc(db, 'cohorts/c1/voices/BON-1-0'), { id: 'BON-1-0', userId: NOAM, audioPath: 'x' });
			await setDoc(doc(db, 'cohorts/c1/workshops/one'), { id: 'one', parts: { numbers: NOAM } });
			await setDoc(doc(db, 'cohorts/c1/channels/crew-w-one/messages/m0'), { id: 'm0', authorId: NOAM, body: 'hi', at: Timestamp.now() });
			await setDoc(doc(db, 'cohorts/c1/channels/crew-aleph/messages/m0'), { id: 'm0', authorId: NOAM, body: 'hi', at: Timestamp.now() });
		});
	});
	it('is never read from the browser, not even by who sits in it: it knows who holds what', async () => {
		for (const who of [NOAM, MAYA]) await assertFails(getDoc(doc(as(who), 'cohorts/c1/workshops/one')));
		await assertFails(setDoc(doc(as(NOAM), 'cohorts/c1/workshops/one'), { parts: {} }));
	});
	it('an open night and what guests wrote come only through the server (phase 24)', async () => {
		for (const p of ['nights/n1', 'nights/n1/lines/l1']) await assertFails(getDoc(doc(as(NOAM), `cohorts/c1/${p}`)));
		await assertFails(setDoc(doc(as(NOAM), 'cohorts/c1/nights/n1/lines/l2'), { text: 'x' }));
	});
	it('a voice left at a stop is never read or written from the browser, not even by its speaker (phase 22)', async () => {
		await assertFails(getDoc(doc(as(NOAM), 'cohorts/c1/voices/BON-1-0')));
		await assertFails(setDoc(doc(as(NOAM), 'cohorts/c1/voices/BON-1-0'), { keep: 'course' }));
	});
	it("opens its team's talk to the seated, beside their home crew's, and to no one else", async () => {
		await assertSucceeds(getDocs(collection(as(NOAM), 'cohorts/c1/channels/crew-w-one/messages')));
		await assertSucceeds(getDocs(collection(as(NOAM), 'cohorts/c1/channels/crew-aleph/messages')));
		await assertFails(getDocs(collection(as(MAYA), 'cohorts/c1/channels/crew-w-one/messages')));
	});
});

describe('phase 20: sentences and guesses', () => {
	it('are never read or written from the browser, not even by their own person', async () => {
		for (const path of [`cohorts/c1/reading/${NOAM}`, 'cohorts/c1/guesses/economics_l1_who']) {
			await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), path), { answers: { [NOAM]: 1 } }));
			await assertFails(getDoc(doc(as(NOAM), path)));
			await assertFails(setDoc(doc(as(NOAM), path), { answers: { [NOAM]: 2 } }));
		}
		await assertFails(getDocs(collection(as(NOAM), 'cohorts/c1/guesses')));
	});
});

describe('phase 19: what a member chose for their path', () => {
	const GUIDE = 'u-guide';
	const MAYA = 'u-maya';
	const path = `cohorts/c1/paths/${NOAM}`;
	beforeEach(async () => {
		await env.withSecurityRulesDisabled(async (ctx) => {
			const db = ctx.firestore();
			await setDoc(doc(db, `cohorts/c1/members/${MAYA}`), { userId: MAYA, role: 'member', active: true });
			await setDoc(doc(db, `cohorts/c1/members/${GUIDE}`), { userId: GUIDE, role: 'guide', active: true });
			await setDoc(doc(db, path), { userId: NOAM, order: ['statistics/l1'] });
		});
	});
	it('is read by them and by guides', async () => {
		await assertSucceeds(getDoc(doc(as(NOAM), path)));
		await assertSucceeds(getDoc(doc(as(GUIDE), path)));
		await assertSucceeds(getDocs(collection(as(GUIDE), 'cohorts/c1/paths')));
	});
	it('is not read by others in the cohort or outside it, and nobody writes it from the browser', async () => {
		for (const who of [MAYA, EDEN, null]) await assertFails(getDoc(doc(as(who), path)));
		await assertFails(getDocs(collection(as(NOAM), 'cohorts/c1/paths')));
		for (const who of [NOAM, GUIDE]) await assertFails(setDoc(doc(as(who), path), { userId: NOAM, order: [] }));
	});
});
