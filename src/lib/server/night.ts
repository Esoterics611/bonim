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
			// No link to GitHub: it would show more than the work and a first name.
			html: card.piece?.md ? renderMarkdown(card.piece.md) : '',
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
export const nowOf = (night: OpenNight, now = new Date().toISOString()): NightNow['state'] => (night.state === 'open' && !nightOn(night, now) ? 'done' : night.state);

/** `active`: members of the cohort now. `guests`: how many have the page open. */
export function nightNow(night: OpenNight, lines: NightLine[], beats: { uid: string; at?: Timestamp }[], guests: number, active: Set<string>): NightNow {
	const here = new Set(beats.filter((b) => !!b.at && Date.now() - b.at.toMillis() < 60_000).map((b) => b.uid));
	const standing = night.works.filter((w) => w.state === 'yes' && active.has(w.uid));
	const keys = standing.map((w) => w.key);
	return {
		state: nowOf(night), count: here.size + guests, keys,
		here: standing.filter((w) => here.has(w.uid)).map((w) => w.key),
		lines: lines.filter((l) => !l.hidden && keys.includes(l.key)).sort((a, b) => a.at.localeCompare(b.at)).map((l) => ({ id: l.id, key: l.key, name: l.name, text: l.text, ask: l.ask, answer: l.answer?.text ?? '' }))
	};
}

// ── One night, followed once for everyone who has it open ───────────

/** Pages open at once: from one address (a room of people may share it), and in one night. */
const STREAMS = { address: 40, night: 400 };
interface Hub {
	listeners: Map<object, { guest: boolean; address: string; tell: (now: NightNow) => void; end: () => void }>;
	stop: () => void;
	now: () => NightNow | null;
}
const hubs = new Map<string, Hub>();

/** Follow a night. Null: too many pages are open already. Guests are counted here, in memory, and nowhere else. */
export function followNight(c: string, nightId: string, who: { guest: boolean; address: string }, tell: (now: NightNow) => void, end: () => void): (() => void) | null {
	const at = `cohorts/${c}/nights/${nightId}`;
	const old = hubs.get(at);
	if (old && who.guest && (old.listeners.size >= STREAMS.night || [...old.listeners.values()].filter((l) => l.guest && l.address === who.address).length >= STREAMS.address)) return null;
	const hub = old ?? open(at, c);
	const me = {};
	hub.listeners.set(me, { ...who, tell, end });
	const now = hub.now();
	if (now) tell(now);
	return () => {
		hub.listeners.delete(me);
		if (!hub.listeners.size && hubs.get(at) === hub) {
			hubs.delete(at);
			hub.stop();
		}
	};
}

function open(at: string, c: string): Hub {
	let night: OpenNight | null = null;
	let active: Set<string> | null = null;
	let lines: NightLine[] = [];
	let beats: { uid: string; at?: Timestamp }[] = [];
	const stops: (() => void)[] = [];
	const listeners: Hub['listeners'] = new Map();
	const now = () => (night && active ? nightNow(night, lines, beats, [...listeners.values()].filter((l) => l.guest).length, active) : null);
	// Many changes at once are told once.
	let soon: ReturnType<typeof setTimeout> | null = null;
	const changed = () => {
		soon ??= setTimeout(() => {
			soon = null;
			const n = now();
			if (n) for (const l of listeners.values()) l.tell(n);
		}, 250);
	};
	const lost = () => {
		hubs.delete(at);
		hub.stop();
		for (const l of [...listeners.values()]) l.end();
	};
	const hub: Hub = { listeners, now, stop: () => stops.splice(0).forEach((s) => s()) };
	hubs.set(at, hub);
	const tick = setInterval(changed, 25_000);
	stops.push(
		() => clearInterval(tick),
		() => soon && clearTimeout(soon),
		db.doc(at).onSnapshot((d) => (d.exists ? ((night = d.data() as OpenNight), changed()) : lost()), lost),
		db.collection(`${at}/lines`).onSnapshot((s) => ((lines = s.docs.map((d) => d.data() as NightLine)), changed()), lost),
		db.collection(`cohorts/${c}/members`).where('active', '==', true).onSnapshot((s) => ((active = new Set(s.docs.map((d) => d.id))), changed()), lost),
		db.collection(`cohorts/${c}/presence`).where('where', '>=', '/night/').where('where', '<', '/night0').onSnapshot((s) => ((beats = s.docs.filter((d) => d.get('where') === `/night/${night?.link}`).map((d) => ({ uid: d.id, at: d.get('at') as Timestamp | undefined }))), changed()), lost)
	);
	return hub;
}
