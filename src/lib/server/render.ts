// Lesson blocks to HTML, on the server, so the text arrives in the first answer.
// Lesson files are untrusted (courses/STRUCTURE.md): course:check already refused other tags,
// scripts and odd links, and this renderer refuses them again rather than trust that.

import { Marked, type Tokens } from 'marked';
import { libraryUrl } from '#lib/domain/sources.ts';
import type { Block } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';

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
		code({ text, lang }: Tokens.Code) {
			return `<pre dir="ltr"${lang ? ` data-lang="${escapeHtml(lang)}"` : ''}><code>${escapeHtml(text)}</code></pre>`;
		}
	}
});

/** Markdown from a lesson to HTML. */
export function renderMarkdown(md: string): string {
	return marked.parse(md, { async: false });
}

/** One block's HTML. Pictures point at the course's picture route, which checks the reader. */
export function renderBlock(block: Block, courseId: string): string {
	switch (block.kind) {
		case 'code':
			return `<pre dir="ltr" data-lang="${escapeHtml(block.lang ?? 'text')}"><code>${escapeHtml(block.md)}</code></pre>`;
		case 'image': {
			const name = (block.src ?? '').replace(/^img\//, '');
			return `<img src="/learn/${courseId}/img/${encodeURIComponent(name)}" alt="${escapeHtml(block.md)}" loading="lazy" decoding="async">`;
		}
		case 'source':
			return sourceHtml(block.ref ?? '', renderMarkdown(block.md));
		case 'portion':
			return `<h2>${marked.parseInline(block.md, { async: false })}</h2>`;
		default:
			return renderMarkdown(block.md);
	}
}
