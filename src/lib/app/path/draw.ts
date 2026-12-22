// The drawing of a path, worked out as shapes: no browser, so the server draws it and the page
// is complete with no script. Measures from atlas/PATH.md section 7 and design/path/home.html.

import type { Field } from '#lib/domain/types.ts';
import type { Stop } from '#lib/domain/path.ts';

/** On a phone the path climbs: y grows downward, the future is above. The stage is 390 wide. */
export const PHONE = { width: 390, lanes: [84, 178, 296], line: 17, edge: 15 };
/** Half the height of each kind of stop. */
const HALF = { try: 17, now: 32, workshop: 43, lab: 35 };
/** Between lanes the line leaves a capsule from inside it. */
const INSIDE = 24;
const GAP = { tries: 8, capsule: 24, now: 36, lane: 40, laneCapsule: 20 };

export interface Line {
	/** The stop it goes to. */
	key: string;
	d: string;
	field: Field;
	ahead: boolean;
}
export interface Mark {
	stop: Stop;
	x: number;
	/** From now: above it is negative. */
	y: number;
	/** Where its words stand. */
	side: 'left' | 'right';
	/** What they say, and how far from the mark's middle. None: a neighbour speaks for the row. */
	label?: { text: string; dy: number; width: number };
}
export interface Drawing {
	height: number;
	nowY: number;
	lines: Line[];
	marks: Mark[];
}

const shape = (s: Stop): keyof typeof HALF => (s.state === 'now' ? 'now' : s.kind === 'lab' ? 'lab' : s.kind === 'workshop' ? 'workshop' : 'try');
const isCapsule = (s: Stop) => shape(s) === 'workshop' || shape(s) === 'lab';

function gap(a: Stop, b: Stop, sameLane: boolean): number {
	if (!sameLane) return isCapsule(a) || isCapsule(b) ? GAP.laneCapsule : GAP.lane;
	if (a.state === 'now' || b.state === 'now') return GAP.now;
	return isCapsule(a) || isCapsule(b) ? GAP.capsule : GAP.tries;
}

/** The path climbing, for a phone. `stops` run from the past to the future. */
export function drawUp(stops: Stop[]): Drawing {
	const at = stops.findIndex((s) => s.state === 'now');
	const now = stops[at];
	const lanes: number[] = [];
	// A new workshop ahead takes the next lane; behind, a new field does. Now stands in the middle.
	let turn = 0;
	lanes[at] = 1;
	for (let i = at + 1; i < stops.length; i++) {
		if (stops[i].of !== (i === at + 1 ? now.of : stops[i - 1].of)) turn++;
		lanes[i] = [1, 2, 1, 0][turn % 4];
	}
	turn = 0;
	for (let i = at - 1; i >= 0; i--) {
		if (stops[i].field !== stops[i + 1].field) turn++;
		lanes[i] = [1, 0, 1, 2][turn % 4];
	}
	const ys: number[] = [];
	ys[at] = 0;
	const step = (i: number, j: number) => HALF[shape(stops[i])] + HALF[shape(stops[j])] + gap(stops[i], stops[j], lanes[i] === lanes[j]);
	for (let i = at + 1; i < stops.length; i++) ys[i] = ys[i - 1] - step(i, i - 1);
	for (let i = at - 1; i >= 0; i--) ys[i] = ys[i + 1] + step(i, i + 1);

	const last = stops.length - 1;
	const up = ys[last] - HALF[shape(stops[last])] - 12;
	const height = ys[0] + HALF[shape(stops[0])] + 12 - up;
	const y = (i: number) => ys[i];
	const x = (i: number) => PHONE.lanes[lanes[i]];

	const lines: Line[] = [];
	for (let i = 0; i < last; i++) {
		const to = stops[i + 1];
		const straight = lanes[i] === lanes[i + 1];
		const from = y(i) - (!straight && isCapsule(stops[i]) ? INSIDE : 0);
		const end = y(i + 1) + (!straight && isCapsule(to) ? INSIDE : 0);
		const mid = (from + end) / 2;
		lines.push({
			key: to.key,
			// Always a curve, so one shape can slide into another.
			d: `M${x(i)} ${from}C${x(i)} ${mid} ${x(i + 1)} ${mid} ${x(i + 1)} ${end}`,
			field: to.field,
			ahead: to.state === 'next'
		});
	}

	const marks = stops.map((stop, i): Mark => {
		const side = lanes[i] === 2 || (lanes[i] === 1 && isCapsule(stop)) ? 'left' : 'right';
		const reach = shape(stop) === 'lab' ? 42 : isCapsule(stop) ? 35 : 34;
		const width = side === 'left' ? x(i) - reach - PHONE.edge : PHONE.width - PHONE.edge - x(i) - reach;
		const mark: Mark = { stop, x: x(i), y: y(i), side };
		if (stop.state === 'now') return mark;
		// Tries of a workshop further ahead: one name for the row, the lesson's.
		if (stop.state === 'next' && stop.kind === 'try' && stop.of !== now.of) {
			const row = stops.map((_, j) => j).filter((j) => stops[j].state === 'next' && stops[j].kind === 'try' && stops[j].of === stop.of && stops[j].lessonKey === stop.lessonKey);
			if (row.length > 1) return row[0] === i ? { ...mark, label: { text: stop.lesson ?? stop.title, dy: (y(row[row.length - 1]) - y(i)) / 2, width } } : mark;
		}
		return { ...mark, label: { text: stop.title, dy: 0, width } };
	});
	return { height, nowY: -up, lines, marks };
}

/** On a computer the path lies down: the past on the right, the future on the left, a band for each field. */
export const WIDE = { band: 86, line: 20, theirs: 5 };
/** The bands from the top, as in design/path/desktop.png. */
export const BANDS: Field[] = ['phys', 'stat', 'econ', 'law', 'code', 'hist', 'write'];

export interface WideMark {
	stop: Stop;
	/** From now: the future is negative. */
	x: number;
	y: number;
	half: number;
	/** Tries ahead: one name for the row, under it. */
	row?: { text: string; dx: number; width: number };
}
export interface WideDrawing {
	bands: Field[];
	height: number;
	/** How far it reaches from now, to either side. */
	reach: number;
	lines: Line[];
	marks: WideMark[];
}

const wideHalf = (s: Stop) => (s.state === 'now' ? 40 : isCapsule(s) ? Math.min(118, Math.max(48, s.title.length * 4.5 + 22)) : 19);

export function drawAcross(stops: Stop[], bands: Field[]): WideDrawing {
	const at = stops.findIndex((s) => s.state === 'now');
	const half = stops.map(wideHalf);
	const y = (i: number) => (Math.max(0, bands.indexOf(stops[i].field)) + 0.5) * WIDE.band;
	const gapOf = (i: number, j: number) => {
		if (y(i) !== y(j)) return 54;
		if (isCapsule(stops[i]) || isCapsule(stops[j])) return 44;
		return i === at || j === at ? 32 : 12;
	};
	const x: number[] = [];
	x[at] = 0;
	for (let i = at + 1; i < stops.length; i++) x[i] = x[i - 1] - half[i - 1] - half[i] - gapOf(i - 1, i);
	for (let i = at - 1; i >= 0; i--) x[i] = x[i + 1] + half[i + 1] + half[i] + gapOf(i, i + 1);
	// The line leaves a capsule from inside its end.
	const inside = (i: number) => (isCapsule(stops[i]) ? half[i] - 19 : 0);
	const lines = stops.slice(1).map((to, i): Line => {
		const from = x[i] - inside(i);
		const end = x[i + 1] + inside(i + 1);
		const mid = (from + end) / 2;
		return { key: to.key, d: `M${from} ${y(i)}C${mid} ${y(i)} ${mid} ${y(i + 1)} ${end} ${y(i + 1)}`, field: to.field, ahead: to.state === 'next' };
	});
	const marks = stops.map((stop, i): WideMark => {
		const mark: WideMark = { stop, x: x[i], y: y(i), half: half[i] };
		if (stop.state !== 'next' || stop.kind !== 'try') return mark;
		const row = stops.map((_, j) => j).filter((j) => stops[j].state === 'next' && stops[j].kind === 'try' && stops[j].of === stop.of && stops[j].lessonKey === stop.lessonKey);
		if (row[0] !== i) return mark;
		const span = x[i] - x[row[row.length - 1]];
		return { ...mark, row: { text: row.length > 1 ? (stop.lesson ?? stop.title) : stop.title, dx: -span / 2, width: Math.max(120, span + 100) } };
	});
	return { bands, height: bands.length * WIDE.band, reach: Math.max(x[0] + half[0], half[stops.length - 1] - x[stops.length - 1]) + 40, lines, marks };
}

/** A partner's path, as much of it as I may see: where it runs, and the stops we share. */
export interface TheirStop {
	kind: Stop['kind'];
	state: Stop['state'];
	field: Field;
	/** My stop that is also theirs. */
	shared?: string;
}

/** Their thin line over mine: through the stops we share, and beside mine elsewhere. */
export function drawTheirs(theirs: TheirStop[], mine: WideDrawing): { d: string; dots: { x: number; y: number }[] } {
	const at = theirs.findIndex((s) => s.state === 'now');
	const own = drawAcross(theirs.map((s, i): Stop => ({ ...s, key: String(i), title: '', open: true, with: [] })), mine.bands);
	const x = own.marks.map((m, i) => mine.marks.find((o) => theirs[i].shared && o.stop.key === theirs[i].shared)?.x ?? m.x);
	// Always onward: a shared stop may stand nearer on my path than on theirs.
	x[at] = 0;
	for (let i = at + 1; i < x.length; i++) x[i] = Math.min(x[i], x[i - 1] - 24);
	for (let i = at - 1; i >= 0; i--) x[i] = Math.max(x[i], x[i + 1] + 24);
	const dots = own.marks.map((m, i) => ({ x: x[i], y: m.y }));
	const d = dots.map((p, i) => (i ? `C${(dots[i - 1].x + p.x) / 2} ${dots[i - 1].y} ${(dots[i - 1].x + p.x) / 2} ${p.y} ${p.x} ${p.y}` : `M${p.x} ${p.y}`)).join('');
	return { d, dots: dots.filter((_, i) => theirs[i].kind !== 'try') };
}
