// A book in one of the owner's repositories, as a course reads it: its table of contents (GitBook's
// SUMMARY.md, or the nav of mkdocs.yml), which pages make each lesson (courses/<course>/book.yaml),
// and where every page went. Shared by the tools beside this file.

import { readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { parse } from 'yaml';

export type PageRef = string | [string, string];
export interface BookLesson {
	id: string;
	/**
	 * `file.md`; `file.md#Heading` for one section of it; `file.md#*` for each of its sections in turn, when a
	 * chapter is one long page; or [page, a title of our own].
	 */
	pages?: PageRef[];
	/** Instead of `pages`: a chapter's own page, as the table of contents links it. Everything listed under it comes along. */
	chapter?: string;
	/** With `chapter`: pages that come before it, such as the part's overview. */
	before?: PageRef[];
	/** What a member makes, in words, or the number of the chapter's review question that asks for it. */
	ship?: string | number;
	/** Questions about it, in words or by number. */
	explain?: (string | number)[];
	home?: string;
}
export interface Book {
	/** The book's folder, from the folder that holds the repositories. */
	source: string;
	/** The book writes formulas: $x$ in a sentence and $$ around one of its own. */
	math?: boolean;
	/** Its table of contents, for the short titles. */
	contents?: string;
	lessons: Record<string, BookLesson>;
}

export interface Page {
	file: string;
	section?: string;
	title: string;
	id: string;
	/** Sections that follow it on the same portion: a chapter's list of sources is no stop of its own. */
	also?: string[];
}
export interface Listed {
	n: number;
	week: number;
	title: string;
	shelf?: boolean;
}
/** One line of a table of contents: how far in it stands, its words, and the page it opens. */
export interface Entry {
	depth: number;
	title: string;
	file?: string;
}

/** The table of contents, from SUMMARY.md or from mkdocs.yml. */
export function entriesOf(text: string, file: string): Entry[] {
	if (/\.ya?ml$/.test(file)) {
		const nav = (parse(text.slice(text.search(/^nav:/m)).replace(/!!python\/\S+/g, '')) as { nav?: unknown[] }).nav ?? [];
		const out: Entry[] = [];
		const walk = (items: unknown[], depth: number) => {
			for (const it of items) {
				if (typeof it === 'string') out.push({ depth, title: '', file: normalize(it) });
				else for (const [title, v] of Object.entries(it as Record<string, unknown>)) {
					if (typeof v === 'string') out.push({ depth, title, file: normalize(v) });
					else out.push({ depth, title }), walk(v as unknown[], depth + 1);
				}
			}
		};
		walk(nav, 0);
		return out;
	}
	return text.split('\n').flatMap((l): Entry[] => {
		const head = /^##+\s+(.+)$/.exec(l);
		if (head) return [{ depth: 0, title: head[1].trim() }];
		const m = /^(\s*)[*-] \[([^\]]+)\]\(([^)#\s]+\.md)\)/.exec(l);
		return m ? [{ depth: 1 + Math.floor(m[1].length / 2), title: m[2], file: normalize(m[3]) }] : [];
	});
}

export const slug = (s: string) =>
	s.toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
/** A heading's words, with no marks. */
export const plain = (s: string) =>
	s
		.replace(/\$([^$]+)\$/g, (_, t: string) => t.replace(/\\([a-zA-Z]+)/g, (m, w: string) => GREEK[w] ?? m.slice(1)).replace(/[{}\\]/g, ''))
		.replace(/\*+|`/g, '')
		.replace(/\s*\{#?[^}]*\}\s*$/, '')
		.trim();
const GREEK: Record<string, string> = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', kappa: 'κ', lambda: 'λ', mu: 'μ', sigma: 'σ', theta: 'θ', tau: 'τ', rho: 'ρ', Sigma: 'Σ', Delta: 'Δ', Gamma: 'Γ', Theta: 'Θ' };
const LISTED_LAST = /^(?:[\dA-Z]+(?:\.\d+)*\.?\s+)?(?:sources|citations|references)\b/i;

/** The text before a page's first section, by this name. */
export const START = '';

export interface Heading {
	line: number;
	depth: number;
	title: string;
}
/** A page's headings. A line that starts with # inside a code block is a comment, not one of them. */
export function headingsOf(text: string): Heading[] {
	const out: Heading[] = [];
	let fence = '';
	text.split('\n').forEach((l, line) => {
		const mark = /^\s*(`{3,}|~{3,})/.exec(l)?.[1];
		if (mark && (!fence || (mark[0] === fence[0] && mark.length >= fence.length))) fence = fence ? '' : mark;
		else if (!fence) {
			const m = /^(#{1,6})\s+(.+?)\s*$/.exec(l);
			if (m) out.push({ line, depth: m[1].length, title: m[2] });
		}
	});
	return out;
}
/** One section of a page, by its heading's words: up to the next heading as high. */
export function sectionOf(text: string, name: string, file: string): string {
	const lines = text.split('\n');
	const heads = headingsOf(text);
	if (name === START) return lines.slice(0, heads.find((h) => h.depth === 2)?.line).join('\n').replace(/^\s*#\s+.+\n/, '');
	const at = heads.find((h) => h.depth <= 3 && h.title === name) ?? heads.find((h) => h.depth <= 3 && h.title.startsWith(name));
	if (!at) throw new Error(`${file} has no section "${name}".`);
	return lines.slice(at.line + 1, heads.find((h) => h.line > at.line && h.depth <= at.depth)?.line).join('\n');
}

/** A numbered question in bold, as a list of review questions writes it: **3. Its title** or **3.** and its words. */
export const ASKED = /^\*\*(?:Question\s+)?(\d+)[.:]\s*([^*]*)\*\*[ \t]*(.*)$/;
/** The questions of a review page, by number, in the book's words. */
export function questionsOf(text: string): Map<number, { title: string; text: string }> {
	const all = new Map<number, { title: string; text: string }>();
	let now: { title: string; text: string } | undefined;
	for (const l of text.split('\n')) {
		const m = ASKED.exec(l);
		if (m) all.set(Number(m[1]), (now = { title: m[2].trim(), text: m[3] }));
		else if (/^#{1,6} |^\s*---+\s*$/.test(l)) now = undefined;
		else if (now) now.text += `\n${l}`;
	}
	for (const q of all.values()) q.text = q.text.trim();
	return all;
}

export interface OpenBook {
	dir: string;
	book: Book;
	outline: { title: unknown; language?: string; lessons: Listed[] };
	/** A page as written, and without what its site adds at the bottom (the way to the pages beside it). */
	read: (file: string) => string;
	text: (file: string) => string;
	pagesOf: Map<number, Page[]>;
	/** Where each page of the book stands in the course, for the book's own links. */
	home: Map<string, string>;
}

export function openBook(course: string, root = 'reference'): OpenBook {
	const dir = join('courses', course);
	const book = parse(readFileSync(join(dir, 'book.yaml'), 'utf8')) as Book;
	const outline = parse(readFileSync(join(dir, 'course.yaml'), 'utf8')) as OpenBook['outline'];
	const from = join(root, book.source);
	const read = (file: string) => readFileSync(join(from, file), 'utf8').replace(/\r\n?/g, '\n');
	const text = (file: string) => read(file).split('<!-- nav-links -->')[0];
	const entries = book.contents ? entriesOf(read(book.contents), book.contents) : [];
	const titles = new Map(entries.filter((e) => e.file && e.title).map((e) => [e.file!, e.title]));

	/** A chapter's pages: its own, then what is listed one step in. */
	const chapterPages = (readme: string): PageRef[] => {
		const at = entries.findIndex((e) => e.file === normalize(readme));
		if (at < 0) throw new Error(`${book.contents} does not list ${readme}.`);
		const end = entries.findIndex((e, i) => i > at && e.depth <= entries[at].depth);
		const n = /Chapter \d+/.exec(entries[at].title)?.[0];
		return [[readme, n ? `${n} Overview` : entries[at].title], ...entries.slice(at + 1, end < 0 ? undefined : end).flatMap((e) => (e.file ? [e.file] : []))];
	};
	/** One long page, as its sections. What stands before the first is a section too, unless it is only a line or two. */
	const sections = (file: string): PageRef[] => {
		const heads = headingsOf(text(file)).flatMap((h) => (h.depth === 2 ? [h.title] : []));
		const start = sectionOf(text(file), START, file).split(/\s+/).filter(Boolean).length;
		return [...(start > 40 || !heads.length ? [[`${file}#`, titles.get(normalize(file)) ?? 'Introduction'] as [string, string]] : []), ...heads.filter((h, i) => !i || !LISTED_LAST.test(h)).map((h): PageRef => [`${file}#${h}`, plain(h)])];
	};

	const pagesOf = new Map<number, Page[]>();
	const home = new Map<string, string>();
	for (const [n, l] of Object.entries(book.lessons)) {
		const used = new Set<string>();
		const whole = new Set((l.pages ?? []).flatMap((p) => (typeof p === 'string' && p.endsWith('#*') ? [normalize(p.slice(0, -2))] : [])));
		const refs = (l.pages ?? [...(l.before ?? []), ...chapterPages(l.chapter!)]).flatMap((p) => (typeof p === 'string' && p.endsWith('#*') ? sections(p.slice(0, -2)) : [p]));
		const pages = refs.map((p): Page => {
			const [path, own] = Array.isArray(p) ? p : [p];
			const cut = path.indexOf('#');
			const [file, section] = cut < 0 ? [path, undefined] : [path.slice(0, cut), path.slice(cut + 1)];
			const title = own ?? section ?? titles.get(normalize(file)) ?? /^#\s+(.+)$/m.exec(read(file))?.[1] ?? file;
			let id = slug(title);
			for (let i = 2; used.has(id); i++) id = `${slug(title)}-${i}`;
			used.add(id);
			return { file: normalize(file), section, title, id };
		});
		for (const file of whole) {
			const also = headingsOf(text(file)).flatMap((h) => (h.depth === 2 ? [h.title] : [])).filter((h, i) => i && LISTED_LAST.test(h));
			const last = pages.filter((p) => p.file === file).at(-1);
			if (last && also.length) last.also = also;
		}
		pagesOf.set(Number(n), pages);
		const onShelf = outline.lessons.find((x) => x.n === Number(n))?.shelf;
		for (const p of pages) {
			const to = onShelf ? `/learn/${course}/${l.id}#b-${p.id}` : `/path/${course}/${l.id}/${p.id}`;
			// A link to a heading leads to the section that holds it, by the name MkDocs gives it.
			for (const h of headingsOf(p.section === undefined ? text(p.file) : `## ${p.section}\n${sectionOf(text(p.file), p.section, p.file)}`)) {
				const name = h.title.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[-\s]+/g, '-');
				if (!home.has(`${p.file}#${name}`)) home.set(`${p.file}#${name}`, to);
			}
			home.set(p.section === undefined ? p.file : `${p.file}#${p.section}`, to);
			if (p.section !== undefined && !home.has(p.file)) home.set(p.file, to);
		}
	}
	return { dir, book, outline, read, text, pagesOf, home };
}

/** The page's own text: whole, or one section with what follows it. */
export const textOf = (b: OpenBook, p: Page): string =>
	p.section === undefined ? b.text(p.file).replace(/^\s*#\s+.+\n/, '') : [sectionOf(b.text(p.file), p.section, p.file), ...(p.also ?? []).map((h) => `### ${h}\n\n${sectionOf(b.text(p.file), h, p.file)}`)].join('\n\n');
