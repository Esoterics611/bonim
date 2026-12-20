import { describe, expect, it } from 'vitest';
import { placeGroups } from './place.ts';

describe('placeGroups', () => {
	it('puts each group level with its paragraph when there is room', () => {
		expect(placeGroups([0, 200, 400], [50, 50, 50], 12)).toEqual([0, 200, 400]);
	});

	it('moves a group down below a longer one, and the next only as far as it must', () => {
		// The first group is 300 tall: the second starts under it, the third is level again.
		expect(placeGroups([0, 100, 500], [300, 40, 40], 12)).toEqual([0, 312, 500]);
	});

	it('twenty long groups never overlap', () => {
		const tops = placeGroups(Array.from({ length: 20 }, () => 0), Array.from({ length: 20 }, () => 80), 10);
		tops.slice(1).forEach((top, i) => expect(top).toBeGreaterThanOrEqual(tops[i] + 80 + 10));
	});
});
