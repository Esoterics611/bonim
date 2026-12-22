#!/usr/bin/env node
// Lays a book's own text out as a course: every section a portion, every paragraph, table and
// example a block people can talk about. It changes the layout, never the words.
//
//   npm run book:lay -- <course> [folder that holds the books' repositories]
//
// Reads courses/<course>/course.yaml and book.yaml (start them with `npm run book:new`) and the book's
// Markdown (GitBook or MkDocs), and writes courses/<course>/lessons/NN-name.md. Run it before
// publishing. Afterwards the lesson files are the source: running it again could move ids, and
// questions and notes hang on them. The whole way: .claude/skills/course-from-book/SKILL.md

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { stringify } from 'yaml';
import { MAIN_WORDS } from '#lib/domain/lesson.ts';
import { ASKED, openBook, plain, questionsOf, textOf, type Page } from './source.ts';

const [course, root] = process.argv.slice(2);
if (!course) {
	console.error('Usage: npm run book:lay -- <course> [folder with the books]');
	process.exit(2);
}
const open = openBook(course, root);
const { dir, book, outline, text: bookText, pagesOf, home } = open;

/** Diagrams the book draws from words (Mermaid), kept for `npm run book:draw`. */
const diagrams = join(dir, 'diagrams');
let drawn = 0;
/** What a diagram says, for whoever cannot see it: the words in it, in order. */
const saysOf = (m: string) => {
	const words = [...m.matchAll(/(?:\[+|\(+|\{+)"?([^"[\](){}|]+?)"?(?:\]+|\)+|\}+)/g)].map((x) => x[1].replace(/<br\s*\/?>/g, ' ').replace(/\s+/g, ' ').trim()).filter((w, i, all) => w && all.indexOf(w) === i);
	return `Diagram: ${words.join('; ') || m.trim().split('\n')[0]}`.slice(0, 480);
};
/**
 * Formulas as the lesson page reads them: \\( x \\) in a sentence, a math block for one of its own, and a
 * plain dollar where the book had to escape it. The same rule as the book's own site. Code is left alone.
 */
function inline(s: string, row: boolean): string {
	// In a row of a table a formula stays in its cell. Money is not a formula: "a $1,900 asset, or $2,000".
	const f = row ? /(?<!\\)\$(?!\s)((?:\\.|[^\\$|\n])+?)(?<!\s)\$/g : /(?<!\\)\$(?!\s)((?:\\.|[^\\$\n]|\n(?!\s*\n))+?)(?<!\s)\$/g;
	const kept: string[] = [];
	return s
		.replace(f, (all, tex: string) => (/^\d/.test(tex) && /(?:\s[a-z]{2,}\b){2}/i.test(tex) && !tex.includes('\\') ? all : `\u0001${kept.push(tex.replace(/\n/g, ' ').replace(/\\\*/g, '*')) - 1}\u0001`))
		.replace(/\\\$/g, '$')
		.replace(/\u0001(\d+)\u0001/g, (_, i: string) => `\\(${kept[Number(i)]}\\)`);
}
function maths(text: string): string {
	return text
		.split(/(^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$)/m)
		.map((part, i) =>
			i % 2
				? part
				: part
						.replace(/^([ \t]*)\$\$([\s\S]*?)\$\$[ \t]*$/gm, (_, set: string, tex: string) => `\n${set}\`\`\`math\n${tex.trim().split('\n').map((l) => set + l.trim().replace(/\\\*/g, '*')).join('\n')}\n${set}\`\`\`\n`)
						.split(/(`[^`\n]+`|^[ \t]*```math[\s\S]*?```)/m)
						.map((s, k) => (k % 2 ? s : s.split(/(^[ \t]*\|.*$)/m).map((x, j) => inline(x, j % 2 === 1)).join('')))
						.join('')
		)
		.join('');
}
if (book.math) rmSync(diagrams, { recursive: true, force: true });
const lost = new Set<string>();
function relink(md: string, file: string): string {
	return md.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, words: string, href: string) => {
		if (/^[a-z]+:/i.test(href)) return all;
		const [path, at] = href.split('#');
		const page = path ? normalize(join(dirname(file), path)) : file;
		const to = (at && home.get(`${page}#${at}`)) || home.get(page);
		if (to) return `[${words}](${to})`;
		lost.add(`${file}: ${path || href}`);
		return words;
	});
}

/** Lines that are each a sum (`a × b = c`) stand one under the other, as the book's page shows them. */
const sums = (md: string) => md.replace(/(?:^`[^`\n]+`[ \t]*(?:\n|$))+/gm, (run) => `\n\`\`\`text\n${run.trim().split('\n').map((l) => l.trim().slice(1, -1)).join('\n')}\n\`\`\`\n\n`).replace(/\n{3,}/g, '\n\n').trim();

// ── One page of the book, to blocks ──────────────────────────────────

const unsolved: string[] = [];
const TONE: Record<string, string> = { info: 'note', success: 'key', tip: 'key', warning: 'note', danger: 'warn' };
const isItem = (l: string) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(l);
const isTable = (l: string) => /^\s*\|/.test(l);
/** Where the answer starts, in a question whose answer is written under it. */
const ANSWER = /^\*\*(?:Expected answer|Expected answer structure|Solution|Solution framework|Solution approach|Answer|Evaluation criteria|Your protocol should specify)\b[^*]*\*\*/i;

/** Lines set in by four spaces, set back out. */
const outdent = (ls: string[]) => ls.map((l) => l.replace(/^ {4}|^\t/, '')).join('\n');

function layOut(p: Page, prefix: string, lesson: string): string[] {
	// Addresses in angle brackets, and the few tags that Markdown has a mark for.
	const own = textOf(open, p).replace(/<(https?:\/\/[^>\s]+)>/g, '[$1]($1)').replace(/<\/?(?:em|i)>/g, '*').replace(/<\/?(?:strong|b)>/g, '**');
	const text = book.math ? maths(own) : own;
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
	/** The lines under a box or a tab: blank, or set in. */
	const inside = () => {
		const start = i;
		while (i < lines.length && (!lines[i].trim() || /^(?: {4}|\t)/.test(lines[i]))) i++;
		return outdent(lines.slice(start, i));
	};
	const review = /^review questions/i.test(p.title);
	while (i < lines.length) {
		const line = lines[i];
		// MkDocs: a box with a title, open or closed, and tabs.
		const box = /^(!!!|\?\?\?\+?)\s+(\w+)(?:\s+"(.*)")?\s*$/.exec(line);
		if (box) {
			i++;
			const body = inside();
			const title = box[3] ?? `${box[2][0].toUpperCase()}${box[2].slice(1)}`;
			if (/^think about it$/i.test(title)) fence('discuss', '', body);
			else fence(box[1] === '!!!' ? (TONE[box[2]] ?? 'note') : 'reveal', title, body);
			continue;
		}
		if (/^=== "/.test(line)) {
			const tabs: { label: string; body: string }[] = [];
			while (i < lines.length && (/^=== "/.test(lines[i]) || !lines[i].trim())) {
				const label = /^=== "(.*)"/.exec(lines[i++])?.[1];
				if (label !== undefined) tabs.push({ label, body: inside().trim() });
			}
			// The same tabs over and over are the columns of a table.
			const wide = tabs.findIndex((t, k) => k > 0 && t.label === tabs[0].label);
			if (wide > 1 && tabs.length % wide === 0 && tabs.every((t, k) => t.label === tabs[k % wide].label && !t.body.includes('\n'))) {
				const row = (cells: string[]) => `| ${cells.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`;
				const rows = Array.from({ length: tabs.length / wide }, (_, k) => row(tabs.slice(k * wide, (k + 1) * wide).map((t) => t.body)));
				out.push(`${relink([row(tabs.slice(0, wide).map((t) => t.label)), `|${'---|'.repeat(wide)}`, ...rows].join('\n'), p.file)}\n{#${id()}}`);
			} else for (const t of tabs) out.push(`#### ${t.label} {#${id()}}`, ...t.body.split(/\n{2,}/).map((b) => `${relink(b, p.file)}\n{#${id()}}`));
			continue;
		}
		const asks = review ? ASKED.exec(line) : null;
		if (asks) {
			i++;
			const asked = [asks[3]];
			while (i < lines.length && !ASKED.test(lines[i]) && !/^#{1,6} |^\s*---+\s*$/.test(lines[i])) asked.push(lines[i++]);
			if (asks[2].trim()) heading(top, `${asks[1]}. ${asks[2].trim()}`);
			fence('discuss', '', asks[2].trim() ? asked.join('\n') : `**${asks[1]}.** ${asked.join('\n').trim()}`);
			continue;
		}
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
			if (code[2] === 'mermaid') {
				const name = `${lesson}-${prefix}-${++k}`;
				mkdirSync(diagrams, { recursive: true });
				writeFileSync(join(diagrams, `${name}.mmd`), `${body.trim()}\n`);
				drawn++;
				out.push(`![${saysOf(body)}](img/${name}.svg) {#${prefix}-${k}}`);
				continue;
			}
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
	const body = pages.flatMap((p, i) => layOut(p, `s${i + 1}`, l.id));
	const words = body.join(' ').split(/\s+/).length;
	total += words;
	const front = {
		id: l.id, course, n: listed.n, week: listed.week, title: listed.title, locale: outline.language === 'en' ? 'en' : 'he',
		minutes: Math.max(5, Math.round(words / 200)), status: 'draft', book: true,
		...(l.home ? { home: l.home } : {}), ...(listed.shelf ? { shelf: true } : {}),
		sources: [...new Set(pages.map((p) => `${book.source}/${p.file}`))]
	};
	// What to make and explain, in our words or by the number of the book's own question.
	const review = pages.find((p) => /review questions/i.test(p.title) && p.section === undefined);
	const asked = (n: number) => {
		const q = review && questionsOf(bookText(review.file)).get(n);
		if (!q) throw new Error(`Lesson ${listed.n} has no review question ${n}.`);
		return q;
	};
	const ship = typeof l.ship === 'number' ? `**Review Question ${l.ship}${asked(l.ship).title ? `: ${asked(l.ship).title}` : ''}**\n\n${relink(asked(l.ship).text, review!.file)}` : (l.ship ?? '').trim();
	const explain = (l.explain ?? []).map((q) => (typeof q === 'number' ? relink(asked(q).text, review!.file).replace(/\s*\n\s*/g, ' ') : q));
	const work = listed.shelf ? [] : [`::: ship {#ship}\n${ship}\n:::`, `::: explain\n${explain.map((q) => `- ${q}`).join('\n')}\n:::`];
	const file = join(dir, 'lessons', `${String(listed.n).padStart(2, '0')}-${l.id}${outline.language === 'en' ? '' : '.he'}.md`);
	writeFileSync(file, `---\n${stringify(front, { lineWidth: 0 })}---\n\n${[...body, ...work].join('\n\n')}\n`);
	console.log(`${file}  ${pages.length} portions, ${words} words${words < MAIN_WORDS.min ? '  (short)' : ''}`);
}
console.log(`${total} words in all.${drawn ? ` ${drawn} diagrams: npm run book:draw -- ${course}` : ''}`);
if (lost.size) console.log(`Links to pages that are not in the course, left as words:\n  ${[...lost].join('\n  ')}`);
if (unsolved.length) console.log(`Questions with no answer in the book:\n  ${unsolved.join('\n  ')}`);
