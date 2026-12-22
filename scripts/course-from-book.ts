#!/usr/bin/env node
// Lays a book's own text out as a course: every section a portion, every paragraph, table and
// example a block people can talk about. It changes the layout, never the words.
//
//   node scripts/course-from-book.ts <course> [folder that holds the books' repositories]
//
// Reads courses/<course>/book.yaml (which pages make each lesson, and what a member makes) and the
// book's Markdown (GitBook or MkDocs), and writes courses/<course>/lessons/NN-name.md. Run it before
// publishing. Afterwards the lesson files are the source: running it again could move ids, and
// questions and notes hang on them.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { parse, stringify } from 'yaml';
import { MAIN_WORDS } from '#lib/domain/lesson.ts';

interface BookLesson {
	id: string;
	/** `file.md`, `file.md#Heading` for one section of it, or [page, a title of our own]. */
	pages: (string | [string, string])[];
	ship?: string;
	explain?: string[];
	home?: string;
}
interface Book {
	/** The book's folder, from the folder that holds the repositories. */
	source: string;
	/** Its table of contents, for the short titles. */
	contents?: string;
	lessons: Record<string, BookLesson>;
}

const [course, root = 'reference'] = process.argv.slice(2);
if (!course) {
	console.error('Usage: node scripts/course-from-book.ts <course> [folder with the books]');
	process.exit(2);
}
const dir = join('courses', course);
const book = parse(readFileSync(join(dir, 'book.yaml'), 'utf8')) as Book;
const outline = parse(readFileSync(join(dir, 'course.yaml'), 'utf8')) as { lessons: { n: number; week: number; title: string; shelf?: boolean }[] };
const from = join(root, book.source);
const read = (file: string) => readFileSync(join(from, file), 'utf8').replace(/\r\n?/g, '\n');

const slug = (s: string) =>
	s.toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

// The short titles, from the table of contents.
const titles = new Map<string, string>();
if (book.contents) for (const m of read(book.contents).matchAll(/\[([^\]]+)\]\(([^)#\s]+\.md)\)/g)) titles.set(normalize(m[2]), m[1]);

// ── Where every page of the book went, so its links lead there ───────

interface Page {
	file: string;
	section?: string;
	title: string;
	id: string;
}
const pagesOf = new Map<number, Page[]>();
const home = new Map<string, string>();
for (const [n, l] of Object.entries(book.lessons)) {
	const used = new Set<string>();
	const pages = l.pages.map((p): Page => {
		const [path, own] = Array.isArray(p) ? p : [p];
		const [file, section] = path.split('#');
		const title = own ?? section ?? titles.get(normalize(file)) ?? /^#\s+(.+)$/m.exec(read(file))?.[1] ?? file;
		let id = slug(title);
		for (let i = 2; used.has(id); i++) id = `${slug(title)}-${i}`;
		used.add(id);
		return { file: normalize(file), section, title, id };
	});
	pagesOf.set(Number(n), pages);
	const onShelf = outline.lessons.find((x) => x.n === Number(n))?.shelf;
	for (const p of pages) {
		const key = p.section ? `${p.file}#${p.section}` : p.file;
		const to = onShelf ? `/learn/${course}/${l.id}#b-${p.id}` : `/path/${course}/${l.id}/${p.id}`;
		home.set(key, to);
		if (p.section && !home.has(p.file)) home.set(p.file, to);
	}
}
const lost = new Set<string>();
function relink(md: string, file: string): string {
	return md.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, words: string, href: string) => {
		if (/^[a-z]+:/i.test(href)) return all;
		const to = home.get(normalize(join(dirname(file), href.split('#')[0])));
		if (to) return `[${words}](${to})`;
		lost.add(`${file}: ${href}`);
		return words;
	});
}

/** Lines that are each a sum (`a × b = c`) stand one under the other, as the book's page shows them. */
const sums = (md: string) => md.replace(/(?:^`[^`\n]+`[ \t]*(?:\n|$))+/gm, (run) => `\n\`\`\`text\n${run.trim().split('\n').map((l) => l.trim().slice(1, -1)).join('\n')}\n\`\`\`\n\n`).replace(/\n{3,}/g, '\n\n').trim();

// ── One page of the book, to blocks ──────────────────────────────────

const unsolved: string[] = [];
const TONE: Record<string, string> = { info: 'note', success: 'key', warning: 'note', danger: 'warn' };
const isItem = (l: string) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(l);
const isTable = (l: string) => /^\s*\|/.test(l);
/** Where the answer starts, in a question whose answer is written under it. */
const ANSWER = /^\*\*(?:Expected answer|Expected answer structure|Solution|Solution framework|Solution approach|Answer|Evaluation criteria|Your protocol should specify)\b[^*]*\*\*/i;

function sectionOf(text: string, name: string, file: string): string {
	const lines = text.split('\n');
	const at = lines.findIndex((l) => /^#{1,3} /.test(l) && l.replace(/^#+\s+/, '').trim().startsWith(name));
	if (at < 0) throw new Error(`${file} has no section "${name}".`);
	const depth = /^#+/.exec(lines[at])![0].length;
	const end = lines.findIndex((l, i) => i > at && /^#+ /.test(l) && /^#+/.exec(l)![0].length <= depth);
	return lines.slice(at + 1, end < 0 ? undefined : end).join('\n');
}

function layOut(p: Page, prefix: string): string[] {
	let text = read(p.file);
	text = p.section ? sectionOf(text, p.section, p.file) : text.replace(/^\s*#\s+.+\n/, '');
	const out: string[] = [`## ${p.title} {#${p.id}}`];
	let k = 0;
	const id = () => `${prefix}-${++k}`;
	// Headings start at ### inside a portion, whatever the page used.
	const depths = [...text.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^(#{2,6}) /gm)].map((m) => m[1].length);
	const top = depths.length ? Math.min(...depths) : 2;
	const heading = (depth: number, title: string) => out.push(`${depth <= top ? '###' : '####'} ${title.replace(/\*\*/g, '').trim()} {#${id()}}`);
	const fence = (kind: string, title: string, body: string) => {
		const t = title.replace(/\*\*/g, '').trim();
		out.push(`::: ${kind} {#${id()}}${t ? ` ${t}` : ''}\n${sums(relink(body.trim(), p.file))}\n:::`);
	};

	const lines = text.split('\n');
	let i = 0;
	/** Lines up to a closing mark, which is passed. */
	const until = (close: RegExp) => {
		const start = i;
		while (i < lines.length && !close.test(lines[i])) i++;
		return lines.slice(start, i++).join('\n');
	};
	while (i < lines.length) {
		const line = lines[i];
		if (!line.trim() || /^\s*---+\s*$/.test(line) || /^\{% (?:end)?tabs %\}|^\{% endtab %\}/.test(line.trim())) {
			i++;
			continue;
		}
		// The book's own way from page to page: the path does that here.
		if (/^\*\*(?:Next|Begin|Let['’]s begin|Previous)\b/.test(line)) {
			i++;
			continue;
		}
		const tab = /^\{% tab title="([^"]*)" %\}/.exec(line.trim());
		if (tab) {
			out.push(`#### ${tab[1]} {#${id()}}`);
			i++;
			continue;
		}
		const hint = /^\{% hint style="(\w+)" %\}/.exec(line.trim());
		if (hint) {
			i++;
			const body = until(/^\{% endhint %\}/).trim();
			const lead = /^\*\*([^*\n]{2,110}?)(:?)\*\*(:?)[ \t]*(\n|[^\n]*)/.exec(body);
			// A bold start is a title when it stands alone or ends with a colon.
			const titled = lead && (lead[2] || lead[3] || !lead[4].trim());
			const title = titled ? lead[1] : '';
			const rest = titled ? body.slice(lead[0].length - lead[4].length).trim() : body;
			if (/^think about it$/i.test(title)) fence('discuss', '', rest);
			else if (!rest) fence(TONE[hint[1]] ?? 'note', '', body);
			else fence(TONE[hint[1]] ?? 'note', title, rest);
			continue;
		}
		if (/^<details>/.test(line.trim())) {
			i++;
			const body = until(/^<\/details>/);
			const title = /<summary>([\s\S]*?)<\/summary>/.exec(body)?.[1] ?? 'Answer';
			fence('reveal', title, body.replace(/<summary>[\s\S]*?<\/summary>/, ''));
			continue;
		}
		const code = /^(\s*)```([\w+-]*)\s*$/.exec(line);
		if (code) {
			i++;
			const body = until(new RegExp(`^${code[1]}\`\`\`\\s*$`));
			out.push(`\`\`\`${code[2] || 'text'} {#${id()}}\n${body}\n\`\`\``);
			continue;
		}
		const head = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
		if (head) {
			i++;
			heading(head[1].length, head[2]);
			// A review question: what is asked is for the pair, and its answer stays closed.
			if (/^Question \d+/.test(head[2])) {
				const asked: string[] = [];
				while (i < lines.length && !/^#{1,6} |^<details>|^\s*---+\s*$/.test(lines[i]) && !ANSWER.test(lines[i])) asked.push(lines[i++]);
				fence('discuss', '', asked.join('\n'));
				if (ANSWER.test(lines[i] ?? '')) {
					const answer: string[] = [];
					let inCode = false;
					while (i < lines.length && (inCode || !/^#{1,3} |^\s*---+\s*$/.test(lines[i]))) {
						if (/^\s*```/.test(lines[i])) inCode = !inCode;
						answer.push(lines[i++]);
					}
					const name = /^\*\*([^*]+?):?\*\*:?/.exec(answer[0]);
					fence('reveal', name?.[1] ?? 'Answer', [answer[0].slice(name?.[0].length ?? 0), ...answer.slice(1)].join('\n'));
				} else if (!/^<details>/.test(lines[i] ?? '')) unsolved.push(`${p.file}: ${head[2]}`);
			}
			continue;
		}
		if (isTable(line)) {
			const start = i;
			while (i < lines.length && isTable(lines[i])) i++;
			out.push(`${relink(lines.slice(start, i).join('\n'), p.file)}\n{#${id()}}`);
			continue;
		}
		// A paragraph or a list. A line that leads into a list stays with it, and a list stays whole.
		const start = i;
		const special = (l: string) => /^#{1,6} |^\{% |^<\/?details>|^```|^\s*---+\s*$/.test(l) || isTable(l);
		while (i < lines.length && lines[i].trim() && !special(lines[i])) i++;
		let end = i;
		const next = () => {
			let j = i;
			while (j < lines.length && !lines[j].trim()) j++;
			return j;
		};
		let list = lines.slice(start, i).some(isItem);
		for (let j = next(); j < lines.length; j = next()) {
			const more = list ? isItem(lines[j]) || /^\s{2,}\S/.test(lines[j]) : isItem(lines[j]) && /:\**\s*$/.test(lines[end - 1]);
			if (!more || special(lines[j])) break;
			list = true;
			i = j;
			while (i < lines.length && lines[i].trim() && !special(lines[i])) i++;
			end = i;
		}
		const body = lines.slice(start, end).filter((l) => l.trim()).map((l) => l.replace(/^(\s*[-*+]) \[[ xX]\] /, '$1 ')).join('\n');
		const alone = /^\*\*([^*\n]{2,90}?)\*\*$/.exec(body);
		if (alone && !/[.:?!]$/.test(alone[1])) out.push(`#### ${alone[1]} {#${id()}}`);
		// A sum on a line of its own stands on its own.
		else if (/^(?:`[^`\n]+`\s*)+$/.test(body)) out.push(sums(body).replace('```text', () => `\`\`\`text {#${id()}}`));
		else out.push(`${relink(body, p.file)}${list ? '\n' : ' '}{#${id()}}`);
	}
	return out;
}

// ── The lessons ──────────────────────────────────────────────────────

mkdirSync(join(dir, 'lessons'), { recursive: true });
let total = 0;
for (const listed of outline.lessons) {
	const l = book.lessons[listed.n];
	if (!l) continue;
	const pages = pagesOf.get(listed.n)!;
	const body = pages.flatMap((p, i) => layOut(p, `s${i + 1}`));
	const words = body.join(' ').split(/\s+/).length;
	total += words;
	const front = {
		id: l.id, course, n: listed.n, week: listed.week, title: listed.title, locale: 'en',
		minutes: Math.max(5, Math.round(words / 200)), status: 'draft',
		...(l.home ? { home: l.home } : {}), ...(listed.shelf ? { shelf: true } : {}),
		sources: [...new Set(pages.map((p) => `${book.source}/${p.file}`))]
	};
	const work = listed.shelf ? [] : [`::: ship {#ship}\n${(l.ship ?? '').trim()}\n:::`, `::: explain\n${(l.explain ?? []).map((q) => `- ${q}`).join('\n')}\n:::`];
	const file = join(dir, 'lessons', `${String(listed.n).padStart(2, '0')}-${l.id}.md`);
	writeFileSync(file, `---\n${stringify(front, { lineWidth: 0 })}---\n\n${[...body, ...work].join('\n\n')}\n`);
	console.log(`${file}  ${pages.length} portions, ${words} words${words < MAIN_WORDS.min ? '  (short)' : ''}`);
}
console.log(`${total} words in all.`);
if (lost.size) console.log(`Links to pages that are not in the course, left as words:\n  ${[...lost].join('\n  ')}`);
if (unsolved.length) console.log(`Questions with no answer in the book:\n  ${unsolved.join('\n  ')}`);
