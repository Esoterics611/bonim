// Notices on the phone's screen (web push). Commands write notices in their transaction; this
// sends them after, to each device that agreed, unless the person is away, turned that kind off,
// or it is their quiet time (src/lib/domain/today.ts, pushAllowed). Best effort: a failure here
// never undoes the command. Without VAPID keys (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY) the laptop
// makes its own for as long as it runs; elsewhere nothing is sent.

import webpush from 'web-push';
import type { Firestore } from 'firebase-admin/firestore';
import { pushAllowed } from '#lib/domain/today.ts';
import type { Cohort, Member, Notice, PushDevice, User } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';

const g = globalThis as { __bonimVapid?: { publicKey: string; privateKey: string } };

function keys(): { publicKey: string; privateKey: string } | null {
	if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
	if (process.env.STAGE !== 'laptop') return null;
	return (g.__bonimVapid ??= webpush.generateVAPIDKeys());
}

/** The key a browser subscribes with, or null when this server sends no push. */
export const pushKey = () => keys()?.publicKey ?? null;

/** Send what a command just wrote. Notices for a whole cohort go to everyone in it but who caused them. */
export async function deliver(db: Firestore, written: [string, Notice][]): Promise<void> {
	const k = keys();
	if (!k || !written.length) return;
	webpush.setVapidDetails(process.env.ORIGIN || 'mailto:owner@bonim.invalid', k.publicKey, k.privateKey);
	for (const [path, notice] of written) {
		if (!notice.cohortId) continue;
		try {
			const cohort = (await db.doc(`cohorts/${notice.cohortId}`).get()).data() as Cohort | undefined;
			if (!cohort) continue;
			const to = path.startsWith('users/')
				? [path.split('/')[1]]
				: (await db.collection(`cohorts/${notice.cohortId}/members`).where('active', '==', true).get()).docs.map((d) => d.id).filter((u) => u !== notice.by);
			for (const uid of to) {
				const [user, member] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`cohorts/${notice.cohortId}/members/${uid}`).get()]);
				const u = user.data() as User | undefined;
				const m = member.data() as Member | undefined;
				if (!u || !pushAllowed(u.notices, notice.kind, notice.at, cohort.timeZone, !!m?.away)) continue;
				const devices = await db.collection(`users/${uid}/push`).get();
				const body = JSON.stringify({ title: cohort.name, body: translate(u.locale, notice.text, notice.vars), href: notice.href });
				for (const d of devices.docs) {
					const device = d.data() as PushDevice;
					await webpush.sendNotification({ endpoint: device.endpoint, keys: device.keys }, body, { TTL: 3600 }).catch(async (e: { statusCode?: number }) => {
						// The browser dropped it: forget the device.
						if (e.statusCode === 404 || e.statusCode === 410) await d.ref.delete();
					});
				}
			}
		} catch (e) {
			console.error('[push]', e);
		}
	}
}
