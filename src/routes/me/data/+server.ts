import { error } from '@sveltejs/kit';
import type { Query } from 'firebase-admin/firestore';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/firebase.ts';

// A copy of everything the network holds about this person (phase 11), as one JSON file.
// Read by the server for the signed-in person only. What others wrote is left out, except
// answers to this person's own questions.
export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.actor || !locals.user) error(401, 'sign in');
	const uid = locals.actor.uid;
	const all = async (q: Query) => (await q.get()).docs.map((d) => ({ path: d.ref.path, ...d.data() }));
	const one = async (path: string) => (await db.doc(path).get()).data() ?? null;
	const cohorts = [];
	for (const c of locals.user.cohortIds) {
		const channels = (await db.collection(`cohorts/${c}/channels`).get()).docs;
		cohorts.push({
			cohortId: c,
			member: await one(`cohorts/${c}/members/${uid}`),
			private: await one(`cohorts/${c}/private/${uid}`),
			reading: await one(`cohorts/${c}/reading/${uid}`),
			points: await all(db.collection(`cohorts/${c}/points`).where('userId', '==', uid)),
			cards: await all(db.collection(`cohorts/${c}/cards`).where('ownerId', '==', uid)),
			questions: await all(db.collection(`cohorts/${c}/questions`).where('authorId', '==', uid)),
			// How many it helped, not who.
			voices: (await db.collection(`cohorts/${c}/voices`).where('userId', '==', uid).get()).docs.map((d) => ({ path: d.ref.path, ...d.data(), thanks: (d.get('thanks') as string[]).length })),
			reports: await all(db.collection(`cohorts/${c}/reports`).where('by', '==', uid)),
			messages: (await Promise.all(channels.map((ch) => all(ch.ref.collection('messages').where('authorId', '==', uid))))).flat()
		});
	}
	const copy = {
		madeAt: new Date().toISOString(),
		user: locals.user,
		// What I asked for and wait for: groups I asked to join, and courses with no group yet.
		asks: await Promise.all(((await one(`users/${uid}`))?.asks as string[] | undefined ?? []).map((c) => one(`cohorts/${c}/asks/${uid}`))),
		waits: await all(db.collection('waits').where('userId', '==', uid)),
		notices: await all(db.collection(`users/${uid}/notices`)),
		// A device's address is a key to send to it: only when it was added.
		devices: (await db.collection(`users/${uid}/push`).get()).docs.map((d) => ({ id: d.id, at: d.get('at') })),
		supports: [...(await all(db.collection('supports').where('memberId', '==', uid))), ...(await all(db.collection('supports').where('supporterId', '==', uid)))],
		cohorts
	};
	return new Response(JSON.stringify(copy, null, 2), {
		headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="my-data.json"', 'cache-control': 'private, no-store' }
	});
};
