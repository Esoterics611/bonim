import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';
import { compareLocales, lessonShape, parseLesson, planPublish, type ParseOptions } from './lesson.ts';
import type { Lesson } from './types.ts';

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

function source(body: string, front: Record<string, string> = {}): string {
	const fm = {
		id: 'branches',
		course: 'build-with-ai',
		n: '4',
		week: '2',
		title: 'Branches and pull requests',
		locale: 'en',
		minutes: '25',
		status: 'draft',
		home: 'What happens if two people change the same line?',
		...front
	};
	const head = Object.entries(fm)
		.map(([k, v]) => `${k}: ${v}`)
		.join('\n');
	return `---\n${head}\n---\n\n${body}`;
}

const SHIP = '::: ship {#ship}\nOne pull request.\n:::\n\n::: explain\n- Why this branch?\n:::\n';
const OK = `${words(400)} {#promise}\n\n${SHIP}`;
const opts: ParseOptions = { imageExists: () => true, parseYaml };

function errors(src: string, o: ParseOptions = opts) {
	const r = parseLesson(src, o);
	if (r.ok) throw new Error('expected the parser to refuse');
	return r.errors;
}

function lesson(src: string, o: ParseOptions = opts): Lesson {
	const r = parseLesson(src, o);
	if (!r.ok) throw new Error(r.errors.map((e) => `${e.line}: ${e.message}`).join('\n'));
	return r.lesson;
}

describe('pages of a book', () => {
	const body = `${words(400)} {#promise}\n\n## 2.1 Statements {#p-one}\n\n### Revenue {#h}\n\n::: warn {#w} Critical Distinction\nGross is not net.\n:::\n\n| a | b |\n|---|---|\n| 1 | 2 |\n{#t}\n\n::: reveal {#r} Full solution\n20 months.\n:::`;
	it('hold headings, call-outs, tables and closed answers', () => {
		const l = lesson(source(`${body}\n\n${SHIP}`));
		expect(l.blocks.filter((b) => ['heading', 'note', 'reveal'].includes(b.kind))).toEqual([
			{ id: 'h', kind: 'heading', level: 3, md: 'Revenue' },
			{ id: 'w', kind: 'note', tone: 'warn', ref: 'Critical Distinction', md: 'Gross is not net.' },
			{ id: 'r', kind: 'reveal', ref: 'Full solution', md: '20 months.' }
		]);
		expect(l.blocks.find((b) => b.id === 't')?.md).toMatch(/^\| a/);
	});
	it('on the shelf have nothing to make', () => {
		expect(lesson(source(body, { shelf: 'true' }))).toMatchObject({ ship: '', explain: [] });
		expect(errors(source(body))[0].message).toMatch(/ship/);
	});
});

describe('a tool in the file', () => {
	const tool = (id: string) => `::: play {#${id} tool=order}\ncards: [א, ב, ג]\nstill: 'א, ואז ב, ואז ג'\n:::\n\n`;
	it('is a block of its own, with its still picture in words', () => {
		const l = lesson(source(`${words(400)} {#promise}\n\n## One {#p-one}\n\n${tool('cards')}${SHIP}`));
		expect(l.blocks.find((b) => b.kind === 'play')).toEqual({ id: 'cards', kind: 'play', md: 'א, ואז ב, ואז ג', play: { tool: 'order', cards: ['א', 'ב', 'ג'], still: 'א, ואז ב, ואז ג' } });
	});
	it('is one in a portion, and its problems come with the line', () => {
		expect(errors(source(`${words(400)} {#promise}\n\n## One {#p-one}\n\n${tool('a')}${tool('b')}${SHIP}`))).toEqual([{ line: 22, message: 'A portion has one tool. Put the second in a portion of its own.' }]);
		expect(errors(source(`${words(400)} {#promise}\n\n::: play {#c tool=order}\ncards: [א, ב, ג]\n:::\n\n${SHIP}`))).toEqual([{ line: 15, message: 'The order tool: still is missing.' }]);
	});
});

describe('parseLesson refuses a broken file and says the line', () => {
	it('a paragraph with no id', () => {
		const e = errors(source(`${words(400)} {#promise}\n\nNo id here.\n\n${SHIP}`));
		expect(e).toEqual([{ line: 15, message: 'This paragraph has no id. End it with {#some-id}.' }]);
	});

	it('a repeated id', () => {
		const e = errors(source(`${words(200)} {#promise}\n\n${words(200)} {#promise}\n\n${SHIP}`));
		expect(e).toEqual([{ line: 15, message: 'The id "promise" is used twice. The first is on line 13.' }]);
	});

	it('an id with capitals or spaces', () => {
		expect(errors(source(`${words(400)} {#Promise}\n\n${SHIP}`))[0].message).toMatch(/small letters/);
	});

	it('no ship block', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n::: explain\n- Why?\n:::\n`));
		expect(e).toEqual([{ line: 0, message: 'The lesson has no ship block.' }]);
	});

	it('two ship blocks', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n::: ship {#a}\nOne.\n:::\n\n${SHIP}`));
		expect(e.map((x) => x.message)).toContain('A lesson has one ship block. The first is on line 15.');
	});

	it('a missing picture', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n![A terminal with one line](img/term.png) {#term}\n\n${SHIP}`), {
			imageExists: () => false,
			parseYaml
		});
		expect(e).toEqual([{ line: 15, message: 'The picture img/term.png is not in lessons/img/.' }]);
	});

	it('a picture with no words that describe it', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n![](img/term.png) {#term}\n\n${SHIP}`));
		expect(e[0].message).toMatch(/describe/);
	});

	it('a guide note on a block that does not exist', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n::: guide {on=nowhere}\nNote.\n:::\n\n${SHIP}`));
		expect(e).toEqual([{ line: 15, message: 'This guide note is on "nowhere", which is not a block in this lesson.' }]);
	});

	it('a block that is never closed', () => {
		const e = errors(source(`${words(400)} {#promise}\n\n::: show {#walk}\nStep one.\n`));
		expect(e.map((x) => x.message)).toContain('This ::: show block is never closed with :::.');
	});

	it('a script, an unknown tag or a javascript link', () => {
		for (const bad of ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '[x](javascript:alert(1))', '<a href="/">x</a>']) {
			const e = errors(source(`${words(400)} ${bad} {#promise}\n\n${SHIP}`));
			expect(e[0].line).toBe(13);
		}
	});

	it('front matter that is missing or wrong', () => {
		expect(errors(source(OK, { locale: 'fr' }))[0]).toEqual({ line: 7, message: 'locale must be en or he.' });
		expect(errors('No front matter.')[0]).toEqual({ line: 1, message: 'The file must start with front matter between --- lines.' });
	});

	it('main text under 400 words, and a chapter of a book at any length', () => {
		expect(errors(source(`${words(120)} {#promise}\n\n${SHIP}`))[0].message).toMatch(/120 words/);
		expect(lesson(source(`${words(7000)} {#promise}\n\n${SHIP}`)).blocks).toHaveLength(2);
	});
	it('a heading before any portion, and an answer that does not say what it hides', () => {
		expect(errors(source(`### Early {#early}\n\n${OK}`))[0].message).toMatch(/after the portion/);
		expect(errors(source(`${OK}\n\n::: reveal {#r}\nText.\n:::`))[0].message).toMatch(/what it hides/);
	});
});

describe('parseLesson reads a good file', () => {
	it('every kind of block, in order, with its id', () => {
		const l = lesson(
			source(
				[
					`${words(400)} {#promise}`,
					'::: guide {on=promise}\nBeside the paragraph.\n:::',
					'```bash {#first-branch}\ngit switch -c BON-14\n```',
					'![A branch drawn as a fork](img/fork.png) {#fork}',
					'::: show {#conflict}\nOn the shared screen.\n:::',
					SHIP
				].join('\n\n')
			)
		);
		expect(l.blocks.map((b) => [b.kind, b.id, b.on])).toEqual([
			['text', 'promise', undefined],
			['guide', 'guide-promise', 'promise'],
			['code', 'first-branch', undefined],
			['image', 'fork', undefined],
			['show', 'conflict', undefined],
			['ship', 'ship', undefined]
		]);
		expect(l.blocks[2]).toMatchObject({ lang: 'bash', md: 'git switch -c BON-14' });
		expect(l).toMatchObject({ id: 'branches', n: 4, week: 2, version: 1, ship: 'One pull request.', explain: ['Why this branch?'] });
	});

	it('gives a second note on one block its own id', () => {
		const l = lesson(source(`${words(400)} {#promise}\n\n::: guide {on=promise}\nA.\n:::\n\n::: guide {on=promise}\nB.\n:::\n\n${SHIP}`));
		expect(l.blocks.filter((b) => b.kind === 'guide').map((b) => b.id)).toEqual(['guide-promise', 'guide-promise-2']);
	});

	it('keeps allowed tags and code that looks like a tag', () => {
		const l = lesson(source(`${words(400)} Press <kbd>Enter</kbd>. {#promise}\n\n\`\`\`html {#page}\n<script>ok in code</script>\n\`\`\`\n\n${SHIP}`));
		expect(l.blocks[0].md).toMatch(/<kbd>Enter<\/kbd>/);
	});

	it('the sample lesson', () => {
		const file = readFileSync('courses/build-with-ai/lessons/01-put-your-name-on-the-internet.md', 'utf8');
		const l = lesson(file);
		expect(l.id).toBe('put-your-name-on-the-internet');
		expect(l.blocks.find((b) => b.kind === 'ship')?.id).toBe('ship');
	});
});

describe('compareLocales', () => {
	it('says which ids one language has and the other lacks', () => {
		const en = lesson(source(`${words(200)} {#a}\n\n${words(200)} {#b}\n\n${SHIP}`));
		const he = lesson(source(`${words(200)} {#a}\n\n${words(200)} {#c}\n\n${SHIP}`, { locale: 'he' }));
		expect(compareLocales(en, he)).toEqual(['he lacks "b".', 'he has "c", which en lacks.']);
	});
});

describe('planPublish', () => {
	const v1 = lesson(source(`${words(200)} {#a}\n\n${words(200)} {#b}\n\n${SHIP}`));

	it('starts at version 1', () => {
		expect(planPublish(undefined, v1, []).lesson.version).toBe(1);
	});

	it('keeps the version when nothing changed', () => {
		expect(planPublish(v1, v1, []).changed).toBe(false);
		expect(planPublish(v1, v1, []).lesson.version).toBe(1);
	});

	it('gives an edit a new version and keeps block ids', () => {
		const edited = lesson(source(`${words(200)} changed {#a}\n\n${words(200)} {#b}\n\n${SHIP}`));
		const plan = planPublish({ ...v1, version: 3 }, edited, [{ id: 'q1', blockId: 'a' }]);
		expect(plan).toMatchObject({ changed: true, removed: [], homeless: [] });
		expect(plan.lesson.version).toBe(4);
	});

	it('lists questions left without a home when a block is removed', () => {
		const cut = lesson(source(`${words(400)} {#a}\n\n${SHIP}`));
		const plan = planPublish(v1, cut, [
			{ id: 'q1', blockId: 'a' },
			{ id: 'q2', blockId: 'b' }
		]);
		expect(plan.removed).toEqual(['b']);
		expect(plan.homeless).toEqual([{ id: 'q2', blockId: 'b' }]);
	});
});

describe('portions and questions to discuss (courses/STRUCTURE.md)', () => {
	const PORTIONED = `Why we are here. {#why}\n\n## The first step {#p-one}\n\n${words(400)} {#rule}\n\n::: discuss {#d-one}\nWhat would you change?\n:::\n\n## The second step {#p-two}\n\nMore. {#more}\n\n${SHIP}`;

	it('reads a portion title and a question to discuss as blocks with ids', () => {
		const l = lesson(source(PORTIONED));
		expect(l.blocks.map((b) => `${b.kind}:${b.id}`)).toEqual(['text:why', 'portion:p-one', 'text:rule', 'discuss:d-one', 'portion:p-two', 'text:more', 'ship:ship']);
		expect(l.blocks[1].md).toBe('The first step');
	});

	it('gives the shape: portions, and the ones with nothing to discuss', () => {
		const shape = lessonShape(lesson(source(PORTIONED)));
		expect(shape).toMatchObject({ portions: 2, portionsWithoutDiscuss: ['The second step'], opening: true });
	});

	it('refuses other headings and a portion title without an id', () => {
		expect(errors(source(`### Small {#s}\n\n${OK}`))[0].message).toMatch(/starts with "## "/);
		expect(errors(source(`## No id\n\n${OK}`))[0].message).toMatch(/portion title has no id/);
	});

	it('accepts a lesson written in Hebrew only', () => {
		expect(lesson(source(OK, { locale: 'he', title: 'ענפים' })).locale).toBe('he');
	});
});

describe('a source in a lesson', () => {
	it('keeps its reference and words, apart from the main text', () => {
		const l = lesson(source(`::: source {#sy-2-4} ספר יצירה ב, ד\nעשרים ושתים אותיות יסוד\n:::\n\n${OK}`));
		expect(l.blocks[0]).toMatchObject({ id: 'sy-2-4', kind: 'source', ref: 'ספר יצירה ב, ד', md: 'עשרים ושתים אותיות יסוד' });
	});

	it('needs an id, a reference and words', () => {
		expect(errors(source(`::: source ספר יצירה ב, ד\nמילים\n:::\n\n${OK}`))[0].message).toMatch(/no id/);
		expect(errors(source(`::: source {#s}\nמילים\n:::\n\n${OK}`))[0].message).toMatch(/what it quotes/);
		expect(errors(source(`::: source {#s} תניא א\n:::\n\n${OK}`))[0].message).toMatch(/no words/);
		expect(errors(source(`::: ship {#ship} extra\nx\n:::\n\n${OK}`))[0].message).toMatch(/nothing after/);
	});
});
