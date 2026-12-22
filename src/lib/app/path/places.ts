// The places (atlas/PATH.md section 6; courses: atlas/ONBOARDING.md). Build is reached from a stop, so it belongs to the path.
export const PLACES = [
	{ key: 'path.place.path', href: '/path', also: ['/build'] },
	{ key: 'path.place.courses', href: '/courses', also: ['/learn', '/c', '/library'] },
	{ key: 'path.place.here', href: '/here', also: ['/hall'] },
	{ key: 'path.place.made', href: '/made', also: ['/me'] }
] as const;

const under = (href: string, path: string) => path === href || path.startsWith(`${href}/`);
export const isOn = (href: string, path: string) => under(href, path) || PLACES.some((p) => p.href === href && p.also.some((a) => under(a, path)));
