// The thing in your hands (phase 20, atlas/PATH.md 6.3). Five tools serve every subject; an author
// picks one and fills in its fields in the lesson file. Pure: reading the fields, and the sums.

export const TOOLS = ['numbers', 'curve', 'order', 'guess', 'compare'] as const;
export type Tool = (typeof TOOLS)[number];

interface Base {
	/** What people read when the tool cannot run, and what it shows, in words. Required. */
	still: string;
	/** A quiet line under the result. */
	note?: string;
}
/** People or values on a line. One of them moves. */
export interface Numbers extends Base {
	tool: 'numbers';
	/** Everyone who stays. */
	values: number[];
	/** Where the one that moves starts, and how far it goes. */
	move: number;
	from: number;
	to: number;
	/** What the slider moves, in words. */
	label: string;
	show: ('mean' | 'median' | 'below')[];
}
/** One dial, and the curve it draws. */
export interface Curve extends Base {
	tool: 'curve';
	/** y, from x and the dial d. See `formula`. */
	formula: string;
	dial: string;
	from: number;
	to: number;
	start: number;
	step: number;
	/** The width and height of the drawing. */
	x: number;
	y: number;
	xLabel: string;
	yLabel: string;
	/** The large number: the highest y, the x where the curve is highest or comes down to 0, or y at the end. */
	show: 'top' | 'top-at' | 'reach' | 'end';
	result: string;
}
/** Cards to put in order. */
export interface Order extends Base {
	tool: 'order';
	/** In the right order. The page shuffles them. */
	cards: string[];
}
/** Commit to an answer, then see how the group split. */
export interface Guess extends Base {
	tool: 'guess';
	ask: string;
	choices: string[];
	/** Which one is right, from 1. None: there is no right one. */
	right?: number;
}
/** Two things side by side: mark the rows where they differ. */
export interface Compare extends Base {
	tool: 'compare';
	a: string;
	b: string;
	rows: { a: string; b: string }[];
	/** Rows that differ in what matters, from 1. */
	differ: number[];
}
export type Play = Numbers | Curve | Order | Guess | Compare;

// ── Reading a block's fields ────────────────────────────────────────

/** The fields of a `::: play` block. Says every problem in words an author can act on. */
export function readPlay(tool: string, raw: unknown): { play: Play } | { problems: string[] } {
	const problems: string[] = [];
	if (!TOOLS.includes(tool as Tool)) return { problems: [`There is no tool "${tool}". Use ${TOOLS.join(', ')}: ::: play {#some-id tool=numbers}`] };
	const f = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
	const bad = (m: string) => void problems.push(`The ${tool} tool: ${m}`);
	const words = (k: string, max = 300): string => {
		const v = f[k];
		if ((typeof v === 'string' || typeof v === 'number') && String(v).trim() && String(v).length <= max) return String(v).trim();
		bad(v === undefined || v === null || v === '' ? `${k} is missing.` : `${k} must be words, up to ${max} letters.`);
		return '';
	};
	const num = (k: string): number => {
		const v = f[k];
		if (typeof v === 'number' && Number.isFinite(v)) return v;
		bad(v === undefined ? `${k} is missing.` : `${k} must be a number.`);
		return NaN;
	};
	const list = (k: string, min: number, max: number): unknown[] => {
		const v = f[k];
		if (Array.isArray(v) && v.length >= min && v.length <= max) return v;
		bad(`${k} must be a list of ${min} to ${max}.`);
		return [];
	};
	const base = { still: words('still', 600), ...(f.note !== undefined ? { note: words('note') } : {}) };
	const strings = (v: unknown[], k: string) => {
		if (v.some((x) => (typeof x !== 'string' && typeof x !== 'number') || !String(x).trim() || String(x).length > 200)) bad(`each of ${k} must be words, up to 200 letters.`);
		return v.map((x) => (typeof x === 'string' || typeof x === 'number' ? String(x).trim() : ''));
	};
	const range = (from: number, to: number, start: number, name: string) => {
		if (from >= to) bad('from must be smaller than to.');
		else if (start < from || start > to) bad(`${name} must be between from and to.`);
	};
	let play: Play;
	switch (tool as Tool) {
		case 'numbers': {
			const values = list('values', 2, 30);
			if (values.some((v) => typeof v !== 'number' || !Number.isFinite(v))) bad('values must be numbers.');
			const show = list('show', 1, 3) as Numbers['show'];
			if (show.some((s) => !['mean', 'median', 'below'].includes(s))) bad('show can hold mean, median and below.');
			play = { tool: 'numbers', values: values as number[], move: num('move'), from: num('from'), to: num('to'), label: words('label', 80), show, ...base };
			range(play.from, play.to, play.move, 'move');
			break;
		}
		case 'curve': {
			const show = f.show as Curve['show'];
			if (!['top', 'top-at', 'reach', 'end'].includes(show)) bad('show must be top, top-at, reach or end.');
			play = { tool: 'curve', formula: words('formula'), dial: words('dial', 80), from: num('from'), to: num('to'), start: num('start'), step: f.step === undefined ? 1 : num('step'), x: num('x'), y: num('y'), xLabel: words('xLabel', 40), yLabel: words('yLabel', 40), show, result: words('result', 80), ...base };
			range(play.from, play.to, play.start, 'start');
			if (!(play.step > 0)) bad('step must be above 0.');
			if (!(play.x > 0) || !(play.y > 0)) bad('x and y, the size of the drawing, must be above 0.');
			if (play.formula) {
				try {
					const y = formula(play.formula);
					if (!Number.isFinite(y(play.x / 2, play.start))) bad('the formula gives no number in the middle of the drawing.');
				} catch (e) {
					bad((e as Error).message);
				}
			}
			break;
		}
		case 'order': {
			const cards = strings(list('cards', 3, 7), 'cards');
			if (new Set(cards).size !== cards.length) bad('two cards say the same.');
			play = { tool: 'order', cards, ...base };
			break;
		}
		case 'guess': {
			const choices = strings(list('choices', 2, 5), 'choices');
			const right = f.right;
			if (right !== undefined && (!Number.isInteger(right) || (right as number) < 1 || (right as number) > choices.length)) bad('right must be the number of one of the choices.');
			play = { tool: 'guess', ask: words('ask'), choices, ...(right !== undefined ? { right: right as number } : {}), ...base };
			break;
		}
		case 'compare': {
			const rows = list('rows', 2, 8).map((r) => {
				if (!Array.isArray(r) || r.length !== 2) bad('each row must be a pair: [what one says, what the other says].');
				const [a, b] = strings(Array.isArray(r) ? r.slice(0, 2) : ['?', '?'], 'rows');
				return { a, b };
			});
			const differ = list('differ', 1, 8) as number[];
			if (differ.some((n) => !Number.isInteger(n) || n < 1 || n > rows.length)) bad('differ must hold numbers of rows.');
			play = { tool: 'compare', a: words('a', 60), b: words('b', 60), rows, differ, ...base };
		}
	}
	return problems.length ? { problems: [...new Set(problems)] } : { play };
}

// ── numbers ─────────────────────────────────────────────────────────

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export function median(v: number[]): number {
	const s = [...v].sort((a, b) => a - b);
	const m = s.length / 2;
	return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
}
export const below = (v: number[], x: number) => v.filter((p) => p < x).length;

/** Where each one stands so that none covers another by more than a little: rows from the line up. */
export function rowsOf(xs: number[], room: number): number[] {
	const last: number[] = [];
	const row: number[] = [];
	for (const [x, i] of xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0])) {
		let r = last.findIndex((end) => x - end >= room);
		if (r < 0) r = last.length;
		last[r] = x;
		row[i] = r;
	}
	return row;
}

/** One digit after the point, and none when it is whole. */
export const short = (v: number) => String(Math.round(v * 10) / 10);

// ── curve ───────────────────────────────────────────────────────────

const FUNCTIONS: Record<string, (...a: number[]) => number> = {
	sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, exp: Math.exp, log: Math.log, log2: Math.log2, abs: Math.abs,
	min: Math.min, max: Math.max, rad: (deg) => (deg * Math.PI) / 180
};

/**
 * A formula an author writes, as a function of x and the dial d. Numbers, x, d, pi, + - * / ^,
 * brackets, and the functions above. Read by hand and never run as code: lesson files are untrusted.
 */
export function formula(source: string): (x: number, d: number) => number {
	const tokens = source.match(/\d+(?:\.\d+)?|[a-z]+\d?|[-+*/^(),]|\S/gi) ?? [];
	let i = 0;
	type Node = (x: number, d: number) => number;
	const eat = (t: string) => tokens[i] === t && !!++i;
	const need = (t: string) => {
		if (!eat(t)) throw new Error(`the formula misses a "${t}".`);
	};
	const sum = (): Node => {
		let a = product();
		for (;;) {
			const l = a;
			if (eat('+')) { const r = product(); a = (x, d) => l(x, d) + r(x, d); }
			else if (eat('-')) { const r = product(); a = (x, d) => l(x, d) - r(x, d); }
			else return a;
		}
	};
	const product = (): Node => {
		let a = sign();
		for (;;) {
			const l = a;
			if (eat('*')) { const r = sign(); a = (x, d) => l(x, d) * r(x, d); }
			else if (eat('/')) { const r = sign(); a = (x, d) => l(x, d) / r(x, d); }
			else return a;
		}
	};
	const sign = (): Node => {
		if (!eat('-')) return power();
		const a = sign();
		return (x, d) => -a(x, d);
	};
	const power = (): Node => {
		const a = one();
		if (!eat('^')) return a;
		const b = sign();
		return (x, d) => a(x, d) ** b(x, d);
	};
	const one = (): Node => {
		const t = tokens[i++];
		if (t === undefined) throw new Error('the formula stops in the middle.');
		if (t === '(') { const a = sum(); need(')'); return a; }
		if (/^\d/.test(t)) return () => Number(t);
		if (t === 'x') return (x) => x;
		if (t === 'd') return (_, d) => d;
		if (t === 'pi') return () => Math.PI;
		const f = Object.hasOwn(FUNCTIONS, t) ? FUNCTIONS[t] : null;
		if (!f) throw new Error(`the formula has "${t}". It knows x, d, pi, numbers, + - * / ^ and ${Object.keys(FUNCTIONS).join(', ')}.`);
		need('(');
		const args = [sum()];
		while (eat(',')) args.push(sum());
		need(')');
		return (x, d) => f(...args.map((a) => a(x, d)));
	};
	const all = sum();
	if (i < tokens.length) throw new Error(`the formula has "${tokens[i]}" where it should end.`);
	return all;
}

const STEPS = 400;
/** The curve at a dial's place: its points, and the number to show. */
export function curveAt(c: Curve, d: number): { points: { x: number; y: number }[]; shown: number } {
	const y = formula(c.formula);
	const points = Array.from({ length: STEPS + 1 }, (_, i) => ({ x: (c.x * i) / STEPS, y: y((c.x * i) / STEPS, d) })).filter((p) => Number.isFinite(p.y));
	const top = points.reduce((a, b) => (b.y > a.y ? b : a), points[0] ?? { x: 0, y: 0 });
	let shown = 0;
	if (c.show === 'top') shown = top.y;
	else if (c.show === 'top-at') shown = top.x;
	else if (c.show === 'end') shown = points.at(-1)?.y ?? 0;
	else {
		// Where it comes down to 0 after its top, between two points.
		const i = points.findIndex((p) => p.x > top.x && p.y <= 0);
		const [a, b] = [points[i - 1], points[i]];
		shown = i < 1 ? c.x : a.x + ((b.x - a.x) * a.y) / (a.y - b.y || 1);
	}
	return { points, shown };
}

// ── order ───────────────────────────────────────────────────────────

/** The cards mixed, the same way every time for the same card names, and never already right. */
export function mixed(cards: string[]): number[] {
	let seed = 7;
	for (const c of cards.join('')) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
	const out = cards.map((_, i) => i);
	for (let i = out.length - 1; i > 0; i--) {
		seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
		const j = (seed >>> 8) % (i + 1);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out.every((v, i) => v === i) ? [...out.slice(1), out[0]] : out;
}
export const inPlace = (order: number[]) => order.filter((v, i) => v === i).length;
