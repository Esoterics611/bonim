// Days and hours of a group, in words. They are Jerusalem's, wherever the reader is: the evening is one.
import { locale, t } from '#lib/app/i18n.ts';

/** 0 is Sunday (3 January 2027 was a Sunday). */
export const weekday = (d: number) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 3 + d))).replace(/^יום /, '');
export const dayOf = (iso: string) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
export const evening = (g: { day: number; time: string }) => t('group.evening', { day: weekday(g.day), time: g.time });
export const long = (minutes: number) => (minutes === 60 ? t('group.hour') : minutes === 90 ? t('group.hourHalf') : minutes === 120 ? t('group.hours2') : t('group.minutes', { n: minutes }));
export const seatsWord = (n: number) => (n === 0 ? t('group.none') : n === 1 ? t('group.seat1') : t('group.seats', { n }));
/** Whole days from now until a date in Jerusalem. */
export const daysTo = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date())}T00:00:00Z`)) / 86_400_000);
