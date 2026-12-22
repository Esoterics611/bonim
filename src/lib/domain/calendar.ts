// A calendar of evenings, in the format every calendar reads (iCalendar, RFC 5545). Pure.

export interface CalendarEvent {
	/** Stays the same when the evening moves, so it moves in the calendar too. */
	id: string;
	title: string;
	/** An instant, in UTC: the calendar shows it on its owner's clock. */
	startsAt: string;
	minutes: number;
	url: string;
	text: string;
}

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
const text = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
/** A line holds 75 bytes; the rest goes on, after a space. Never in the middle of a letter. */
function fold(line: string): string {
	const out: string[] = [];
	let now = '';
	let size = 0;
	for (const ch of line) {
		const n = new TextEncoder().encode(ch).length;
		if (size + n > (out.length ? 74 : 75)) {
			out.push(now);
			now = '';
			size = 0;
		}
		now += ch;
		size += n;
	}
	return [...out, now].join('\r\n ');
}

/** The whole file. A calendar that follows it asks again every few hours. An hour before each evening it reminds. */
export function calendarOf(name: string, events: CalendarEvent[], now: string, remind: string): string {
	const lines = [
		'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bonim//Evenings//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
		`NAME:${text(name)}`, `X-WR-CALNAME:${text(name)}`, 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H',
		...events.flatMap((e) => [
			'BEGIN:VEVENT', `UID:${e.id}`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.startsAt)}`, `DTEND:${stamp(new Date(Date.parse(e.startsAt) + e.minutes * 60_000).toISOString())}`,
			`SUMMARY:${text(e.title)}`, `DESCRIPTION:${text(e.text)}`, `URL:${e.url}`,
			'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${text(remind)}`, 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT'
		]),
		'END:VCALENDAR'
	];
	return lines.map(fold).join('\r\n') + '\r\n';
}

/**
 * The evenings as one event that repeats, for Google Calendar's own page. Null when they are not one a week at
 * one hour on the wall: a repeating event would then show evenings that are not there.
 */
export function googleLink(e: { title: string; text: string; minutes: number; timeZone: string }, startsLocal: string[]): string | null {
	const at = [...startsLocal].sort();
	if (!at.length) return null;
	const day = (s: string) => Date.parse(`${s.slice(0, 10)}T00:00:00Z`) / 86_400_000;
	if (at.some((s, i) => s.slice(11) !== at[0].slice(11) || day(s) !== day(at[0]) + i * 7)) return null;
	const wall = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, '');
	const from = Date.parse(`${at[0]}:00Z`);
	const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${wall(from)}/${wall(from + e.minutes * 60_000)}`, ctz: e.timeZone, details: e.text, recur: `RRULE:FREQ=WEEKLY;COUNT=${at.length}` });
	return `https://calendar.google.com/calendar/render?${q}`;
}
