#!/usr/bin/env node
// Starts a course from a book: reads its table of contents and drafts the two files a person finishes.
//
//   npm run book:new -- <course> <the book's folder, from the folder with the repositories> [folder with the books]
//   npm run book:new -- market-making meridian-markets/courses/market-making/docs
//
// Writes courses/<course>/course.yaml and book.yaml, and says what the book holds: how long it is,
// whether it has exercises and questions of its own, and marks the page may not draw. What it cannot
// know is marked TODO: who the course is for, what each chapter's work is, how chapters group.
// An existing course is never overwritten.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { entriesOf, plain, slug, type Entry } from './source.ts';

const [course, source, root = 'reference'] = process.argv.slice(2);
if (!course || !source) {
	console.error('Usage: npm run book:new -- <course> <book folder> [folder with the books]');
	process.exit(2);
}
const dir = join('courses', course);
if (existsSync(dir)) {
	console.error(`${dir} is already there.`);
	process.exit(2);
}
const from = join(root, source);
const contents = ['SUMMARY.md', '../SUMMARY.md', 'mkdocs.yml', '../mkdocs.yml'].find((f) => existsSync(join(from, f)));
if (!contents) {
	console.error(`${from} has no SUMMARY.md or mkdocs.yml, there or one folder up.`);
	process.exit(2);
}
const read = (f: string) => readFileSync(join(from, f), 'utf8');
const site = existsSync(join(from, '../mkdocs.yml')) ? read('../mkdocs.yml') : '';
const entries = entriesOf(read(contents), contents).filter((e) => !e.file || existsSync(join(from, e.file)));

// ── What the book holds ──────────────────────────────────────────────

const all = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') ? [] : e.isDirectory() ? all(join(d, e.name)) : e.name.endsWith('.md') ? [join(d, e.name)] : []));
const text = all(from).map((f) => readFileSync(f, 'utf8')).join('\n');
const count = (r: RegExp) => (text.match(r) ?? []).length;
const math = /arithmatex|mathjax|katex/i.test(site) && count(/\$\$/g) > 0;
console.log(`${text.split(/\s+/).length} words in ${all(from).length} pages.`);
console.log(`Tables ${count(/^\s*\|[\s:|-]+\|\s*$/gm)}, code ${count(/^\s*```\w/gm)}, formulas ${math ? Math.floor(count(/\$\$/g) / 2) : 0}, diagrams ${count(/```mermaid/g)}, pictures ${count(/!\[/g)}.`);
const asked = count(/^(?:#{1,4} Question|\*\*(?:Question )?\d+[.:])/gm);
console.log(`Exercises ${count(/^#{1,4} .*(?:Exercise|Assignment|Capstone)/gim)}, review questions ${asked < 10 ? 0 : asked}: ${asked >= 10 ? 'use their numbers for ship and explain' : 'none of its own, so ship and explain are written for the course'}.`);
for (const [what, r] of [['footnotes', /\[\^[^\]]+\]/g], ['HTML tags', /<(?!br|kbd|sub|sup|mark|details|summary|!--)[a-z]+[ >]/g], ['GitBook embeds', /\{% (?!hint|endhint|tabs|endtabs|tab|endtab)/g], ['MkDocs snippets', /^--8<--/gm]] as const) {
	const n = count(r);
	if (n) console.log(`Look first: ${n} ${what}, which the converter does not know.`);
}

// ── The chapters ─────────────────────────────────────────────────────

interface Chapter {
	title: string;
	file: string;
	/** Listed under it, or all on its own page. */
	nested: boolean;
	part?: string;
	before: string[];
}
const aside = /^(?:appendi|glossary|recommended reading|resources|references)/i;
const chapters: Chapter[] = [];
const shelf: string[] = [];
let part: Entry | undefined;
let waiting: string[] = [];
let onShelf = false;
const parts = entries.filter((e) => !e.file && e.depth === 0 && !/getting started|contents/i.test(e.title) && !aside.test(e.title));
const chapterDepth = parts.length ? 1 : Math.min(...entries.filter((e) => e.file).map((e) => e.depth));
entries.forEach((e, i) => {
	if (e.depth < chapterDepth) {
		part = parts.includes(e) ? e : undefined;
		onShelf = aside.test(e.title);
		return;
	}
	if (e.depth > chapterDepth || !e.file) return;
	if (onShelf || aside.test(e.title)) return void shelf.push(e.file);
	const nested = (entries[i + 1]?.depth ?? 0) > e.depth;
	// Home, a charter, a part's overview: they stand before the chapter that follows.
	if (!nested && (/^(?:home|welcome|introduction|overview|part\b.*overview|0\.)/i.test(e.title) || (parts.length > 0 && !/^chapter/i.test(e.title)))) return void waiting.push(e.file);
	chapters.push({ title: plain(e.title.replace(/^(?:Chapter\s+)?\d+[.:]?\s*[·—-]?\s*/i, '')), file: e.file, nested, part: part?.title, before: waiting });
	waiting = [];
});

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const groups = [...new Set(chapters.map((c) => c.part))];
const n = (c: Chapter) => chapters.indexOf(c) + 1;
const workshops = groups[0]
	? groups.map((g) => ({ title: g!.replace(/^Part\s+\w+:\s*/i, ''), lessons: chapters.filter((c) => c.part === g).map(n) }))
	: Array.from({ length: Math.ceil(chapters.length / 3) }, (_, i) => ({ title: `TODO group ${i + 1}`, lessons: chapters.slice(i * 3, i * 3 + 3).map(n) }));
const title = plain(/^site_name:\s*["']?(.+?)["']?\s*$/m.exec(site)?.[1] ?? /^#\s+(.+)$/m.exec(existsSync(join(from, 'index.md')) ? read('index.md') : '')?.[1] ?? course);

mkdirSync(dir, { recursive: true });
writeFileSync(
	join(dir, 'course.yaml'),
	`# From ${source}. The text is the book's own, in its own language. Which pages make each lesson: book.yaml.
id: ${course}
title: ${q(title)}
field: econ # TODO stat, phys, econ, law, code, hist, write
language: en
weeks: ${chapters.length} # one chapter a week
for: TODO who it is for, and what they need to know already
ends_with: TODO what exists at the end that did not exist before
teaches: Read a chapter, take it apart with your partner, and write its piece of work.
face: # what a stranger sees (courses/STRUCTURE.md, "The face of a course"). Without it the course is not on the shelf.
  question: TODO the question the course answers, in Hebrew, up to 60 letters
  about: TODO three sentences, in Hebrew
  hold: TODO what is in hand at the end
  needs: TODO what one needs to know already
  open: TODO the lesson's id / the id of the section anyone may read
  drawing: [line 20 M40 150C110 150 110 96 171 96S232 42 302 42, amber dot 302 42 24] # TODO its own
lessons:
${chapters.map((c) => `  - { n: ${n(c)}, week: ${n(c)}, title: ${q(c.title)}, ship: 'TODO' }`).join('\n')}
${shelf.length ? `  - { n: ${chapters.length + 1}, week: 1, title: Glossary and Appendices, shelf: true }\n` : ''}workshops:
${workshops.map((w, i) => `  - { id: ${slug(w.title)}, title: ${q(w.title)}, makes: TODO, lessons: [${w.lessons.join(', ')}]${i === workshops.length - 1 ? ', kind: lab' : ''} }`).join('\n')}
`
);
writeFileSync(
	join(dir, 'book.yaml'),
	`# Which of the book's pages make each lesson (npm run book:lay). The words are the book's.
# chapter: a page and everything the table of contents lists under it. page.md#*: each section of one long page.
# ship and explain: words, or the numbers of the chapter's own review questions.
source: ${source}
contents: ${contents}
${math ? 'math: true\n' : ''}lessons:
${chapters
	.map((c) => `  ${n(c)}:\n    id: ${slug(c.title).split('-').slice(0, 4).join('-')}\n${c.nested ? `${c.before.length ? `    before: [${c.before.join(', ')}]\n` : ''}    chapter: ${c.file}` : `    pages: [${[...c.before.map((b) => (/^(?:index|README)\.md$/i.test(b) ? `[${b}, About This Course]` : q(b))), q(`${c.file}#*`)].join(', ')}]`}\n    ship: TODO\n    explain: [TODO]`)
	.join('\n')}
${shelf.length ? `  ${chapters.length + 1}:\n    id: shelf\n    pages:\n${shelf.map((s) => `      - ${normalize(s)}`).join('\n')}\n` : ''}`
);
console.log(`\nDrafted ${dir}/course.yaml and book.yaml: ${chapters.length} chapters${groups[0] ? ` in ${groups.length} parts` : ''}, ${shelf.length} pages on the shelf. Finish what is marked TODO, then: npm run book:lay -- ${course}`);
