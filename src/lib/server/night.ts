// An open night, as a guest may see it: the works whose makers said yes, first names, what guests
// wrote, and who is here now. Nothing else of the cohort is read out of here.
import type { Timestamp } from 'firebase-admin/firestore';
import { nightOn } from '#lib/domain/night.ts';
import { isGuide } from '#lib/domain/page.ts';
import { fieldOf } from '#lib/domain/path.ts';
import type { Actor } from '#lib/domain/commands.ts';
import type { Card, Cohort, Course, Field, Member, NightLine, OpenNight } from '#lib/domain/types.ts';
import { db } from './firebase.ts';
import { thumbOf, type Thumb } from './made.ts';
import { renderMarkdown } from './render.ts';

export interface FoundNight {
	c: string;
	cohort: Cohort;
	night: OpenNight;
	/** Set for whoever belongs here: a guide, or a maker whose work was asked for. */
	guide: boolean;
	maker: boolean;
}

export async function findNight(link: string, actor: Actor | null): Promise<FoundNight | null> {
	if (!/^[A-Za-z0-9]{12,64}$/.test(link)) return null;
	const doc = (await db.collectionGroup('nights').where('link', '==', link).limit(1).get()).docs[0];
	if (!doc) return null;
	const c = doc.ref.parent.parent!.id;
	const night = doc.data() as OpenNight;
	const [cohort, me] = await db.getAll(db.doc(`cohorts/${c}`), db.doc(`cohorts/${c}/members/${actor?.uid ?? 'nobody'}`));
	if (!cohort.exists) return null;
	const member = (me.data() as Member | undefined) ?? null;
	return { c, cohort: cohort.data() as Cohort, night, guide: !!actor && isGuide(member, actor), maker: !!actor && !!member?.active && night.works.some((w) => w.uid === actor.uid) };
}

export interface NightWork {
	key: string;
	/** The maker's first name. */
	maker: string;
	title: string;
	why: string;
	field: Field;
	thumb: Thumb;
	html: string;
	url: string;
	voice: string | null;
	question: string;
	/** Mine: I made it, and I answer. */
	mine: boolean;
}

/** The works that stand in the night: a yes, still finished, and their maker still a member. */
export async function worksOf(f: FoundNight, uid: string | null): Promise<NightWork[]> {
	const yes = f.night.works.filter((w) => w.state === 'yes');
	if (!yes.length) return [];
	const [cards, people] = await Promise.all([db.getAll(...yes.map((w) => db.doc(`cohorts/${f.c}/cards/${w.key}`))), db.getAll(...yes.map((w) => db.doc(`cohorts/${f.c}/members/${w.uid}`)))]);
	const ids = [...new Set(cards.map((d) => (d.data() as Card | undefined)?.lessonId?.split('/')[0]).filter((x): x is string => !!x))];
	const fields = new Map(ids.length ? (await db.getAll(...ids.map((id) => db.doc(`courses/${id}`)))).filter((d) => d.exists).map((d) => [d.id, fieldOf(d.data() as Course)]) : []);
	return yes.flatMap((w, i) => {
		const card = cards[i].data() as Card | undefined;
		const who = people[i].data() as Member | undefined;
		if (!card || card.stage !== 'shipped' || card.ownerId !== w.uid || !who?.active) return [];
		const heard = w.q !== null && !!card.explanation?.answers?.[w.q];
		return [{
			key: w.key, maker: who.name.split(/\s+/)[0], title: card.title, why: card.why, field: fields.get(card.lessonId?.split('/')[0] ?? '') ?? 'stat', thumb: thumbOf(card),
			html: card.piece?.md ? renderMarkdown(card.piece.md) : '', url: card.pr?.url ?? '',
			voice: heard ? `/night/${f.night.link}/voice?key=${w.key}` : null, question: heard ? (card.explanation!.questions[w.q!]?.text ?? '') : '',
			mine: w.uid === uid
		}];
	});
}

export interface NightNow {
	state: 'planned' | 'open' | 'done';
	/** Everyone here: guests, makers and guides. */
	count: number;
	/** The works standing in it now: one taken off leaves the page at once. */
	keys: string[];
	/** The works whose makers are here. */
	here: string[];
	lines: { id: string; key: string; name: string; text: string; ask: boolean; answer: string }[];
}
export const GUEST_GONE = 60_000;
export const nowOf = (night: OpenNight, now = new Date().toISOString()): NightNow['state'] => (night.state === 'open' && !nightOn(night, now) ? 'done' : night.state);

export function nightNow(night: OpenNight, lines: NightLine[], beats: { uid: string; at?: Timestamp }[], guests: { at?: Timestamp }[]): NightNow {
	const fresh = (at?: Timestamp) => !!at && Date.now() - at.toMillis() < GUEST_GONE;
	const here = new Set(beats.filter((b) => fresh(b.at)).map((b) => b.uid));
	return {
		state: nowOf(night),
		count: here.size + guests.filter((g) => fresh(g.at)).length,
		keys: night.works.filter((w) => w.state === 'yes').map((w) => w.key),
		here: night.works.filter((w) => w.state === 'yes' && here.has(w.uid)).map((w) => w.key),
		lines: lines.filter((l) => !l.hidden && night.works.some((w) => w.key === l.key && w.state === 'yes')).sort((a, b) => a.at.localeCompare(b.at)).map((l) => ({ id: l.id, key: l.key, name: l.name, text: l.text, ask: l.ask, answer: l.answer?.text ?? '' }))
	};
}
