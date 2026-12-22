// The three places (atlas/PATH.md section 6). Who is here opens the hall until phase 23. Learn and Build are reached from a stop, so they belong to the path.
export const PLACES = [
	{ key: 'path.place.path', href: '/path', also: ['/learn', '/build', '/library'] },
	{ key: 'path.place.here', href: '/hall', also: [] },
	{ key: 'path.place.made', href: '/made', also: ['/me'] }
] as const;

const under = (href: string, path: string) => path === href || path.startsWith(`${href}/`);
export const isOn = (href: string, path: string) => under(href, path) || PLACES.some((p) => p.href === href && p.also.some((a) => under(a, path)));
