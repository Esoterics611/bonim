import { describe, expect, it } from 'vitest';
import { below, curveAt, formula, inPlace, mean, median, mixed, readPlay, rowsOf, type Curve } from './play.ts';

const problems = (tool: string, raw: unknown) => {
	const r = readPlay(tool, raw);
	return 'problems' in r ? r.problems : [];
};

describe('a tool in a lesson file', () => {
	const plank = { values: [7, 8, 9, 11, 12, 12, 13, 14, 16], move: 52, from: 18, to: 60, label: 'השכר', show: ['mean', 'median', 'below'], still: 'הממוצע 15.4' };
	it('is read when its fields are right, and says what is missing when not', () => {
		expect(problems('numbers', plank)).toEqual([]);
		expect(problems('numbers', { ...plank, still: undefined })).toEqual(['The numbers tool: still is missing.']);
		expect(problems('numbers', { ...plank, move: 70 })).toEqual(['The numbers tool: move must be between from and to.']);
		expect(problems('wheel', {})[0]).toMatch(/There is no tool "wheel"/);
		expect(problems('order', { cards: ['א', 'א', 'ב'], still: 'x' })).toEqual(['The order tool: two cards say the same.']);
		expect(problems('guess', { ask: 'מי?', choices: ['א', 'ב'], right: 3, still: 'x' })).toEqual(['The guess tool: right must be the number of one of the choices.']);
		expect(problems('compare', { a: 'א', b: 'ב', rows: [['1', '2'], ['3']], differ: [1], still: 'x' })[0]).toMatch(/each row must be a pair/);
	});
	it('reports a list that holds no words, and does not break on it', () => {
		expect(problems('order', { cards: [{ toString: 1 }, 'ב', 'ג'], still: 'x' })).toEqual(['The order tool: each of cards must be words, up to 200 letters.']);
	});
	it('says what the lesson on the average says', () => {
		const at = (v: number) => [...plank.values, v];
		expect([mean(at(52)), median(at(52)), below(at(52), mean(at(52)))]).toEqual([15.4, 12, 8]);
		expect([mean(at(18)), mean(at(60)), below(at(60), 16.2)]).toEqual([12, 16.2, 9]);
	});
	it('stands people in rows without covering each other', () => {
		expect(rowsOf([1, 1.5, 4, 4.5], 2)).toEqual([0, 1, 0, 1]);
	});
});

describe('a curve', () => {
	const ball: Curve = { tool: 'curve', formula: 'x*tan(rad(d)) - 9.8*x^2/(2*20^2*cos(rad(d))^2)', dial: 'זווית', from: 10, to: 80, start: 45, step: 1, x: 45, y: 20, xLabel: 'm', yLabel: 'm', show: 'reach', result: 'מטר', still: 's' };
	it('is worked out from the formula', () => {
		expect(formula('2+3*x^2 - -d/2')(2, 4)).toBe(16);
		expect(formula('-x^2')(3, 0)).toBe(-9);
		expect(curveAt(ball, 45).shown).toBeCloseTo(400 / 9.8, 1);
		expect(curveAt(ball, 30).shown).toBeCloseTo(curveAt(ball, 60).shown, 1);
		expect(curveAt({ ...ball, show: 'top' }, 45).shown).toBeCloseTo(10.2, 1);
	});
	it('refuses what is not a formula, and never runs it', () => {
		for (const bad of ['process.exit()', 'constructor(1)', 'x +', '(x', 'x x', 'alert(1)', 'toString(1)']) expect(() => formula(bad), bad).toThrow();
	});
});

describe('cards to order', () => {
	it('are mixed the same way each time, and never already in order', () => {
		for (const cards of [['א', 'ב', 'ג'], ['one', 'two', 'three', 'four'], ['a', 'b', 'c', 'd', 'e']]) {
			const m = mixed(cards);
			expect(m).toEqual(mixed(cards));
			expect([...m].sort()).toEqual(cards.map((_, i) => i));
			expect(inPlace(m)).toBeLessThan(cards.length);
		}
	});
});
