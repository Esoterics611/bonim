// What goes in the log when something breaks (phase 11): the release, the screen (the route's
// pattern, never its address), the kind of error and where in the code. Never a name, a message
// or lesson text: an error's message can carry any of them, so it is left out.
import { version } from '$app/env';

const release = (process.env.RENDER_GIT_COMMIT ?? '').slice(0, 7) || version;

/** Lines of a stack that name our own files, without the message line on top. */
export const frames = (stack: unknown) =>
	typeof stack === 'string'
		? stack
				.split('\n')
				.slice(1)
				.map((l) => l.trim().replace(/^at\s+/, '').replace(/\?[^):]*/g, '').slice(0, 160))
				.filter((l) => /\.(ts|js|svelte)/.test(l))
				.slice(0, 4)
		: [];

export function logError(side: 'server' | 'browser', screen: string | null, name: string, where: string[], status?: number) {
	console.error(JSON.stringify({ error: true, side, release, screen: screen ?? 'unknown', status, name: name.slice(0, 60), where }));
}
