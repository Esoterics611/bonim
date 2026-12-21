// Look up words. Pure: no Svelte, no request. src/lib/app/i18n.ts binds it to the page.

import type { Locale } from '#lib/domain/types.ts';
import { en } from './en.ts';
import { he, type Key } from './he.ts';

export type { Key };
/**
 * The languages the app offers. Hebrew only for now (owner, 2026-12-21, DECISIONS.md):
 * Hebrew is the source and must have every string; English may lag and falls back to Hebrew.
 * Put 'en' back here to offer English again.
 */
export const LOCALES: readonly Locale[] = ['he'];
export const dictionaries: Record<Locale, Partial<Record<Key, string>>> = { en, he };

export type Vars = Record<string, string | number>;

export function isLocale(x: unknown): x is Locale {
	return x === 'en' || x === 'he';
}

export function isKey(x: string): x is Key {
	return Object.hasOwn(he, x);
}

/** The words for `key`, with {placeholders} filled. A key that does not exist is shown as is. */
export function translate(locale: Locale, key: Key | string, vars: Vars = {}): string {
	const words = isKey(key) ? (dictionaries[locale][key] ?? he[key]) : key;
	return words.replace(/\{(\w+)\}/g, (whole, name: string) =>
		Object.hasOwn(vars, name) ? String(vars[name]) : whole
	);
}

/** The language for this person: their own choice if it is offered, then the browser's, then the first offered. */
export function pickLocale(chosen: unknown, acceptLanguage: string | null | undefined): Locale {
	if (isLocale(chosen) && LOCALES.includes(chosen)) return chosen;
	const browser = fromAcceptLanguage(acceptLanguage);
	return LOCALES.includes(browser) ? browser : LOCALES[0];
}

export const dirOf = (locale: Locale): 'rtl' | 'ltr' => (locale === 'he' ? 'rtl' : 'ltr');

/**
 * The language a browser asks for, from its Accept-Language header.
 * The first of Hebrew or English in the browser's order wins. Neither: English.
 */
export function fromAcceptLanguage(header: string | null | undefined): Locale {
	const asked = (header ?? '')
		.split(',')
		.map((part, i) => {
			const [tag, ...params] = part.trim().toLowerCase().split(';');
			const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean);
			return { lang: tag.split('-')[0], q: q === undefined ? 1 : Number(q), i };
		})
		.filter((a) => a.lang && a.q > 0)
		.sort((a, b) => b.q - a.q || a.i - b.i);
	for (const { lang } of asked) {
		if (lang === 'he' || lang === 'iw') return 'he';
		if (lang === 'en') return 'en';
	}
	return 'en';
}
