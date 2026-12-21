import { describe, expect, it } from 'vitest';
import { ownTarget, parseTalk } from './text.ts';

const O = 'https://bonim.example';

describe('the words of a message', () => {
	it('plain words stay as they are, new lines and all', () => {
		expect(parseTalk('Hi\nthere', O)).toEqual([{ kind: 'text', text: 'Hi\nthere' }]);
	});

	it('a code block between ``` lines keeps its spacing and its language', () => {
		expect(parseTalk('Look:\n```py\ndef f():\n    return 1\n```\nok', O)).toEqual([
			{ kind: 'text', text: 'Look:\n' },
			{ kind: 'block', lang: 'py', text: 'def f():\n    return 1' },
			{ kind: 'text', text: '\nok' }
		]);
	});

	it('inline `code` is code, and nothing inside a code block becomes a link', () => {
		expect(parseTalk('run `npm test` now', O)).toEqual([
			{ kind: 'text', text: 'run ' },
			{ kind: 'code', text: 'npm test' },
			{ kind: 'text', text: ' now' }
		]);
		expect(parseTalk('```\nhttps://a.example\n```', O)).toEqual([{ kind: 'block', lang: '', text: 'https://a.example' }]);
	});

	it('a link to our own address opens here; any other opens elsewhere', () => {
		expect(parseTalk(`see ${O}/learn/c/l#b-p3.`, O)).toEqual([
			{ kind: 'text', text: 'see ' },
			{ kind: 'link', href: '/learn/c/l#b-p3', text: `${O}/learn/c/l#b-p3`, own: true },
			{ kind: 'text', text: '.' }
		]);
		expect(parseTalk('https://evil.example/x', O)).toEqual([{ kind: 'link', href: 'https://evil.example/x', text: 'https://evil.example/x', own: false }]);
		expect(parseTalk(`${O}.evil.example/x`, O)[0]).toMatchObject({ own: false });
		expect(parseTalk('javascript:alert(1)', O)).toEqual([{ kind: 'text', text: 'javascript:alert(1)' }]);
	});

	it('a link to a paragraph or a question names the lesson, the paragraph and the question', () => {
		expect(ownTarget('/learn/build-with-ai/first-page#b-p3')).toEqual({ lesson: 'build-with-ai/first-page', block: 'p3', question: '' });
		expect(ownTarget('/learn/build-with-ai/first-page?q=abc')).toEqual({ lesson: 'build-with-ai/first-page', block: '', question: 'abc' });
		expect(ownTarget('/hall')).toBeNull();
	});
});
