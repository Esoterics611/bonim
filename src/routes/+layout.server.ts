import type { LayoutServerLoad } from './$types';
import type { User } from '#lib/domain/types.ts';
import { DEMO_PEOPLE } from '#lib/server/demo.ts';
import { db } from '#lib/server/firebase.ts';

/** Laptop stage: the made-up people, then everyone who joined since the app started (by invite, or "a new person"). */
async function demoPeople() {
	const made = DEMO_PEOPLE.map(({ uid, name, role, crew }) => ({ uid, name, role: role as 'owner' | 'member' | 'joined', crew }));
	const known = new Set(made.map((p) => p.uid));
	const joined = (await db.collection('users').get()).docs
		.map((d) => d.data() as User)
		.filter((u) => !known.has(u.id))
		.map((u) => ({ uid: u.id, name: u.name, role: 'joined' as const, crew: undefined }));
	return [...made, ...joined];
}

export const load: LayoutServerLoad = async ({ locals }) => ({
	locale: locals.locale,
	stage: locals.stage,
	me: locals.actor
		? { uid: locals.actor.uid, owner: locals.actor.owner, name: locals.user?.name ?? '', voice: locals.user?.voiceMayBeRecorded === true }
		: null,
	demo: locals.stage === 'laptop' ? await demoPeople() : null
});
