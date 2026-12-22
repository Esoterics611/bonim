// Sources: words quoted from a text with what they quote (phase 15). The same block in a lesson
// and in a member's written piece:  ::: source {#id} תניא, ליקוטי אמרים א  ...words...  :::
// (the id is needed in a lesson, where notes hang on it, and optional in a piece). In a piece the
// word may be Hebrew, ::: מקור, so the line reads right in a Hebrew text box. Pure.

const HEAD = /^:::\s*(?:source|מקור)(?:\s*\{#[^}]*\})?\s+(\S.*?)\s*$/;

/** The page of the open library (Sefaria) where a reference is read in full. */
export const libraryUrl = (ref: string) => `https://www.sefaria.org/${encodeURIComponent(ref.trim().replace(/\s+/g, '_'))}`;

/** What a piece quotes, in order, once each. */
export function citations(md: string): string[] {
	const refs = md
		.replace(/\r\n?/g, '\n')
		.split('\n')
		.map((l) => HEAD.exec(l)?.[1])
		.filter((r): r is string => !!r);
	return [...new Set(refs)];
}

/** A source block for a piece, ready to put in the text. */
export const sourceBlock = (ref: string, words: string) => `::: מקור ${ref.replace(/\s+/g, ' ').trim()}\n${words.trim()}\n:::`;

/** Lines of a source block that quote nothing yet: where the library should fill them in. */
export function emptySources(md: string): { line: number; ref: string }[] {
	const lines = md.replace(/\r\n?/g, '\n').split('\n');
	const out: { line: number; ref: string }[] = [];
	lines.forEach((l, i) => {
		const ref = HEAD.exec(l)?.[1];
		if (!ref) return;
		let close = i + 1;
		while (close < lines.length && lines[close].trim() !== ':::') close++;
		if (close < lines.length && !lines.slice(i + 1, close).join('').trim()) out.push({ line: i + 1, ref });
	});
	return out;
}

/** Put words (and the library's own name for the reference) into an empty source block. */
export function fillSource(md: string, line: number, ref: string, words: string): string {
	const lines = md.replace(/\r\n?/g, '\n').split('\n');
	const head = lines[line - 1];
	const id = /\{#[^}]*\}/.exec(head)?.[0];
	const word = /^:::\s*מקור/.test(head) ? 'מקור' : 'source';
	lines[line - 1] = `::: ${word} ${id ? `${id} ` : ''}${ref}`;
	lines.splice(line, 0, words.trim());
	return lines.join('\n');
}
