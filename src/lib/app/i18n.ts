// t() for screens: the words in the language of the page being drawn.
// It reads the root layout's data, so it is right on the server for each request.

import { page } from '$app/state';
import type { Locale } from '#lib/domain/types.ts';
import { translate, type Key, type Vars } from '#lib/i18n/index.ts';

export function locale(): Locale {
	return (page.data.locale as Locale | undefined) ?? 'en';
}

export function t(key: Key, vars?: Vars): string {
	return translate(locale(), key, vars);
}
