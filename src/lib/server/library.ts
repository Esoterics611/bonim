// The open library (Sefaria), asked by the server only: the words of a reference such as
// "תניא, ליקוטי אמרים א" or "ספר יצירה ב, ד", in Hebrew, as plain text. Filled into a lesson's
// empty source blocks at the desk (stored with the lesson, so it reads offline) and into a
// member's piece when they add a source. Written defensively: the shape of the answer is read
// field by field, and anything unexpected counts as not found.

import { emptySources, fillSource } from '#lib/domain/sources.ts';

const BASE = (process.env.LIBRARY_URL ?? 'https://www.sefaria.org').replace(/\/$/, '');
const MAX_CHARS = 12_000;

export type LibraryFailure = 'notFound' | 'tooLong' | 'unreachable';
export interface Found {
	/** The library's own Hebrew name for it, which is what the block then says. */
	ref: string;
	/** Paragraphs, one per segment, without tags. */
	words: string;
}

const cache = new Map<string, Found>();

const ENTITIES: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&thinsp;': ' ' };
/** A segment of the library's text as plain words: footnotes out, tags out, entities read. */
export function plain(html: string): string {
	return html
		.replace(/<sup[^>]*class="footnote-marker"[^>]*>[\s\S]*?<\/sup>/gi, '')
		.replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/gi, '')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&[#a-z0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? ' ')
		.split('\n')
		.map((l) => l.replace(/[ \t]+/g, ' ').trim())
		.filter((l) => l && l !== ':::')
		.join('\n');
}

const flat = (t: unknown): string[] => (typeof t === 'string' ? [t] : Array.isArray(t) ? t.flatMap(flat) : []);

async function get(path: string): Promise<Record<string, unknown> | null> {
	const res = await fetch(BASE + path, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
	if (!res.ok) return null;
	const body = (await res.json()) as unknown;
	return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}

export async function lookUp(ref: string): Promise<Found | LibraryFailure> {
	const key = ref.replace(/\s+/g, ' ').trim();
	if (!key) return 'notFound';
	const known = cache.get(key);
	if (known) return known;
	try {
		// A reference in Hebrew is first turned into the library's own address.
		let path = key.replace(/ /g, '_');
		const name = await get(`/api/name/${encodeURIComponent(key)}?limit=0`);
		if (name?.is_ref === true && (typeof name.url === 'string' || typeof name.ref === 'string')) {
			path = typeof name.url === 'string' ? name.url : String(name.ref).replace(/ /g, '_');
		}
		const v3 = await get(`/api/v3/texts/${encodeURIComponent(path)}?version=hebrew&return_format=text_only`);
		const versions = Array.isArray(v3?.versions) ? (v3.versions as Record<string, unknown>[]) : [];
		let words = flat(versions[0]?.text).map(plain).filter(Boolean);
		let heRef = typeof v3?.heRef === 'string' ? v3.heRef : undefined;
		if (!words.length) {
			// The library's older answer has the Hebrew under "he".
			const v1 = await get(`/api/texts/${encodeURIComponent(path)}?context=0&commentary=0&pad=0`);
			words = flat(v1?.he).map(plain).filter(Boolean);
			heRef ??= typeof v1?.heRef === 'string' ? v1.heRef : undefined;
		}
		if (!words.length) return 'notFound';
		const text = words.join('\n\n');
		if (text.length > MAX_CHARS) return 'tooLong';
		const found = { ref: heRef?.trim() || key, words: text };
		cache.set(key, found);
		return found;
	} catch {
		return 'unreachable';
	}
}

const SAYS: Record<LibraryFailure, string> = {
	notFound: 'was not found in the open library. Write the reference as the library names it (תניא, ליקוטי אמרים א), or paste the words.',
	tooLong: 'is too long to quote whole. Quote a shorter part (one mishnah, one paragraph), or paste the words.',
	unreachable: 'could not be fetched: the open library did not answer. Try again, or paste the words.'
};

/** Fill every empty source block in a lesson or a piece. Problems name the line, like the checker's. */
export async function fillSources(md: string): Promise<{ md: string; problems: string[] }> {
	const empty = emptySources(md);
	const problems: string[] = [];
	// From the bottom up, so the line numbers above stay true.
	for (const { line, ref } of [...empty].reverse()) {
		const found = await lookUp(ref);
		if (typeof found === 'string') problems.unshift(`Line ${line}: the source "${ref}" ${SAYS[found]}`);
		else md = fillSource(md, line, found.ref, found.words);
	}
	return { md, problems };
}
