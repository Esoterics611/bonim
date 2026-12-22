import { describe, expect, it } from 'vitest';
import { PAY, below, mean, median, stack } from './spread.ts';

describe('ten people and their pay', () => {
	it('says what the lesson says', () => {
		expect(mean(PAY)).toBe(12);
		expect(median(PAY)).toBe(12);
		const after = [...PAY.slice(0, 9), 60];
		expect(mean(after)).toBeCloseTo(16.2);
		expect(median(after)).toBe(12);
		expect(below(after, mean(after))).toBe(9);
	});
	it('stacks circles without overlap', () => {
		const xs = PAY.map((p) => p * 8);
		const ys = stack(xs, 26);
		for (let i = 0; i < xs.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(xs[i] - xs[j], ys[i] - ys[j])).toBeGreaterThan(25.9);
	});
});
