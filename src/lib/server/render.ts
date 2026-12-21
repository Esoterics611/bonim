// Lesson blocks to HTML, on the server, so the text arrives in the first answer.
// Lesson files are untrusted (courses/STRUCTURE.md): course:check already refused other tags,
// scripts and odd links, and this renderer refuses them again rather than trust that.

import { Marked, type Tokens } from 'marked';
import type { Block } from '#lib/domain/types.ts';

const ALLOWED = /^<\/?(kbd|sub|sup|br|mark)\s*\/?>$/i;

export const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function safeHref(href: string): string | null {
	const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(href)?.[1]?.toLowerCase();
	return !scheme || ['http', 'https', 'mailto'].includes(scheme) ? href : null;
}

const marked = new Marked({
	gfm: true,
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
		case 'portion':
			return `<h2>${marked.parseInline(block.md, { async: false })}</h2>`;
		default:
			return renderMarkdown(block.md);
	}
}
