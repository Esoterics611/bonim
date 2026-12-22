// Ten people and their pay, in thousands. The average is where the plank balances; the median is the middle person.

export const PAY = [6, 8, 10, 10, 12, 12, 14, 14, 16, 18];
export const TOP = 64;

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export function median(v: number[]) {
	const s = [...v].sort((a, b) => a - b);
	const m = s.length / 2;
	return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
}
export const below = (v: number[], x: number) => v.filter((p) => p < x).length;

/** Where each circle sits so that none overlap: as low as it can. Heights in circles, from the plank up. */
export function stack(xs: number[], size: number): number[] {
	const up: number[] = [];
	const order = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const placed: { x: number; y: number }[] = [];
	for (const [x, i] of order) {
		let y = 0;
		const near = placed.filter((p) => Math.abs(p.x - x) < size);
		for (let moved = true; moved; ) {
			moved = false;
			for (const p of near) {
				const need = Math.sqrt(size * size - (p.x - x) ** 2);
				if (Math.abs(p.y - y) < need - 0.01) {
					y = p.y + need;
					moved = true;
				}
			}
		}
		placed.push({ x, y });
		up[i] = y;
	}
	return up;
}
