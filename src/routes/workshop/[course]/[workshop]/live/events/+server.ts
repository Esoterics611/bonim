// The evening, as it changes: the session, its order, the draft on the table, the notes, which
// pieces were told, and who is here. For the workshop's team and guides; it ends when someone
// leaves their seat. A piece's words are never in it.
import { error } from '@sveltejs/kit';
import type { Timestamp } from 'firebase-admin/firestore';
import type { RequestHandler } from './$types';
import { voiceRecordable } from '#lib/domain/recording.ts';
import type { Card, LiveSession, Member, Message, User, Workshop } from '#lib/domain/types.ts';
import { partsOf } from '#lib/domain/workshop.ts';
import type { Evening } from '#lib/app/workshop/evening.ts';
import { db } from '#lib/server/firebase.ts';
import { renderMarkdown } from '#lib/server/render.ts';
import { findWorkshop, openNow, pickable, seen, wordsShown } from '#lib/server/workshop.ts';

/** What a listener's page draws of the session, and nothing about who did or did not speak. */
const forListener = (x: LiveSession | null) =>
	x && { id: x.id, courseId: x.courseId, lessonId: x.lessonId, guideId: x.guideId, startsAt: x.startsAt, minutes: x.minutes, state: x.state, workshopId: x.workshopId, open: x.open, plan: x.plan, planAt: x.planAt, page: x.page, onTable: x.onTable, tables: x.tables, tablesUntil: x.tablesUntil, floor: x.floor, hands: [], marks: [], sharers: [] };

export const GET: RequestHandler = async ({ params, url, locals, request }) => {
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	const seated = !!f?.w && (f.guide || f.w.memberIds.includes(f.uid));
	if (!f?.w || (!seated && !(await openNow(f)))) error(404, { message: 'Not found.' });
	const c = `cohorts/${f.cohort.id}`;
	const id = f.w.id;
	const titles = partsOf(f.lessons).map(({ id, title }) => ({ id, title }));
	const place = `/workshop/${f.key}/live`;
	const stops: (() => void)[] = [];
	const stop = () => stops.splice(0).forEach((s) => s());

	const stream = new ReadableStream<string>({
		start(controller) {
			const push = (chunk: string) => {
				try {
					controller.enqueue(chunk);
				} catch {
					stop();
				}
			};
			const end = () => {
				stop();
				try {
					controller.close();
				} catch {
					/* already closed */
				}
			};
			let w: Workshop = f.w!;
			let names = f.names;
			let evenings: LiveSession[] = [];
			let cards: Card[] = [];
			let beats: { uid: string; at: number }[] = [];
			let chat: Message[] = [];
			let voices: Record<string, boolean> = {};
			let live: LiveSession | null = null;
			let stopChat = () => {};
			let last = '';
			const face = (uid: string) => ({ uid, name: names[uid] ?? '', i: w.memberIds.indexOf(uid) });
			const send = () => {
				// Hidden again by its writer: off the table at once.
				const card = live?.onTable ? cards.find((x) => x.key === live!.onTable!.cardKey && seen(x)) : undefined;
				const evening: Evening = {
					n: live ? evenings.findIndex((e) => e.id === live!.id) + 1 : evenings.length,
					of: evenings.length,
					people: w.memberIds.map(face),
					guide: face(live?.guideId ?? w.guideId),
					parts: titles.map((p) => ({ ...p, holder: w.parts?.[p.id] ? face(w.parts[p.id]) : null, told: !!w.told?.[p.id] })),
					here: [...new Set(beats.filter((b) => Date.now() - b.at < 60_000).map((b) => b.uid))],
					table: card ? { key: card.key, title: card.title, owner: face(card.ownerId ?? ''), until: live!.onTable!.until, pick: live!.onTable!.pick ?? null, html: card.piece?.md && wordsShown(card) ? pickable(renderMarkdown(card.piece.md), live!.onTable!.pick) : '', pr: card.pr?.url ?? '', notes: (card.notes ?? []).map((n) => ({ id: n.id, kind: n.kind, text: n.text, name: names[n.by] ?? '', i: w.memberIds.indexOf(n.by) })) } : null,
					works: f.guide ? cards.filter((x) => x.ownerId && seen(x)).map((x) => ({ key: x.key, title: x.title, name: names[x.ownerId!] ?? '' })) : []
				};
				const said = JSON.stringify({ live: seated ? live : forListener(live), chat: seated ? chat : [], names, voices, evening });
				if (said !== last) push(`event: evening\ndata: ${(last = said)}\n\n`);
			};
			const follow = () => {
				// The one on now, or the next; when all are over, none.
				// A listener is here while the evening is on and open, and no longer.
				if (!seated && !evenings.some((e) => e.state === 'live' && e.open)) return end();
				const next = evenings.find((e) => e.state === 'live' && (seated || e.open)) ?? evenings.find((e) => e.state === 'planned') ?? null;
				if (next?.id !== live?.id) {
					stopChat();
					chat = [];
					stopChat = next ? db.collection(`${c}/channels/live_${next.id}/messages`).orderBy('at').limitToLast(200).onSnapshot((m) => ((chat = m.docs.map((d) => d.data() as Message)), send()), end) : () => {};
				}
				live = next;
				send();
			};
			stops.push(
				() => stopChat(),
				db.doc(`${c}/workshops/${id}`).onSnapshot((d) => {
					const now = d.data() as Workshop | undefined;
					if (!now || (seated && !f.guide && !now.memberIds.includes(f.uid))) return end();
					w = now;
					send();
				}, end),
				db.collection(`${c}/live`).where('workshopId', '==', id).onSnapshot((s) => {
					evenings = s.docs.map((d) => d.data() as LiveSession).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
					follow();
				}, end),
				db.collection(`${c}/cards`).where('crewId', '==', w.crewId).onSnapshot((s) => ((cards = s.docs.map((d) => d.data() as Card)), send()), end),
				db.collection(`${c}/members`).onSnapshot((s) => {
					const all = s.docs.map((d) => d.data() as Member);
					const me = all.find((m) => m.userId === f.uid);
					if (f.me && (!me?.active || (f.me.role !== 'member' && me.role !== f.me.role))) return end();
					names = Object.fromEntries(all.map((m) => [m.userId, m.name]));
					send();
				}, end),
				db.collection(`${c}/presence`).where('where', '==', place).onSnapshot((s) => ((beats = s.docs.map((d) => ({ uid: d.id, at: (d.get('at') as Timestamp | undefined)?.toMillis?.() ?? 0 }))), send()), end),
				f.guide ? db.collection('users').where('cohortIds', 'array-contains', f.cohort.id).onSnapshot((s) => ((voices = Object.fromEntries(s.docs.map((d) => [d.id, voiceRecordable(d.data() as User)]))), send()), end) : () => {}
			);
			// Who left without saying so, and a sign of life for the connection.
			const tick = setInterval(() => (send(), push(': here\n\n')), 20_000);
			stops.push(() => clearInterval(tick));
			request.signal.addEventListener('abort', stop);
		},
		cancel: stop
	});
	return new Response(stream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
};
