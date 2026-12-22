#!/usr/bin/env node
// Is the whole book in the course, word for word, and what in it may have aged?
//
//   npm run book:check -- <course> [folder that holds the books' repositories] [--dates]
//
// Counts every word of every page a lesson was made from against that lesson, lists the book's pages no
// lesson uses, and runs the course checker. --dates prints the sentences that tie a fact to a moment
// ("as of 2024", "currently", "pending"): the owner checks those; the text is not changed.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { readCourseDir } from '#lib/server/courses.ts';
import katex from 'katex';
import { openBook, textOf, type Page } from './source.ts';

const args = process.argv.slice(2);
const [course, root = 'reference'] = args.filter((a) => !a.startsWith('--'));
if (!course) {
	console.error('Usage: npm run book:check -- <course> [folder with the books] [--dates]');
	process.exit(2);
}
const open = openBook(course, root);
const { dir, book, outline, read, pagesOf } = open;

/** The words of a text, without the marks of either format. */
function words(md: string): Map<string, number> {
	const bare = md
		.replace(/\{%.*?%\}/g, (m) => ` ${[...m.matchAll(/title="([^"]*)"/g)].map((t) => t[1]).join(' ')} `)
		.replace(/^(?:!!!|\?\?\?\+?)\s+\w+/gm, ' ')
		.replace(/^:::\s*[a-z]+/gm, ' ')
		.replace(/\]\((?:[^()\s]|\([^)]*\))+\)/g, ']')
		.replace(/\{#[^}]*\}/g, ' ')
		.replace(/<\/?(?:details|summary)>/g, ' ')
		.replace(/^\s*```mermaid[\s\S]*?^\s*```/gm, ' ')
		.replace(/^!\[[^\]]*\]\(img\/.*$/gm, ' ')
		.replace(/^\s*```[\w+-]*/gm, ' ')
		.replace(/^\*\*(?:Next|Begin|Let['’]s begin|Previous)\b.*$/gm, ' ')
		.replace(/\*\*(?:Question\s+)?(\d+)[.:]/g, ' $1 ');
	const count = new Map<string, number>();
	for (const w of bare.match(/[\p{L}\p{N}€₪%§][\p{L}\p{N}€₪%§.,'’]*/gu) ?? []) {
		const k = w.replace(/[.,'’]+$/, '');
		if (k) count.set(k, (count.get(k) ?? 0) + 1);
	}
	return count;
}

/**
 * What a lesson should hold. A page taken in all its sections is read here whole, not section by section:
 * whatever a wrong cut would lose has to show.
 */
function sourceOf(n: number, pages: Page[]): string {
	const whole = new Set((book.lessons[n].pages ?? []).flatMap((p) => (typeof p === 'string' && p.endsWith('#*') ? [normalize(p.slice(0, -2))] : [])));
	pages.forEach((p) => used.add(p.file));
	return [...[...whole].map((f) => open.text(f).replace(/^\s*#\s+.+\n/, '')), ...pages.filter((p) => !whole.has(p.file)).map((p) => textOf(open, p))].join('\n\n');
}

const used = new Set<string>();
const files = readdirSync(join(dir, 'lessons')).filter((f) => f.endsWith('.md'));
let [all, gone] = [0, 0];
for (const l of outline.lessons) {
	const pages = pagesOf.get(l.n);
	const file = files.find((f) => f.startsWith(`${String(l.n).padStart(2, '0')}-`));
	if (!pages || !file) continue;
	const have = words(readFileSync(join(dir, 'lessons', file), 'utf8').split('\n---\n').slice(1).join('\n---\n').split('\n::: ship ')[0]);
	const missing: string[] = [];
	for (const [w, n] of words(sourceOf(l.n, pages))) {
		all += n;
		const lack = n - (have.get(w) ?? 0);
		if (lack > 0) missing.push(...Array<string>(lack).fill(w));
	}
	gone += missing.length;
	if (missing.length) console.log(`${file}: ${missing.length} words are not in the lesson: ${missing.slice(0, 14).join(' ')}${missing.length > 14 ? ' ...' : ''}`);
}
console.log(`${all} words in the book's pages, ${gone} missing.${gone ? ' "Think About It" is a label the app writes in its own way; anything else is worth a look.' : ''}`);

const from = join(root, book.source);
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.md') ? [normalize(relative(from, join(d, e.name)))] : []));
const unused = walk(from).filter((f) => !used.has(f) && f !== book.contents);
if (unused.length) console.log(`Pages of the book in no lesson: ${unused.join(', ')}`);

const { problems, lessons } = readCourseDir(course);
problems.forEach((p) => console.log(`${p.file}:${p.line || 1}  ${p.message}`));
console.log(`${lessons.length} lessons, ${problems.length} problems.`);

// Every formula must read as TeX.
if (book.math)
	for (const l of lessons)
		for (const b of l.blocks)
			for (const [tex, display] of b.kind === 'code' ? (b.lang === 'math' ? [[b.md, true] as const] : []) : [...b.md.matchAll(/\\\((.+?)\\\)/g)].map((m) => [m[1], false] as const).concat([...b.md.matchAll(/```math\n([\s\S]*?)\n\s*```/g)].map((m) => [m[1], true] as const)))
				try {
					katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: false });
					if (/(?:\b[a-z]{3,}\b[ ,]+){3}/i.test(tex.replace(/\\(?:text|mathrm|operatorname)\{[^}]*\}|\\[a-z]+/gi, ' '))) console.log(`${l.id} #${b.id}: this looks like a sentence between two dollar signs: ${tex.slice(0, 80)}`);
				} catch (e) {
					console.log(`${l.id} #${b.id}: ${(e as Error).message.slice(0, 160)}`);
				}

const aged = [...used].flatMap((f) =>
	read(f)
		.split('\n')
		.flatMap((l, i) => (/\b(?:as of (?:\w+ )?20\d\d|(?:early|mid|late)[- ]20\d\d|20\d\d annualized|currently|to date|pending|not yet|proposed rule|has yet to)\b/i.test(l) ? [`${f}:${i + 1}  ${l.trim().slice(0, 170)}`] : []))
);
if (args.includes('--dates')) aged.forEach((a) => console.log(a));
else if (aged.length) console.log(`${aged.length} lines tie a fact to a moment. --dates lists them.`);
if (problems.length || !existsSync(dirname(dir))) process.exit(1);
