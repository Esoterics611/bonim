// The voices left at a stop, for someone who has said their own sentence there. Whether one is
// heard is decided in one place, mayHear in src/lib/domain/voice.ts; its file is served by
// /api/voice, which asks the same question again.
import type { Firestore } from 'firebase-admin/firestore';
import { mayHear } from '#lib/domain/voice.ts';
import type { Cohort, Member, Reading, Voice } from '#lib/domain/types.ts';

export interface HeardVoice {
	id: string;
	cohortId: string;
	/** First name. */
	name: string;
	question: string;
	src: string;
	thanked: boolean;
}

export async function voicesAt(db: Firestore, stop: string, from: Cohort, me: Member, reading: Pick<Reading, 'tries'> | undefined): Promise<HeardVoice[]> {
	if (!reading?.tries?.[stop]?.said) return [];
	// The try stands without them: a missing index or a slow answer never takes the page down.
	const read = await db.collectionGroup('voices').where('stop', '==', stop).get().catch((e) => (console.error('[voices]', (e as { code?: number }).code), null));
	const found = (read?.docs ?? []).map((d) => ({ v: d.data() as Voice, c: d.ref.parent.parent!.id }));
	const mine = found.filter(({ v, c }) => v.userId !== me.userId && mayHear(v, c, from, me, reading)).sort((a, b) => b.v.at.localeCompare(a.v.at)).slice(0, 12);
	if (!mine.length) return [];
	// Someone removed from their cohort is not heard any more.
	const speakers = await db.getAll(...mine.map(({ v, c }) => db.doc(`cohorts/${c}/members/${v.userId}`)));
	return mine.flatMap(({ v, c }, i) => {
		const who = speakers[i].data() as Member | undefined;
		return who?.active ? [{ id: v.id, cohortId: c, name: who.name.split(/\s+/)[0], question: v.question, src: `/api/voice?cohort=${c}&id=${v.id}&from=${from.id}`, thanked: v.thanks.includes(me.userId) }] : [];
	});
}
