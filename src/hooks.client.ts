import type { HandleClientError } from '@sveltejs/kit/hooks';

// Tell the server which screen broke and where in the code, never what the error said.
export const handleError: HandleClientError = (caught) => {
	try {
		const err = (caught as { error?: unknown }).error as Error | undefined;
		const stack = err?.stack ?? '';
		const where = stack
			.split('\n')
			.slice(1)
			.map((l) => l.trim().replace(/^at\s+/, '').replace(/\?[^):]*/g, ''))
			.filter((l) => /\.(ts|js|svelte)/.test(l))
			.slice(0, 4);
		navigator.sendBeacon('/api/errors', JSON.stringify({ screen: caught.event.route.id, name: err?.name ?? 'Error', where }));
	} catch {
		// Reporting must never break the page.
	}
};
