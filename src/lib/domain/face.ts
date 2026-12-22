// The public face of a course (atlas/ONBOARDING.md): what someone who was never here sees of it. Its
// question, a paragraph, what is in hand at the end, the section anyone may read, and its drawing.
// A course with no face is not on the shelf. Pure.

import type { CourseFace } from './types.ts';

export const FACE = { question: 60, about: 420, hold: 60, holdLine: 140, needs: 200, part: 80, strokes: 14 };

/** One mark of a drawing, on a sheet of 342 by 190. */
export type Stroke = { kind: 'line' | 'dots'; colour: Ink; width: number; path: string } | { kind: 'dot' | 'ring'; colour: Ink; x: number; y: number; r: number; width: number };
export type Ink = 'main' | 'soft' | 'amber' | 'ink' | 'ground';

/**
 * A drawing is written in lines, so a course brings its own and nothing is programmed:
 *   line 46 M62 46V150        a thick line, its width and its way (an SVG path)
 *   soft dots 7 M86 46H122    a dotted one, in the second colour
 *   amber dot 265 124 24      a full circle: where, and how large
 *   ring 134 96 58 20         an empty one, and how thick
 * Colours: main (when none is written), soft, amber, ink, ground.
 */
export function readStroke(s: string): Stroke | null {
	const m = /^(?:(main|soft|amber|ink|ground)\s+)?(line|dots|dot|ring)\s+(.+)$/.exec(s.trim());
	if (!m) return null;
	const colour = (m[1] ?? 'main') as Ink;
	if (m[2] === 'line' || m[2] === 'dots') {
		// Letters and numbers of a path, and nothing else: it goes into the page as it is.
		const p = /^(\d{1,2})\s+([Mm][MLHVCSQTAZmlhvcsqtaz0-9 ,.-]{3,400})$/.exec(m[3]);
		return p ? { kind: m[2], colour, width: Number(p[1]), path: p[2] } : null;
	}
	const n = m[3].split(/\s+/).map(Number);
	if (n.some((x) => !Number.isFinite(x) || x < 0 || x > 400) || n.length !== (m[2] === 'dot' ? 3 : 4)) return null;
	return { kind: m[2] as 'dot' | 'ring', colour, x: n[0], y: n[1], r: n[2], width: n[3] ?? 0 };
}
/** For a course that has no drawing yet: the way itself. */
export const PLAIN_DRAWING = ['line 20 M40 150C110 150 110 96 171 96S232 42 302 42', 'dot 40 150 20', 'ground dot 171 96 13', 'amber dot 302 42 24'];
export const strokesOf = (face: Pick<CourseFace, 'drawing'>): Stroke[] => (face.drawing?.length ? face.drawing : PLAIN_DRAWING).flatMap((s) => readStroke(s) ?? []);

/** The `face` of an outline. Says every problem in words. */
export function readFace(raw: unknown): { face: CourseFace } | { problems: string[] } {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { problems: ['face is a list of keys: question, about, hold, open and drawing.'] };
	const f = raw as Record<string, unknown>;
	const problems: string[] = [];
	const words = (k: string, max: number, need = false): string | undefined => {
		const v = typeof f[k] === 'string' || typeof f[k] === 'number' ? String(f[k]).trim() : '';
		if (!v) return void (need && problems.push(`face.${k} is missing.`));
		if (v.length > max) problems.push(`face.${k} has ${v.length} letters. It holds up to ${max}.`);
		return v;
	};
	const question = words('question', FACE.question, true) ?? '';
	const about = words('about', FACE.about, true) ?? '';
	const [hold, holdLine, needs, hours] = [words('hold', FACE.hold), words('hold_line', FACE.holdLine), words('needs', FACE.needs), words('hours', 12)];
	const open = words('open', 130);
	if (open && !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(open)) problems.push('face.open is the section anyone may read: the id of its lesson, a slash, and its own id.');
	const tone = f.tone;
	if (tone !== undefined && tone !== 'full' && tone !== 'pale' && tone !== 'ink') problems.push('face.tone must be full, pale or ink.');
	const order = f.order;
	if (order !== undefined && !Number.isInteger(order)) problems.push('face.order must be a whole number: its place on the shelf.');
	const parts: Record<string, string> = {};
	if (f.parts !== undefined) {
		if (!f.parts || typeof f.parts !== 'object' || Array.isArray(f.parts)) problems.push('face.parts gives each workshop its line: the id of the workshop, and up to 80 letters.');
		else for (const [id, line] of Object.entries(f.parts)) {
			if (typeof line !== 'string' || !line.trim() || line.length > FACE.part) problems.push(`face.parts.${id} must be a line of up to ${FACE.part} letters.`);
			else parts[id] = line.trim();
		}
	}
	const drawing = f.drawing;
	if (drawing !== undefined) {
		if (!Array.isArray(drawing) || drawing.length > FACE.strokes) problems.push(`face.drawing is a list of up to ${FACE.strokes} strokes.`);
		else drawing.forEach((s, i) => typeof s === 'string' && readStroke(s) || problems.push(`face.drawing, stroke ${i + 1}: write it as "line 20 M20 60H300", "soft dots 7 M20 60H300", "amber dot 171 96 13" or "ring 171 96 58 20".`));
	}
	if (problems.length) return { problems };
	return {
		face: {
			question, about,
			...(hold ? { hold } : {}), ...(holdLine ? { holdLine } : {}), ...(needs ? { needs } : {}), ...(hours ? { hours } : {}), ...(open ? { open } : {}),
			...(Object.keys(parts).length ? { parts } : {}), ...(drawing ? { drawing: drawing as string[] } : {}), ...(tone ? { tone: tone as CourseFace['tone'] } : {}), ...(order !== undefined ? { order: order as number } : {})
		}
	};
}

/** The face as an outline writes it. */
export const faceText = (f: CourseFace) => {
	const { holdLine, ...rest } = f;
	return { ...rest, ...(holdLine ? { hold_line: holdLine } : {}) };
};
