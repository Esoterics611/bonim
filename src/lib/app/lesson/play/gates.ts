// The wheel of 22 letters: folding it along one line pairs every letter with the one that faces it.
// Row k of the book's table is the fold whose places add to k - 1, round 22.

export const LETTERS = [...'אבגדהוזחטיכלמנסעפצקרשת'];
export const N = LETTERS.length;
export const ALL = (N * (N - 1)) / 2;

const mod = (a: number, n = N) => ((a % n) + n) % n;

/** The letter that x falls on when the wheel is folded at sum s. On the fold line it is x itself. */
export const partner = (x: number, s: number) => mod(s - x);
/** The two letters on the fold line: only when the sum is even. */
export const alone = (s: number) => LETTERS.map((_, x) => x).filter((x) => partner(x, s) === x);
/** The pairs that meet at this fold, without the two on the line. */
export const pairs = (s: number): [number, number][] =>
	LETTERS.map((_, x): [number, number] => [x, partner(x, s)]).filter(([a, b]) => a < b);
/** The row as the lesson's program prints it: the two on the line are joined at the end. */
export const row = (s: number) => {
	const line = alone(s);
	return [...pairs(s), ...(line.length ? [[line[0], line[1]] as [number, number]] : [])].map(([a, b]) => LETTERS[a] + LETTERS[b]);
};
/** Gates found after some folds. No gate belongs to two folds, so the counts add up. */
export const found = (folds: Iterable<number>) => [...new Set(folds)].reduce((n, s) => n + pairs(s).length, 0);

/** Degrees clockwise from the top. */
export const angle = (x: number) => (x * 360) / N;
export const foldAngle = (s: number) => (s * 180) / N;
/** The fold nearest to where a finger points. A fold line has two ends, so half a turn is a full round. */
export const foldAt = (deg: number) => mod(Math.round((mod(deg, 360) % 180) / (180 / N)));
