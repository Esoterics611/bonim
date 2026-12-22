// A stop in words, for every screen that shows a path.
import { locale, t } from '#lib/app/i18n.ts';
import type { Key } from '#lib/i18n/index.ts';
import type { Field } from '#lib/domain/types.ts';
import type { Stop } from '#lib/domain/path.ts';

const k = (s: string) => s as Key;
export const fieldName = (f: Field) => t(k(`field.${f}`));
export const timeOf = (iso: string, timeZone?: string) => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(iso));
const evening = (iso: string, timeZone?: string) => new Intl.DateTimeFormat(locale(), { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(iso));

/** The title: a step that is not about one thing has its own words. */
export const titleOf = (s: Stop) => (s.act === 'away' ? t('path.waits') : s.act === 'rest' || s.act === 'publish' ? t(k(`path.what.${s.act}`)) : s.title);

/** The quiet line under a workshop's name. */
export function noteOf(s: Stop, now: Stop | undefined, timeZone?: string): string | undefined {
	if (s.kind === 'try' || s.kind === 'step') return undefined;
	if (s.left) return t('path.left');
	if (s.state === 'past') return undefined;
	if (s.kind === 'lab') return t('path.lab');
	if (s.evening) return evening(s.evening, timeZone);
	if (s.missing) return s.missing > 1 ? t('path.opensAfter', { n: s.missing }) : s.of === now?.of && now?.act === 'try' ? t('path.opensAfterThis') : t('path.opensAfterOne');
	return s.open ? t(s.cardKey ? 'path.making' : 'path.openNow') : undefined;
}

/** Stops ready to draw. */
export function inWords<T extends Stop>(stops: T[], timeZone?: string): (T & { note?: string })[] {
	const now = stops.find((s) => s.state === 'now');
	return stops.map((s) => ({ ...s, title: s.state === 'now' ? titleOf(s) : s.title, note: noteOf(s, now, timeZone) }));
}
