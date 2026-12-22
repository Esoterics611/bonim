// The night as it changes: lines, answers, who is here, and its end. Followed once on the server
// for everyone (followNight), so a full room costs the database no more than one person.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findNight, followNight, nowOf } from '#lib/server/night.ts';
import { visitorKey } from '#lib/server/visitor.ts';

export const GET: RequestHandler = async ({ params, locals, request, getClientAddress }) => {
	const f = await findNight(params.link, locals.actor);
	const inside = !!f && (f.guide || f.maker);
	if (!f || (!inside && nowOf(f.night) === 'done')) error(404, { message: 'Not found.' });
	let stop: (() => void) | null = null;
	let beat: ReturnType<typeof setInterval> | undefined;
	const leave = () => {
		clearInterval(beat);
		stop?.();
		stop = null;
	};
	let last = '';
	let push = (_: string) => {};
	let close = () => {};
	stop = followNight(f.c, f.night.id, { guest: !inside, address: visitorKey(request, getClientAddress()) }, (now) => {
		// Before it opens and after it ends, a guest is told that and nothing else.
		const said = JSON.stringify(inside || now.state === 'open' ? now : { ...now, lines: [], keys: [], here: [] });
		if (said !== last) push(`event: night\ndata: ${(last = said)}\n\n`);
	}, () => close());
	if (!stop) error(429, { message: 'Busy.' });
	const stream = new ReadableStream<string>({
		start(controller) {
			push = (chunk) => {
				try {
					controller.enqueue(chunk);
				} catch {
					leave();
				}
			};
			close = () => {
				leave();
				try {
					controller.close();
				} catch {
					/* already closed */
				}
			};
			if (last) push(`event: night\ndata: ${last}\n\n`);
			beat = setInterval(() => push(': here\n\n'), 25_000);
			if (request.signal.aborted) leave();
			request.signal.addEventListener('abort', leave);
		},
		cancel: leave
	});
	return new Response(stream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
};
