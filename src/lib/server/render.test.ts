import { describe, expect, it } from 'vitest';
import { renderBlock, renderMarkdown } from './render.ts';

describe('renderMarkdown', () => {
	it('escapes tags that are not on the list, and keeps the ones that are', () => {
		expect(renderMarkdown('Press <kbd>Enter</kbd> <script>alert(1)</script>')).not.toContain('<script>');
		expect(renderMarkdown('Press <kbd>Enter</kbd>')).toContain('<kbd>Enter</kbd>');
		expect(renderMarkdown('<img src=x onerror=alert(1)>')).not.toMatch(/<img/);
	});

	it('drops a link that is not to the web, mail or this site', () => {
		expect(renderMarkdown('[x](javascript:alert(1))')).not.toContain('href');
		expect(renderMarkdown('[docs](https://example.com)')).toContain('rel="noopener noreferrer"');
	});

	it('escapes tags inside inline code', () => {
		const html = renderMarkdown('Try `<img src=x onerror=alert(1)>` now');
		expect(html).not.toMatch(/<img/);
		expect(html).toContain('&lt;img');
	});

	it('sets code left to right inside a Hebrew sentence', () => {
		expect(renderMarkdown('הריצו את `which_row` עכשיו')).toContain('<code dir="ltr">which_row</code>');
	});
});

describe('renderBlock', () => {
	it('escapes code and points pictures at the course route', () => {
		expect(renderBlock({ id: 'c', kind: 'code', lang: 'html', md: '<b>x</b>' }, 'tz')).toContain('&lt;b&gt;x&lt;/b&gt;');
		expect(renderBlock({ id: 'f', kind: 'image', md: 'A "fold"', src: 'img/gates22.svg' }, 'tz')).toBe(
			'<img src="/learn/tz/img/gates22.svg" alt="A &quot;fold&quot;" loading="lazy" decoding="async">'
		);
	});
});

describe('sources in a written piece', () => {
	it('draws ::: מקור as a source card with a link to the whole page', () => {
		const html = renderMarkdown('פתיחה\n\n::: מקור ספר יצירה ב׳:ד׳\nעשרים ושתים\n:::\n\nסוף');
		expect(html).toContain('<figure class="source">');
		expect(html).toContain('<cite dir="auto">ספר יצירה ב׳:ד׳</cite>');
		expect(html).toContain('https://www.sefaria.org/');
		expect(html).toContain('<p>סוף</p>');
	});
});
