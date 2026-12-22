// New questions and notes for one lesson page, as they happen, without reloading.
// Server-sent events from the server's own Firestore listeners: the browser never reads
// Firestore here, so the rules stay closed and the reader is checked like the page.
//
//   event: page   data: { questions, notes, lines }   the whole set each time; it is small (lines: the pairs')
//   event: live   data: { live, chat, names, replay, voices }   the lesson's live session that is not over,
//                 its chat, the replay of the last one, and (guides only) whose voice may be recorded

import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isLessonOpen } from '#lib/domain/page.ts';
import type { Attendance, Course, LiveSession, Member, Message, PageNote, PairLine, Question, User } from '#lib/domain/types.ts';
import type { ReplayView } from '#lib/app/lesson/types.ts';
import { db } from '#lib/server/firebase.ts';
import { lineView, pageNoteView, readLesson, seatFor, seatsOf } from '#lib/server/lessons.ts';
import { pickReplay } from '#lib/server/recordings.ts';
import { voiceRecordable } from '#lib/domain/recording.ts';

export const GET: RequestHandler = async ({ params, url, locals, request }) => {
	if (!locals.actor) error(401, { message: 'Sign in first.' });
	const seat = seatFor(await seatsOf(db, locals.actor, locals.user), params.course, url.searchParams.get('cohort'));
	const course = seat && ((await db.doc(`courses/${params.course}`).get()).data() as Course | undefined);
	const found = course && (await readLesson(db, course.id, params.lesson, 'he'));
	if (!seat || !course || !found) error(404, { message: 'Not found.' });
	if (!seat.guide && !isLessonOpen(seat.cohort, course.id, found.lesson, new Date().toISOString())) error(404, { message: 'Not found.' });

	const cohortId = seat.cohort.id;
	const lessonId = found.lesson.id;
	let questions: Question[] | null = null;
	let notes: PageNote[] | null = null;
	let lines: PairLine[] = [];
	const stops: (() => void)[] = [];

	const stream = new ReadableStream<string>({
		start(controller) {
			const push = (chunk: string) => {
				try {
					controller.enqueue(chunk);
				} catch {
					stops.forEach((s) => s());
				}
			};
			const send = () => {
				if (!questions || !notes) return;
				const data = {
					questions: questions.filter((q) => q.courseId === course.id).sort((a, b) => a.at.localeCompare(b.at)),
					notes: notes.filter((n) => n.courseId === course.id).map((n) => pageNoteView(n, seat.guide)),
					lines: lines.filter((l) => l.courseId === course.id && (seat.guide || (!!seat.me && l.memberIds.includes(seat.me.userId)))).sort((a, b) => a.at.localeCompare(b.at)).map(lineView)
				};
				push(`event: page\ndata: ${JSON.stringify(data)}\n\n`);
			};
			const fail = () => controller.close();
			// The live session: the one on now, or the next one planned for this lesson.
			let live: LiveSession | null = null;
			let chat: Message[] = [];
			let names: Record<string, string> = {};
			let replay: ReplayView | null = null;
			let voices: Record<string, boolean> = {};
			let stopChat = () => {};
			const sendLive = () => push(`event: live\ndata: ${JSON.stringify({ live, chat, names, replay, voices })}\n\n`);
			const me = seat.me?.userId ?? null;
			stops.push(
				db.collection(`cohorts/${cohortId}/members`).onSnapshot((s) => {
					names = Object.fromEntries(s.docs.map((d) => [d.id, (d.data() as Member).name]));
					sendLive();
				}, fail),
				db
					.collection(`cohorts/${cohortId}/live`)
					.where('lessonId', '==', lessonId)
					.onSnapshot(async (s) => {
						const all = s.docs.map((d) => d.data() as LiveSession).filter((l) => l.courseId === course.id && !l.workshopId); // a workshop's evening has a room of its own
						const open = all.filter((l) => l.state !== 'ended');
						replay = await pickReplay(
							all.filter((l) => l.state === 'ended' && l.recording),
							me ? async (id) => ((await db.doc(`cohorts/${cohortId}/live/${id}/attendance/${me}`).get()).data() as Attendance | undefined) ?? null : null
						).catch(() => replay);
						const next = open.find((l) => l.state === 'live') ?? open.sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] ?? null;
						if (next?.id !== live?.id) {
							stopChat();
							chat = [];
							stopChat = next
								? db
										.collection(`cohorts/${cohortId}/channels/live_${next.id}/messages`)
										.orderBy('at')
										.limitToLast(200)
										.onSnapshot((m) => ((chat = m.docs.map((d) => d.data() as Message)), sendLive()), fail)
								: () => {};
						}
						live = next;
						sendLive();
					}, fail),
				() => stopChat(),
				// Whose voice may go into the recording: the guide's browser leaves the others out of the mix.
				seat.guide
					? db
							.collection('users')
							.where('cohortIds', 'array-contains', cohortId)
							.onSnapshot((s) => {
								voices = Object.fromEntries(s.docs.map((d) => [d.id, voiceRecordable(d.data() as User)]));
								sendLive();
							}, fail)
					: () => {}
			);
			stops.push(
				db
					.collection(`cohorts/${cohortId}/questions`)
					.where('lessonId', '==', lessonId)
					.onSnapshot((s) => ((questions = s.docs.map((d) => d.data() as Question)), send()), fail),
				db
					.collection(`cohorts/${cohortId}/pageNotes`)
					.where('lessonId', '==', lessonId)
					.onSnapshot((s) => ((notes = s.docs.map((d) => d.data() as PageNote)), send()), fail),
				// What pairs said: filtered above, so a member only ever gets their own pairs' lines.
				db
					.collection(`cohorts/${cohortId}/pairLines`)
					.where('lessonId', '==', lessonId)
					.onSnapshot((s) => ((lines = s.docs.map((d) => d.data() as PairLine)), send()), fail)
			);
			// Removed from the cohort, or no longer a guide: the stream ends at once.
			if (seat.me) {
				const was = seat.me.role;
				stops.push(
					db.doc(`cohorts/${cohortId}/members/${seat.me.userId}`).onSnapshot((d) => {
						const m = d.data() as Member | undefined;
						if (!m?.active || (was !== 'member' && m.role !== was)) {
							stops.forEach((s) => s());
							try {
								controller.close();
							} catch {
								/* already closed */
							}
						}
					}, fail)
				);
			}
			// A comment every 25 seconds keeps proxies from closing a quiet connection.
			const beat = setInterval(() => push(': beat\n\n'), 25_000);
			stops.push(() => clearInterval(beat));
			request.signal.addEventListener('abort', () => {
				stops.forEach((s) => s());
				try {
					controller.close();
				} catch {
					/* already closed */
				}
			});
		},
		cancel() {
			stops.forEach((s) => s());
		}
	});

	return new Response(stream.pipeThrough(new TextEncoderStream()), {
		headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' }
	});
};
