import { describe, expect, it } from 'vitest';
import { calendarOf, googleLink } from './calendar.ts';

const event = { id: 'evening-1@g1.bonim', title: 'Market Making, שיעור 1; "מה זה", בעצם', startsAt: '2027-03-24T18:00:00.000Z', minutes: 90, url: 'https://x.test/path?c=g1', text: 'שורה\nועוד שורה' };

describe('the calendar', () => {
	it('is written as calendars read it', () => {
		const c = calendarOf('הקבוצה', [event], '2026-12-22T10:00:00.000Z', 'עוד שעה');
		expect(c.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
		expect(c).toContain('\r\nDTSTART:20270324T180000Z\r\nDTEND:20270324T193000Z\r\n');
		expect(c.replace(/\r\n /g, '')).toContain('SUMMARY:Market Making\\, שיעור 1\\; "מה זה"\\, בעצם\r\n');
		expect(c.replace(/\r\n /g, '')).toContain('DESCRIPTION:שורה\\nועוד שורה\r\n');
		expect(c.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
	});
	it('is still a calendar with nothing in it', () => {
		expect(calendarOf('x', [], '2026-12-22T10:00:00.000Z', '')).toMatch(/^BEGIN:VCALENDAR[^]*END:VCALENDAR\r\n$/);
	});
	it('makes one repeating event only when the evenings do repeat', () => {
		const e = { title: 'ערב', text: 'קישור', minutes: 90, timeZone: 'Asia/Jerusalem' };
		const q = new URL(googleLink(e, ['2027-03-24T20:00', '2027-03-17T20:00', '2027-03-31T20:00'])!).searchParams;
		expect([q.get('dates'), q.get('ctz'), q.get('recur')]).toEqual(['20270317T200000/20270317T213000', 'Asia/Jerusalem', 'RRULE:FREQ=WEEKLY;COUNT=3']);
		expect(googleLink(e, ['2027-03-17T20:00', '2027-03-31T20:00'])).toBeNull();
		expect(googleLink(e, ['2027-03-17T20:00', '2027-03-24T21:00'])).toBeNull();
		expect(googleLink(e, [])).toBeNull();
	});
	it('past midnight ends on the next day', () => {
		expect(new URL(googleLink({ title: 'x', text: '', minutes: 120, timeZone: 'Asia/Jerusalem' }, ['2027-03-17T23:00'])!).searchParams.get('dates')).toBe('20270317T230000/20270318T010000');
	});
});
