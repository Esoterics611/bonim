// The words a screen should show, from the same dictionaries the app uses.
import type { TestInfo } from '@playwright/test';
import { en, type Key } from '../../src/lib/i18n/en.ts';
import { he } from '../../src/lib/i18n/he.ts';

export type Locale = 'en' | 'he';

/** The language a project's browser asks for. */
export function localeOf(info: TestInfo): Locale {
	return info.project.name.endsWith('-he') ? 'he' : 'en';
}

/** The header a browser set to that language sends. API requests do not add it themselves. */
export function acceptLanguage(info: TestInfo): Record<string, string> {
	return { 'accept-language': localeOf(info) === 'he' ? 'he-IL,he;q=0.9' : 'en-US,en;q=0.9' };
}

export function isPhone(info: TestInfo): boolean {
	return info.project.name.startsWith('phone');
}

export function words(locale: Locale) {
	const dict = locale === 'he' ? he : en;
	return (key: Key, vars: Record<string, string | number> = {}) =>
		dict[key].replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}
