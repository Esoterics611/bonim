// The words of a message, read once into parts the page draws: plain text, code blocks
// between ``` lines, `inline code`, and links. A link to our own address (a paragraph, a
// question, a card) opens the thing itself here; any other opens elsewhere, never with our
// address behind it.

export type Part =
	| { kind: 'text'; text: string }
	| { kind: 'code'; text: string }
	| { kind: 'block'; text: string; lang: string }
	| { kind: 'link'; href: string; text: string; own: boolean };

const FENCE = /```([A-Za-z0-9+#-]{0,20})\n?([\s\S]*?)```/g;
const INLINE = /(`[^`\n]+`|https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;

export function parseTalk(body: string, origin: string): Part[] {
	const parts: Part[] = [];
	let last = 0;
	for (const m of body.matchAll(FENCE)) {
		inline(body.slice(last, m.index), origin, parts);
		parts.push({ kind: 'block', lang: m[1], text: m[2].replace(/\n$/, '') });
		last = m.index! + m[0].length;
	}
	inline(body.slice(last), origin, parts);
	return parts;
}

function inline(text: string, origin: string, parts: Part[]) {
	let last = 0;
	for (const m of text.matchAll(INLINE)) {
		if (m.index! > last) parts.push({ kind: 'text', text: text.slice(last, m.index) });
		const s = m[0];
		if (s.startsWith('`')) parts.push({ kind: 'code', text: s.slice(1, -1) });
		else {
			const own = s.startsWith(`${origin}/`);
			parts.push({ kind: 'link', href: own ? s.slice(origin.length) : s, text: s, own });
		}
		last = m.index! + s.length;
	}
	if (last < text.length) parts.push({ kind: 'text', text: text.slice(last) });
}

/** What a link to our own address points at, for its label. */
export function ownTarget(href: string): { lesson: string; block: string; question: string } | null {
	const u = new URL(href, 'https://x.invalid');
	const m = /^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(u.pathname);
	if (!m) return null;
	return { lesson: `${m[1]}/${m[2]}`, block: u.hash.startsWith('#b-') ? u.hash.slice(3) : '', question: u.searchParams.get('q') ?? '' };
}
