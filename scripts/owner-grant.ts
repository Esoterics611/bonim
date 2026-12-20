// Make someone the owner, once. Never done by a form.
//
//   FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json \
//     npm run owner:grant -- you@example.com
//
// The person signs in on the site once first, so their account exists.
import { initializeApp } from 'firebase-admin/app';
import { getAuth, type UserRecord } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { newId, runCommand } from '#lib/server/commands.ts';

const email = process.argv[2]?.trim().toLowerCase();
const projectId = process.env.FIREBASE_PROJECT_ID;
if (!email || !projectId) {
	console.error('Usage: FIREBASE_PROJECT_ID=<project> npm run owner:grant -- <email>');
	process.exit(2);
}
const app = initializeApp({ projectId });
const auth = getAuth(app);

const owners: UserRecord[] = [];
let pageToken: string | undefined;
do {
	const page = await auth.listUsers(1000, pageToken);
	owners.push(...page.users.filter((u) => u.customClaims?.owner === true));
	pageToken = page.pageToken;
} while (pageToken);
const other = owners.find((u) => u.email?.toLowerCase() !== email);
if (other) {
	console.error(`${other.email ?? other.uid} is already the owner of ${projectId}. Nothing was changed.`);
	process.exit(1);
}

const user = await auth.getUserByEmail(email).catch(() => null);
if (!user) {
	console.error(`No account for ${email} in ${projectId} yet. Sign in on the site once, then run this again.`);
	process.exit(1);
}
// Someone could make an account with the owner's address first. Only a proved address counts.
if (!user.emailVerified) {
	console.error(`${email} has not been proved: sign in with an email link once, then run this again.`);
	process.exit(1);
}
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, owner: true });
await runCommand(getFirestore(app), { uid: user.uid, owner: true }, newId(), {
	type: 'setUpOwner',
	name: user.displayName ?? email.split('@')[0],
	email,
	locale: 'he'
});
console.log(`${email} is now the owner of ${projectId}.`);
