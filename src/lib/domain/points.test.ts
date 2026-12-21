import { describe, expect, it } from 'vitest';
import { award, courseResult, nextLevel, pointPath, reverse, tallyPath, weekOf, type Award, type Tally } from './points.ts';
import type { PointLine } from './types.ts';

const C = 'c1';
const T0 = Date.parse('2027-01-04T10:00:00Z'); // a Monday

/** Apply awards one after another, as transactions would, and keep every document. */
function run(awards: { a: Award; at: string; reverseIt?: boolean }[]) {
	const db: Record<string, object | null> = {};
	for (const { a, at, reverseIt } of awards) {
		const docs = reverseIt ? reverse(db, {}, C, Object.keys(db).find((p) => p.includes(`/points/`) && (db[p] as PointLine).userId === a.userId)?.split('/').pop() ?? 'none', 'test', at) : award(db, {}, C, a, at);
		Object.assign(db, docs);
	}
	const lines = Object.entries(db).filter(([p]) => p.includes('/points/')).map(([, d]) => d as PointLine);
	return { db, lines, tally: (db[tallyPath(C)] ?? { users: {} }) as Tally };
}

describe('points', () => {
	it('pays a cause once', () => {
		const a: Award = { kind: 'shipping', cause: { type: 'card', id: 'BON-1' }, userId: 'u1' };
		const { lines, tally } = run([{ a, at: '2027-01-04T10:00:00Z' }, { a, at: '2027-01-05T10:00:00Z' }]);
		expect(lines).toHaveLength(1);
		expect(tally.users.u1).toMatchObject({ total: 20, shipped: 1 });
	});

	it('pays attending and catching up the same, once per session', () => {
		const a: Award = { kind: 'showing_up', cause: { type: 'session', id: 'live1' }, userId: 'u1' };
		const b: Award = { ...a, userId: 'u2' };
		const { tally } = run([{ a, at: '2027-01-04T10:00:00Z' }, { a, at: '2027-01-06T10:00:00Z' }, { a: b, at: '2027-01-06T10:00:00Z' }]);
		expect([tally.users.u1.total, tally.users.u2.total]).toEqual([5, 5]);
	});

	it('pays useful reviews at most five times a week, and again the next week', () => {
		const at = (d: number) => new Date(T0 + d * 86_400_000).toISOString();
		const review = (n: number, d: number) => ({ a: { kind: 'helping' as const, cause: { type: 'review' as const, id: `BON-${n}` }, userId: 'r' }, at: at(d) });
		const { tally } = run([...[1, 2, 3, 4, 5, 6].map((n) => review(n, 1)), review(7, 7)]);
		expect(tally.users.r).toMatchObject({ total: 48, useful: 6 });
	});

	it('corrects with a negative line and keeps the first', () => {
		const a: Award = { kind: 'helping', cause: { type: 'question', id: 'q1' }, userId: 'u1' };
		const { lines, tally } = run([{ a, at: '2027-01-04T10:00:00Z' }, { a, at: '2027-01-05T10:00:00Z', reverseIt: true }]);
		expect(lines.map((l) => l.points).sort()).toEqual([-8, 8]);
		expect(tally.users.u1.total).toBe(0);
		// Kept again: the cause already paid.
		expect(run([{ a, at: 'x' }, { a, at: 'y', reverseIt: true }, { a, at: 'z' }]).tally.users.u1.total).toBe(0);
	});

	it('keeps totals equal to the sum of lines, whatever comes in whatever order', () => {
		const kinds = ['shipping', 'explaining', 'helping', 'showing_up'] as const;
		let seed = 7;
		const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
		for (let round = 0; round < 30; round++) {
			const awards = Array.from({ length: 80 }, () => {
				const kind = kinds[rnd(4)];
				const type = kind === 'showing_up' ? 'session' : kind === 'helping' ? (rnd(2) ? 'review' : 'question') : 'card';
				return { a: { kind, cause: { type, id: `x${rnd(12)}` }, userId: `u${rnd(4)}` } as Award, at: new Date(T0 + rnd(30) * 86_400_000).toISOString(), reverseIt: rnd(10) === 0 };
			});
			const { lines, tally } = run(awards);
			for (const [uid, t] of Object.entries(tally.users)) {
				const mine = lines.filter((l) => l.userId === uid);
				expect(t.total).toBe(mine.reduce((s, l) => s + l.points, 0));
				expect(t.lines).toBe(mine.length);
			}
			const causes = lines.filter((l) => l.points > 0).map((l) => `${l.kind}/${l.cause.type}/${l.cause.id}${l.kind === 'showing_up' ? l.userId : ''}`);
			expect(new Set(causes).size).toBe(causes.length);
			expect(new Set(lines.map((l) => pointPath(C, l.id))).size).toBe(lines.length);
		}
	});

	it('counts weeks from Monday in the cohort time zone', () => {
		expect(weekOf('2027-01-04T10:00:00Z', 'Asia/Jerusalem')).toBe('2027-W01');
		expect(weekOf('2027-01-03T23:30:00Z', 'Asia/Jerusalem')).toBe('2027-W01'); // already Monday there
		expect(weekOf('2026-12-31T10:00:00Z', 'Asia/Jerusalem')).toBe('2026-W53');
	});
});

describe('levels and the result', () => {
	it('says what the next level needs and what is missing', () => {
		const t = { total: 120, lines: 6, shipped: 0, useful: 0, helpingWeeks: {} };
		expect(nextLevel('apprentice', t)).toMatchObject({ next: 'builder', open: false, needs: [{ what: 'points', met: true }, { what: 'shipped', have: 0, need: 1, met: false }] });
		expect(nextLevel('apprentice', { ...t, shipped: 1 }).open).toBe(true);
		expect(nextLevel('builder', { ...t, total: 400, useful: 8 })).toMatchObject({ next: 'reviewer', open: true });
		expect(nextLevel('lead', t).next).toBeNull();
	});

	it('shows every part of the course result', () => {
		const r = courseResult({ weeks: 10, weeksTakingPart: 8, scores: [{ works: 4, clear: 4, tested: 4, explained: 4 }, { works: 1, clear: 1, tested: 1, explained: 1 }], finalProject: 0.7 });
		expect(r.takingPart.points).toBe(16);
		expect(r.cards).toMatchObject({ counted: 2, shipped: 2, average: 2.5 });
		expect(r.sum).toBe(16 + 15 + 35);
		expect(r.finished).toBe(true);
		expect(courseResult({ weeks: 0, weeksTakingPart: 0, scores: [] })).toMatchObject({ sum: 0, finished: false });
	});
});
