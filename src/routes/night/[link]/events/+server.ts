// The night as it changes: lines, answers, who is here, and its end. An open stream is also a
// guest's presence: a count, kept for a minute, never a name.
import { error } from '@sveltejs/kit';
import { FieldValue, type Timestamp } from 'firebase-admin/firestore';
import type { RequestHandler } from './$types';
import type { NightLine, OpenNight } from '#lib/domain/types.ts';
import { db } from '#lib/server/firebase.ts';
import { findNight, nightNow } from '#lib/server/night.ts';

export const GET: RequestHandler = async ({ params, locals, cookies, request }) => {
	const f = await findNight(params.link, locals.actor);
	const guest = cookies.get('night_guest');
	const inside = !!f && (f.guide || f.maker);
	if (!f || (!inside && !/^[a-f0-9]{24}$/.test(guest ?? ''))) error(404, { message: 'Not found.' });
	const at = `cohorts/${f.c}/nights/${f.night.id}`;
	const me = inside ? null : db.doc(`${at}/guests/${guest}`);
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
			let night: OpenNight = f.night;
			let lines: NightLine[] = [];
			let beats: { uid: string; at?: Timestamp }[] = [];
			let guests: { at?: Timestamp }[] = [];
			let last = '';
			const send = () => {
				const now = nightNow(night, lines, beats, guests);
				if (!inside && now.state !== 'open') Object.assign(now, { lines: [], keys: [], here: [] });
				const said = JSON.stringify(now);
				if (said !== last) push(`event: night\ndata: ${(last = said)}\n\n`);
			};
			const beat = () => me && void me.set({ at: FieldValue.serverTimestamp() }).catch(() => {});
			const lost = () => {
				stop();
				try {
					controller.close();
				} catch {
					/* already closed */
				}
			};
			beat();
			stops.push(
				db.doc(at).onSnapshot((d) => (d.exists ? ((night = d.data() as OpenNight), send()) : lost()), lost),
				db.collection(`${at}/lines`).onSnapshot((s) => ((lines = s.docs.map((d) => d.data() as NightLine)), send()), lost),
				db.collection(`${at}/guests`).onSnapshot((s) => ((guests = s.docs.map((d) => ({ at: d.get('at') as Timestamp | undefined }))), send()), lost),
				db.collection(`cohorts/${f.c}/presence`).where('where', '==', `/night/${night.link}`).onSnapshot((s) => ((beats = s.docs.map((d) => ({ uid: d.id, at: d.get('at') as Timestamp | undefined }))), send()), lost)
			);
			const tick = setInterval(() => (beat(), send(), push(': here\n\n')), 25_000);
			stops.push(() => clearInterval(tick), () => me && void me.delete().catch(() => {}));
			request.signal.addEventListener('abort', stop);
		},
		cancel: stop
	});
	return new Response(stream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
};
