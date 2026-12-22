import type { Firestore } from 'firebase-admin/firestore';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetLessons, lessonsOf } from './kept-lessons.ts';

/** A database with one lesson, which counts how often the whole of it is read. */
function world() {
	const w = { title: 'one', time: 1, full: 0, light: 0, fail: false };
	const snap = () => ({ docs: [{ id: 'l_he', updateTime: { valueOf: () => String(w.time) }, data: () => ({ title: w.title }) }] });
	const db = { collection: () => ({
		get: async () => {
			w.full++;
			if (w.fail) throw new Error('down');
			return snap();
		},
		select: () => ({ get: async () => (w.light++, snap()) })
	}) } as unknown as Firestore;
	return { w, title: async () => (await lessonsOf(db, 'c'))[0].title, forget: (p: string) => forgetLessons(db, [p]) };
}
afterEach(() => void vi.useRealTimers());

describe('lessons kept in memory', () => {
	it('are read once, by many at the same time too', async () => {
		const x = world();
		await Promise.all([x.title(), x.title()]);
		await x.title();
		expect(x.w.full).toBe(1);
	});
	it('are read again at once after a command wrote the course, and not after another', async () => {
		const x = world();
		await x.title();
		Object.assign(x.w, { title: 'two', time: 2 });
		x.forget('courses/other/lessons/l_he');
		expect(await x.title()).toBe('one');
		x.forget('courses/c/lessons/l_he');
		expect(await x.title()).toBe('two');
	});
	it('are checked after a minute, and read again only if something changed', async () => {
		vi.useFakeTimers();
		const x = world();
		await x.title();
		vi.advanceTimersByTime(61_000);
		await x.title();
		expect(x.w).toMatchObject({ full: 1, light: 1 });
		Object.assign(x.w, { title: 'two', time: 2 });
		vi.advanceTimersByTime(61_000);
		expect(await x.title()).toBe('two');
	});
	it('a failed read is not kept', async () => {
		const x = world();
		x.w.fail = true;
		await expect(x.title()).rejects.toThrow('down');
		x.w.fail = false;
		expect(await x.title()).toBe('one');
	});
});
