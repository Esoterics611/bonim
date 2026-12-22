import { describe, expect, it } from 'vitest';
import { ALL, N, alone, found, foldAngle, foldAt, pairs, partner, row } from './gates.ts';

describe('the wheel of 22 letters', () => {
	it('prints the rows the lesson prints', () => {
		expect(row(0).join(' ')).toBe('בת גש דר הק וצ זפ חע טס ינ כמ אל');
		expect(row(11).join(' ')).toBe('אל בכ גי דט הח וז מת נש סר עק פצ');
		expect(row(21).join(' ')).toBe('את בש גר דק הצ ופ זע חס טנ ימ כל');
	});
	it('meets every gate exactly once in 22 folds', () => {
		const seen = Array.from({ length: N }, (_, s) => pairs(s)).flat().map((p) => p.join());
		expect(new Set(seen).size).toBe(ALL);
		expect(seen.length).toBe(ALL);
		expect(found(Array.from({ length: N }, (_, s) => s))).toBe(231);
	});
	it('leaves two letters alone only when the sum is even', () => {
		for (let s = 0; s < N; s++) expect(alone(s).length).toBe(s % 2 ? 0 : 2);
		expect(partner(2, 4)).toBe(2);
	});
	it('finds the fold under a finger from either end of the line', () => {
		for (let s = 0; s < N; s++) {
			expect(foldAt(foldAngle(s))).toBe(s);
			expect(foldAt(foldAngle(s) + 180)).toBe(s);
		}
	});
});
