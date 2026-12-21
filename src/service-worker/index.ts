// Keeps the app's own files, and every page a person has opened, so they can be
// read with no connection. Lessons are pages, so a lesson opened once stays readable.
//
// Pages are kept for the person signed in. Signing in or out answers with
// Clear-Site-Data, which removes them (src/routes/dev/sign-in/+server.ts).

import { self } from '$app/service-worker';
import { assets, immutable } from '$app/manifest';
import { version } from '$app/env';

const SHELL = `shell-${version}`;
const PAGES = 'pages';
/** Sounds of replays a member chose to keep on this device (src/lib/app/lesson/replay.svelte.ts). */
const SOUNDS = 'sounds';
const shellFiles = new Set([...immutable, ...assets].map((f) => f.path));

/** Never kept: commands, sign-in and the laptop pages change things or depend on the moment. */
const NEVER = [/^\/api\//, /^\/dev\//, /^\/recordings\//];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(SHELL)
			.then((cache) => cache.addAll([...shellFiles]))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== PAGES && k !== SOUNDS).map((k) => caches.delete(k))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const request = event.request;
	const url = new URL(request.url);
	if (request.method !== 'GET' || url.origin !== self.location.origin) return;
	if (NEVER.some((re) => re.test(url.pathname))) return;

	if (shellFiles.has(url.pathname)) {
		event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
		return;
	}

	const isPage = request.mode === 'navigate' || url.pathname.endsWith('/__data.json');
	if (isPage) event.respondWith(networkThenKept(request));
});

/** Ask the network; keep a good answer; with no network, give the kept one. */
async function networkThenKept(request: Request): Promise<Response> {
	const cache = await caches.open(PAGES);
	let response: Response;
	try {
		response = await fetch(request);
	} catch {
		// A page kept by "keep for offline" was fetched by script, without the browser's language
		// header: past the exact match, any kept copy is better than none.
		const kept = (await cache.match(request)) ?? (await cache.match(request, { ignoreSearch: true, ignoreVary: true }));
		return kept ?? offline();
	}
	// An answer that clears what was kept is never kept itself. Keeping can fail while the
	// browser clears, and that must not turn an answer that arrived into "offline".
	if (response.ok && response.type === 'basic' && !response.redirected && !response.headers.has('clear-site-data')) {
		await cache.put(request, response.clone()).catch(() => {});
	}
	return response;
}

function offline(): Response {
	const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline</title><body style="font:17px/1.5 system-ui,sans-serif;padding:24px;max-width:36rem">
<p>You are offline. Pages you opened before still work.</p>
<p lang="he" dir="rtl">אין חיבור. דפים שכבר נפתחו עדיין עובדים.</p></body></html>`;
	return new Response(html, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

// Notices on the phone's screen (src/lib/server/push.ts). A tap opens where it points.
self.addEventListener('push', (event) => {
	type Said = { title?: string; body?: string; href?: string };
	const data: Said = (() => {
		try {
			return (event.data?.json() ?? {}) as Said;
		} catch {
			return { body: event.data?.text() };
		}
	})();
	event.waitUntil(self.registration.showNotification(data?.title ?? 'בונים', { body: data?.body ?? '', data: { href: data?.href ?? '/today' }, icon: '/icons/icon-192.png', lang: 'he', dir: 'rtl' }));
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const href = (event.notification.data as { href?: string } | undefined)?.href ?? '/today';
	event.waitUntil(
		self.clients.matchAll({ type: 'window' }).then((open) => {
			const tab = open.find((c) => new URL(c.url).origin === self.location.origin) as WindowClient | undefined;
			return tab ? tab.navigate(href).then((t) => t?.focus()) : self.clients.openWindow(href);
		})
	);
});
