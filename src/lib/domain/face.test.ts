import { describe, expect, it } from 'vitest';
import { faceText, readFace, readStroke, strokesOf } from './face.ts';

const good = { question: 'כמה זה שווה?', about: 'קורס על ערך.', open: 'one/p-one', drawing: ['line 20 M20 60H300', 'soft dots 7 M20 90L300 90', 'amber dot 171 96 13', 'ring 171 96 58 20'] };

describe('the face of a course', () => {
	it('is read, and written back the same', () => {
		const r = readFace({ ...good, hold: 'דף', hold_line: 'שלכם', tone: 'pale', parts: { a: 'ראשון' } });
		if (!('face' in r)) throw new Error(r.problems.join());
		expect(readFace(faceText(r.face))).toEqual(r);
		expect(strokesOf(r.face)).toHaveLength(4);
	});
	it('says what is missing or too long', () => {
		const r = readFace({ question: 'א'.repeat(61), open: 'one', tone: 'loud', drawing: ['circle'] });
		expect('problems' in r && r.problems.map((p) => p.split(' ')[0])).toEqual(['face.question', 'face.about', 'face.open', 'face.tone', 'face.drawing,']);
	});
	it('draws with numbers and letters of a path, and nothing else', () => {
		expect(readStroke('line 20 M20 60"/><script>')).toBeNull();
		expect(readStroke('dot 9000 1 1')).toBeNull();
		expect(strokesOf({})).not.toHaveLength(0);
	});
});
