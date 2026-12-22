import { describe, expect, it } from 'vitest';
import { citations, emptySources, fillSource, libraryUrl, sourceBlock } from './sources.ts';

describe('sources', () => {
	const piece = `פתיחה\n\n::: source תניא, ליקוטי אמרים א\nתנן, משביעים אותו\n:::\n\n${sourceBlock('ספר יצירה  ב, ד', 'עשרים ושתים')}\n\n::: source {#x} תניא, ליקוטי אמרים א\nשוב\n:::`;

	it('lists what a piece quotes, once each', () => {
		expect(citations(piece)).toEqual(['תניא, ליקוטי אמרים א', 'ספר יצירה ב, ד']);
	});

	it('finds empty sources and fills them with the library\'s name and words', () => {
		const md = 'שורה\n::: source {#s1} תניא א\n:::\n::: source {#s2} ספר יצירה ב\nמילים\n:::';
		expect(emptySources(md)).toEqual([{ line: 2, ref: 'תניא א' }]);
		expect(fillSource(md, 2, 'תניא, ליקוטי אמרים א׳', 'תנן')).toBe('שורה\n::: source {#s1} תניא, ליקוטי אמרים א׳\nתנן\n:::\n::: source {#s2} ספר יצירה ב\nמילים\n:::');
	});

	it('links to the whole page in the library', () => {
		expect(citations('::: מקור תניא א\nמילים\n:::')).toEqual(['תניא א']);
		expect(libraryUrl('Sefer Yetzirah 2:4')).toBe('https://www.sefaria.org/Sefer_Yetzirah_2%3A4');
	});
});
