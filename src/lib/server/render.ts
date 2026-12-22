// Lesson blocks to HTML, on the server, so the text arrives in the first answer.
// Lesson files are untrusted (courses/STRUCTURE.md): course:check already refused other tags,
// scripts and odd links, and this renderer refuses them again rather than trust that.

import katex from 'katex';
import { Marked, type Tokens } from 'marked';
import { libraryUrl } from '#lib/domain/sources.ts';
import type { Block } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';

/** A cell that is a figure: a number with its sign, currency, unit or range; or nothing. */
const FIGURE = /^\**[~≈<>+\-−–—(]*\s*(?:[$€₪£]\s*)?(?:\d[\d,.]*\s*(?:[%xX×]|[KMBT]n?\b|bps)?\+?\)?(?:\s*(?:-|–|—|to)\s*[$€₪£]?\d[\d,.]*\s*(?:[%xX×]|[KMBT]n?\b)?\+?)?)?\**$/;
const ALLOWED = /^<\/?(kbd|sub|sup|br|mark)\s*\/?>$/i;

export const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function safeHref(href: string): string | null {
	const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(href)?.[1]?.toLowerCase();
	return !scheme || ['http', 'https', 'mailto'].includes(scheme) ? href : null;
}

/** A source: what it quotes on top, a way to the whole page, the words in the reading font. */
function sourceHtml(ref: string, inner: string): string {
	return `<figure class="source"><figcaption><cite dir="auto">${escapeHtml(ref)}</cite><a class="library" href="${escapeHtml(libraryUrl(ref))}" rel="noopener noreferrer" target="_blank">${escapeHtml(translate('he', 'source.library'))}</a></figcaption><blockquote dir="auto">${inner}</blockquote></figure>`;
}

/**
 * A formula in TeX, as MathML: the browser draws it with no script, font or style of its own, and a
 * screen reader reads it. One that cannot be read shows its source. Links and markup in TeX stay off.
 */
export function mathHtml(tex: string, display: boolean): string {
	const html = katex.renderToString(tex, { output: 'mathml', displayMode: display, throwOnError: false, trust: false, strict: false, maxExpand: 500, maxSize: 20 });
	return display ? `<div class="math" dir="ltr" tabindex="0">${html}</div>` : `<span class="math-in" dir="ltr">${html}</span>`;
}
/**
 * Formulas in sentences, \( x \), stand aside while Markdown is read: a star or a line inside one is not
 * the start of bold. Code is left as it is.
 */
function withMath(md: string, render: (md: string) => string): string {
	const kept: string[] = [];
	const bare = md.replace(/(^[ \t]*```[\s\S]*?^[ \t]*```|`[^`\n]*`)|\\\((.+?)\\\)/gm, (all, code: string | undefined, tex: string) => (code ? all : `\uE000${kept.push(mathHtml(tex, false)) - 1}\uE001`));
	return render(bare).replace(/\uE000(\d+)\uE001/g, (_, i: string) => kept[Number(i)] ?? '');
}

const marked = new Marked({
	gfm: true,
	// In a written piece, ::: source <what it quotes> ... ::: is drawn like a lesson's source.
	extensions: [
		{
			name: 'source',
			level: 'block',
			start: (src: string) => /^:::\s*(?:source|מקור)/m.exec(src)?.index,
			tokenizer(src: string) {
				const m = /^:::\s*(?:source|מקור)(?:\s*\{#[^}]*\})?\s+([^\n]+)\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/.exec(src);
				if (!m) return undefined;
				return { type: 'source', raw: m[0], ref: m[1].trim(), tokens: this.lexer.blockTokens(m[2].trim(), []) };
			},
			renderer(token) {
				return sourceHtml(String(token.ref), this.parser.parse(token.tokens ?? []));
			}
		}
	],
	renderer: {
		html({ text }: Tokens.HTML | Tokens.Tag) {
			return ALLOWED.test(text.trim()) ? text.trim() : escapeHtml(text);
		},
		link({ href, tokens }: Tokens.Link) {
			const inner = this.parser.parseInline(tokens);
			const safe = safeHref(href);
			if (!safe) return inner;
			const outside = /^https?:/i.test(safe);
			return `<a href="${escapeHtml(safe)}"${outside ? ' rel="noopener noreferrer" target="_blank"' : ''}>${inner}</a>`;
		},
		image({ text }: Tokens.Image) {
			// Pictures are blocks of their own; one inside a sentence is shown as its words.
			return escapeHtml(text);
		},
		codespan({ text }: Tokens.Codespan) {
			// Code and file names read left to right, also inside a Hebrew sentence.
			return `<code dir="ltr">${escapeHtml(text)}</code>`;
		},
		table({ header, rows }: Tokens.Table) {
			// A column of figures lines up at its end, and a line in bold from side to side is a total.
			const figures = header.map((_, i) => rows.length > 0 && rows.every((r) => FIGURE.test(r[i].text.trim())) && rows.some((r) => /\d/.test(r[i].text)));
			const cell = (tag: 'th' | 'td', c: Tokens.TableCell, i: number) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}${figures[i] ? ' class="num"' : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
			const total = (r: Tokens.TableCell[]) => r.some((c) => /\d/.test(c.text)) && r.every((c) => !c.text.trim() || /^\*\*[^*]+\*\*$/.test(c.text.trim()));
			// A table with no words in its header (a protocol at a glance) has none to show.
			const head = header.some((c) => c.text.trim()) ? `<thead><tr>${header.map((c, i) => cell('th', c, i)).join('')}</tr></thead>` : '';
			return `<div class="figures" tabindex="0"><table>${head}<tbody>${rows.map((r) => `<tr${total(r) ? ' class="total"' : ''}>${r.map((c, i) => cell('td', c, i)).join('')}</tr>`).join('')}</tbody></table></div>`;
		},
		code({ text, lang }: Tokens.Code) {
			if (lang === 'math') return mathHtml(text, true);
			return `<pre dir="ltr"${lang ? ` data-lang="${escapeHtml(lang)}"` : ''}${wraps(text)}><code>${escapeHtml(text)}</code></pre>`;
		}
	}
});

/** Sentences written in a code block (a prompt, a template) turn at the end of the line. Code and drawings in letters slide instead. */
const wraps = (text: string) => (text.split('\n').some((l) => l.length > 90) && !/[│┌└├─▼►]|^\s*(?:const|let|export|import|function|class|return|def|if|for)\b|[;{]\s*$/m.test(text) ? ' class="words"' : '');

/** Markdown from a lesson to HTML. */
export function renderMarkdown(md: string): string {
	return withMath(md, (m) => marked.parse(m, { async: false }));
}

const inline = (md: string) => withMath(md, (m) => marked.parseInline(m, { async: false }));

/** One block's HTML. Pictures point at the course's picture route, which checks the reader. */
export function renderBlock(block: Block, courseId: string): string {
	switch (block.kind) {
		case 'code':
			if (block.lang === 'math') return mathHtml(block.md, true);
			return `<pre dir="ltr" data-lang="${escapeHtml(block.lang ?? 'text')}"${wraps(block.md)}><code>${escapeHtml(block.md)}</code></pre>`;
		case 'image': {
			const name = (block.src ?? '').replace(/^img\//, '');
			const src = `/learn/${courseId}/img/${encodeURIComponent(name)}`;
			const img = `<img src="${src}" alt="${escapeHtml(block.md)}" loading="lazy" decoding="async">`;
			// A drawing with small words opens on its own, as large as one likes.
			return name.endsWith('.svg') ? `<a class="drawing" href="${src}" target="_blank" rel="noopener">${img}</a>` : img;
		}
		case 'source':
			return sourceHtml(block.ref ?? '', renderMarkdown(block.md));
		case 'portion':
			return `<h2>${inline(block.md)}</h2>`;
		case 'heading': {
			const h = block.level === 4 ? 'h4' : 'h3';
			return `<${h}>${inline(block.md)}</${h}>`;
		}
		case 'note':
			return `<aside class="aside ${block.tone ?? 'note'}">${block.ref ? `<p class="aside-title">${escapeHtml(block.ref)}</p>` : ''}${renderMarkdown(block.md)}</aside>`;
		case 'reveal':
			return `<details class="reveal"><summary>${escapeHtml(block.ref ?? '')}</summary><div>${renderMarkdown(block.md)}</div></details>`;
		default:
			return renderMarkdown(block.md);
	}
}
