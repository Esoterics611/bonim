// The lesson format (courses/STRUCTURE.md) read into a Lesson. Pure: the caller says which
// pictures exist. Lesson files are treated as untrusted: a short list of tags, no scripts,
// links only to the web, mail or this site.
import { readPlay } from './play.ts';
import type { Block, Lesson, Locale } from './types.ts';

export interface ParseOptions {
	/** Whether a picture path such as img/fork.png exists in lessons/img/. */
	imageExists: (src: string) => boolean;
	/** The front matter is YAML. The caller brings the parser, so the domain imports nothing. */
	parseYaml: (text: string) => unknown;
}

export interface LessonError {
	/** 1-based line in the file. 0 when the problem is the whole file. */
	line: number;
	message: string;
}

export type LessonStatus = 'draft' | 'checked' | 'taught';

export type ParseResult =
	| { ok: true; lesson: Lesson; status: LessonStatus; sources: string[]; mainWords: number }
	| { ok: false; errors: LessonError[] };

/** The least a lesson holds. No most: a chapter of a book keeps its length (owner, 2026-12-22). */
export const MAIN_WORDS = { min: 400 };
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_TAGS = new Set(['kbd', 'sub', 'sup', 'br', 'mark']);
const NOTES = new Set(['note', 'key', 'warn']);
const FENCED = new Set(['guide', 'show', 'discuss', 'ship', 'explain', 'source', 'play', 'part', 'reveal', ...NOTES]);

export function parseLesson(source: string, opts: ParseOptions): ParseResult {
	const lines = source.replace(/\r\n?/g, '\n').split('\n');
	const errors: LessonError[] = [];
	const fail = (line: number, message: string) => errors.push({ line, message });

	// Front matter
	const end = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
	if (end < 0) return { ok: false, errors: [{ line: 1, message: 'The file must start with front matter between --- lines.' }] };
	const fmLines = lines.slice(1, end);
	const keyLine = (key: string) => {
		const i = fmLines.findIndex((l) => l.startsWith(`${key}:`));
		return i < 0 ? 1 : i + 2;
	};
	let fm: Record<string, unknown>;
	try {
		fm = (opts.parseYaml(fmLines.join('\n')) ?? {}) as Record<string, unknown>;
	} catch (e) {
		return { ok: false, errors: [{ line: 1, message: `The front matter is not valid YAML: ${(e as Error).message}` }] };
	}
	const text = (key: string) => {
		const v = fm[key];
		if (typeof v === 'string' && v.trim()) return v.trim();
		fail(keyLine(key), `${key} is missing.`);
		return '';
	};
	const whole = (key: string) => {
		const v = fm[key];
		if (Number.isInteger(v) && (v as number) > 0) return v as number;
		fail(keyLine(key), `${key} must be a whole number above 0.`);
		return 0;
	};
	const id = text('id');
	if (id && !ID.test(id)) fail(keyLine('id'), `The id "${id}" must be small letters, digits and hyphens.`);
	const courseId = text('course');
	const n = whole('n');
	const week = whole('week');
	const title = text('title');
	const locale = fm.locale as Locale;
	if (locale !== 'en' && locale !== 'he') fail(keyLine('locale'), 'locale must be en or he.');
	const minutes = whole('minutes');
	const status = fm.status as LessonStatus;
	if (!['draft', 'checked', 'taught'].includes(status)) fail(keyLine('status'), 'status must be draft, checked or taught.');
	// A book's reference pages: read when needed, with nothing to make.
	const shelf = fm.shelf === true;
	const home = typeof fm.home === 'string' ? fm.home.trim() : '';
	const sources = fm.sources ?? [];
	if (!Array.isArray(sources) || sources.some((s) => typeof s !== 'string')) fail(keyLine('sources'), 'sources must be a list.');

	// Body
	const blocks: (Block & { line: number })[] = [];
	const firstLine = new Map<string, number>();
	let ship: { md: string; line: number } | undefined;
	let explain: { items: string[]; line: number } | undefined;

	const claim = (blockId: string | undefined, line: number, missing: string) => {
		if (!blockId) return fail(line, missing), false;
		if (!ID.test(blockId)) return fail(line, `The id "${blockId}" must be small letters, digits and hyphens.`), false;
		const first = firstLine.get(blockId);
		if (first) return fail(line, `The id "${blockId}" is used twice. The first is on line ${first}.`), false;
		firstLine.set(blockId, line);
		return true;
	};
	const safe = (md: string, line: number) => {
		const prose = md.replace(/`[^`\n]*`/g, '');
		for (const m of prose.matchAll(/<\/?([a-zA-Z][\w-]*)([^>]*)>/g)) {
			if (!ALLOWED_TAGS.has(m[1].toLowerCase()) || m[2].replace('/', '').trim()) {
				return fail(line, `The tag <${m[1]}> is not allowed. Only ${[...ALLOWED_TAGS].join(', ')}, with nothing inside the tag.`);
			}
		}
		if (/<\s*script/i.test(prose)) return fail(line, 'Scripts are not allowed.');
		for (const m of prose.matchAll(/\]\(\s*<?([^)\s>]+)/g)) {
			const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(m[1])?.[1].toLowerCase();
			if (scheme && !['http', 'https', 'mailto'].includes(scheme)) {
				return fail(line, `The link ${m[1]} is not allowed. Links go to http, https or mailto addresses, or to this site.`);
			}
		}
	};

	let i = end + 1;
	while (i < lines.length) {
		const line = lines[i];
		const at = i + 1;
		if (!line.trim()) {
			i++;
			continue;
		}

		if (line.startsWith('```')) {
			const head = /^```([\w+-]*)\s*(?:\{#([^}]*)\})?\s*$/.exec(line);
			const close = lines.indexOf('```', i + 1);
			if (close < 0) {
				fail(at, 'This code block is never closed with ```.');
				break;
			}
			const blockId = head?.[2]?.trim();
			if (claim(blockId, at, 'This code block has no id. Write it after the language: ```bash {#some-id}')) {
				blocks.push({ id: blockId!, kind: 'code', lang: head?.[1] || 'text', md: lines.slice(i + 1, close).join('\n'), line: at });
			}
			i = close + 1;
			continue;
		}

		if (line.startsWith(':::')) {
			if (line.length > 300) {
				fail(at, 'This ::: line is too long. The words of a block go on the lines under it.');
				break;
			}
			const head = /^:::\s*([a-z]+)\s*(?:\{(#|on=)([^}]*?)(?:\s+tool=([a-z]*))?\s*\})?\s*(.*)$/.exec(line);
			const kind = head?.[1] ?? '';
			const rest = head?.[5]?.trim() ?? '';
			let close = i + 1;
			while (close < lines.length && lines[close].trim() !== ':::') close++;
			if (!FENCED.has(kind)) fail(at, `Unknown block "${line}". Use guide, show, discuss, ship, explain, source, play, part, note, key, warn or reveal.`);
			else if (rest && !['source', 'part', 'reveal'].includes(kind) && !NOTES.has(kind)) fail(at, `Write nothing after ::: ${kind} and its braces.`);
			if (close >= lines.length) {
				fail(at, `This ::: ${kind} block is never closed with :::.`);
				break;
			}
			const md = lines
				.slice(i + 1, close)
				.join('\n')
				.trim();
			safe(md, at);
			const attr = head?.[2];
			const value = head?.[3]?.trim();
			if (kind === 'guide') {
				if (attr !== 'on=' || !value) fail(at, 'A guide note says which block it is on: ::: guide {on=some-id}');
				else blocks.push({ id: '', kind: 'guide', on: value, md, line: at });
			} else if (kind === 'show' || kind === 'ship' || kind === 'discuss') {
				const blockId = attr === '#' ? value : undefined;
				if (claim(blockId, at, `This ::: ${kind} block has no id. Write ::: ${kind} {#some-id}`)) {
					blocks.push({ id: blockId!, kind, md, line: at });
					if (kind === 'ship') {
						if (ship) fail(at, `A lesson has one ship block. The first is on line ${ship.line}.`);
						else ship = { md, line: at };
					}
				}
			} else if (kind === 'source') {
				const blockId = attr === '#' ? value : undefined;
				if (claim(blockId, at, 'This source has no id. Write ::: source {#some-id} and what it quotes, such as תניא, ליקוטי אמרים א')) {
					if (!rest) fail(at, 'A source says what it quotes after its id: ::: source {#some-id} ספר יצירה ב, ד');
					else if (!md) fail(at, `The source "${rest}" has no words. Check it at the desk to fill them from the open library, or paste them.`);
					else blocks.push({ id: blockId!, kind: 'source', ref: rest, md, line: at });
				}
			} else if (kind === 'play') {
				const blockId = attr === '#' ? value : undefined;
				if (claim(blockId, at, 'This tool has no id. Write ::: play {#some-id tool=numbers}')) {
					let raw: unknown;
					try {
						raw = opts.parseYaml(md);
					} catch (e) {
						fail(at, `The tool's fields are not valid YAML: ${(e as Error).message.split('\n')[0]}`);
					}
					const r = raw === undefined ? null : readPlay(head?.[4] ?? '', raw);
					if (r && 'problems' in r) r.problems.forEach((m) => fail(at, m));
					else if (r) {
						const before = blocks.map((b) => b.kind);
						const inPortion = before.slice(before.lastIndexOf('portion') + 1);
						if (inPortion.includes('play')) fail(at, 'A portion has one tool. Put the second in a portion of its own.');
						blocks.push({ id: blockId!, kind: 'play', md: r.play.still, play: r.play, line: at });
					}
				}
			} else if (kind === 'part') {
				const blockId = attr === '#' ? value : undefined;
				if (claim(blockId, at, 'This piece has no id. Write ::: part {#some-id} and its name')) {
					if (!rest || rest.length > 40) fail(at, 'A piece has a short name after its id, up to 40 letters: ::: part {#numbers} המספרים עצמם');
					else if (!md) fail(at, `The piece "${rest}" is empty.`);
					else blocks.push({ id: blockId!, kind: 'part', ref: rest, md, line: at });
				}
			} else if (NOTES.has(kind) || kind === 'reveal') {
				// Beside the text: a point to keep, a mistake to avoid; or an answer that stays closed until it is opened.
				const blockId = attr === '#' ? value : undefined;
				if (claim(blockId, at, `This ::: ${kind} block has no id. Write ::: ${kind} {#some-id} and its title`)) {
					if (!md) fail(at, `This ::: ${kind} block is empty.`);
					else if (kind === 'reveal' && !rest) fail(at, 'A hidden answer says what it hides after its id: ::: reveal {#some-id} Full solution');
					else if (rest.length > 200) fail(at, `The title of a ::: ${kind} block has up to 200 letters.`);
					else blocks.push({ id: blockId!, kind: kind === 'reveal' ? 'reveal' : 'note', ...(kind === 'reveal' ? {} : { tone: kind as Block['tone'] }), ...(rest ? { ref: rest } : {}), md, line: at });
				}
			} else if (kind === 'explain') {
				const items = md
					.split('\n')
					.filter((l) => l.trim())
					.map((l) => l.replace(/^\s*-\s+/, '').trim());
				if (explain) fail(at, `A lesson has one explain block. The first is on line ${explain.line}.`);
				else if (!items.length) fail(at, 'The explain block has no questions.');
				else explain = { items, line: at };
			}
			i = close + 1;
			continue;
		}

		// A portion's title: one line, `## Title {#id}`. Portions are the lesson's parts, read one at a time.
		if (line.startsWith('#')) {
			const head = /^##\s+(.+?)\s*(?:\{#([^}]*)\})?\s*$/.exec(line);
			const inside = /^(###|####)\s+(.+?)\s*(?:\{#([^}]*)\})?\s*$/.exec(line);
			if (inside) {
				safe(inside[2], at);
				if (!blocks.some((b) => b.kind === 'portion')) fail(at, 'A heading inside a portion comes after the portion\'s own title, which starts with "## ".');
				else if (claim(inside[3]?.trim(), at, 'This heading has no id. End it with {#some-id}.')) blocks.push({ id: inside[3].trim(), kind: 'heading', level: inside[1].length as 3 | 4, md: inside[2], line: at });
			} else if (!head) fail(at, 'A portion title is one line that starts with "## ". Inside a portion, headings start with "### " or "#### ".');
			else {
				safe(head[1], at);
				if (claim(head[2]?.trim(), at, 'This portion title has no id. End it with {#some-id}.')) blocks.push({ id: head[2].trim(), kind: 'portion', md: head[1], line: at });
			}
			i++;
			continue;
		}

		// A paragraph: lines until a blank line or another block.
		let stop = i;
		while (stop < lines.length && lines[stop].trim() && !lines[stop].startsWith('```') && !lines[stop].startsWith(':::') && !lines[stop].startsWith('#')) stop++;
		const para = lines.slice(i, stop).join('\n');
		const tail = /\s*\{#([^}]*)\}\s*$/.exec(para);
		const md = tail ? para.slice(0, tail.index) : para;
		const blockId = tail?.[1].trim();
		const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(md.trim());
		safe(md, at);
		if (claim(blockId, at, 'This paragraph has no id. End it with {#some-id}.')) {
			if (image) {
				const [, alt, src] = image;
				if (!alt.trim()) fail(at, `The picture ${src} needs words that describe it: ![what it shows](${src})`);
				else if (!/^img\/[\w.-]+$/.test(src) || !opts.imageExists(src)) fail(at, `The picture ${src} is not in lessons/img/.`);
				else blocks.push({ id: blockId!, kind: 'image', md: alt.trim(), src, line: at });
			} else {
				blocks.push({ id: blockId!, kind: 'text', md, line: at });
			}
		}
		i = stop;
	}

	// Guide notes hang on a block of this lesson, and get ids from it.
	const perTarget = new Map<string, number>();
	for (const b of blocks) {
		if (b.kind !== 'guide') continue;
		const target = blocks.find((t) => t.id === b.on && t.kind !== 'guide');
		if (target?.kind === 'part') fail(b.line, `This guide note is on the piece "${b.on}". A piece is one person's: a note about it would reach everyone.`);
		if (!target) fail(b.line, `This guide note is on "${b.on}", which is not a block in this lesson.`);
		const count = (perTarget.get(b.on!) ?? 0) + 1;
		perTarget.set(b.on!, count);
		b.id = count === 1 ? `guide-${b.on}` : `guide-${b.on}-${count}`;
	}

	const pieces = blocks.filter((b) => b.kind === 'part');
	if (pieces.length === 1) fail(pieces[0].line, 'A workshop has two pieces or more, or none: one alone has nobody to complete it.');
	if (!ship && !shelf) fail(0, 'The lesson has no ship block.');
	if (!explain && !shelf) fail(0, 'The lesson has no explain block.');

	const mainWords = blocks.filter((b) => b.kind === 'text').reduce((sum, b) => sum + countWords(b.md), 0);
	if (!errors.length && mainWords < MAIN_WORDS.min && !shelf) fail(0, `The main text has ${mainWords} words. A lesson has at least ${MAIN_WORDS.min}.`);

	if (errors.length) return { ok: false, errors: errors.sort((a, b) => a.line - b.line) };
	return {
		ok: true,
		status,
		sources: sources as string[],
		mainWords,
		lesson: {
			id,
			courseId,
			n,
			week,
			title,
			locale,
			minutes,
			version: 1,
			ship: ship?.md ?? '',
			explain: explain?.items ?? [],
			home,
			...(fm.book === true ? { book: true as const } : {}),
			blocks: blocks.map(({ line: _, ...b }) => Object.fromEntries(Object.entries(b).filter(([, v]) => v !== undefined)) as unknown as Block)
		}
	};
}

function countWords(md: string): number {
	return md
		.replace(/`[^`]*`/g, ' x ')
		.split(/\s+/)
		.filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** The lesson's shape, as courses/STRUCTURE.md asks for it: shown beside a lesson before it is published. */
export interface LessonShape {
	portions: number;
	/** Portions with no question to discuss, by title. */
	portionsWithoutDiscuss: string[];
	/** Main text before the first portion. */
	opening: boolean;
	words: number;
}

export function lessonShape(lesson: Lesson): LessonShape {
	const portions: { title: string; discuss: boolean }[] = [];
	let opening = false;
	let words = 0;
	for (const b of lesson.blocks) {
		if (b.kind === 'portion') portions.push({ title: b.md, discuss: false });
		else if (b.kind === 'discuss' && portions.length) portions[portions.length - 1].discuss = true;
		else if (b.kind === 'text') {
			words += countWords(b.md);
			if (!portions.length) opening = true;
		}
	}
	return { portions: portions.length, portionsWithoutDiscuss: portions.filter((p) => !p.discuss).map((p) => p.title), opening, words };
}

/** Both languages of a lesson have the same blocks. Guide notes may differ. */
export function compareLocales(a: Lesson, b: Lesson): string[] {
	const ids = (l: Lesson) => l.blocks.filter((x) => x.kind !== 'guide').map((x) => x.id);
	const [ai, bi] = [ids(a), ids(b)];
	const out: string[] = [];
	for (const k of ['id', 'courseId', 'n', 'week'] as const) {
		if (a[k] !== b[k]) out.push(`${k} is "${a[k]}" in ${a.locale} and "${b[k]}" in ${b.locale}.`);
	}
	for (const x of ai) if (!bi.includes(x)) out.push(`${b.locale} lacks "${x}".`);
	for (const x of bi) if (!ai.includes(x)) out.push(`${b.locale} has "${x}", which ${a.locale} lacks.`);
	return out;
}

export interface QuestionHome {
	id: string;
	blockId: string;
}

export interface PublishPlan {
	lesson: Lesson;
	changed: boolean;
	/** Blocks the earlier version had and this one does not. */
	removed: string[];
	/** Questions whose block is gone. They are kept; the guide finds them a new place. */
	homeless: QuestionHome[];
}

/** What publishing `next` over `previous` does. Block ids carry notes and questions across versions. */
export function planPublish(previous: Lesson | undefined, next: Lesson, questions: QuestionHome[]): PublishPlan {
	const body = (l: Lesson) => JSON.stringify({ ...l, version: 0 });
	const changed = !previous || body(previous) !== body(next);
	const version = !previous ? 1 : changed ? previous.version + 1 : previous.version;
	const ids = new Set(next.blocks.map((b) => b.id));
	const removed = (previous?.blocks ?? []).filter((b) => b.kind !== 'guide' && !ids.has(b.id)).map((b) => b.id);
	const homeless = questions.filter((q) => !ids.has(q.blockId));
	return { lesson: { ...next, version }, changed, removed, homeless };
}
