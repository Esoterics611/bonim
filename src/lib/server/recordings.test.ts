// File links for recordings: signed for one person, short-lived, current files only.
import { describe, expect, it, vi } from 'vitest';
import type { Recording } from '#lib/domain/types.ts';

vi.mock('./firebase.ts', () => ({ bucket: () => ({}) }));
const { byteRange, currentFiles, fileLink, linkHolds } = await import('./recordings.ts');

const NOW = 1_800_000_000;
const parts = (link: string) => {
	const u = new URL(link, 'https://bonim.test');
	return [u.pathname, u.searchParams.get('e'), u.searchParams.get('s')] as const;
};

describe('file links', () => {
	const link = fileLink('u-eden', 'c1', 'l1', 'v2/sound.m4a', NOW + 1200);

	it('hold for the person they were made for, until they run out', () => {
		const [path, e, s] = parts(link);
		expect(linkHolds('u-eden', path, e, s, NOW)).toBe(true);
		expect(linkHolds('u-eden', path, e, s, NOW + 1201)).toBe(false);
	});

	it('do nothing for someone else, another file, or a changed time', () => {
		const [path, e, s] = parts(link);
		expect(linkHolds('u-noam', path, e, s, NOW)).toBe(false);
		expect(linkHolds('u-eden', '/recordings/c1/l1/v1/sound.m4a', e, s, NOW)).toBe(false);
		expect(linkHolds('u-eden', path, String(NOW + 1100), s, NOW)).toBe(false);
		expect(linkHolds('u-eden', path, e, null, NOW)).toBe(false);
	});

	it('cannot be made to last longer than the hour', () => {
		const far = fileLink('u-eden', 'c1', 'l1', 'v2/sound.m4a', NOW + 3 * 3600);
		expect(linkHolds('u-eden', ...([parts(far)[0], parts(far)[1], parts(far)[2]] as const), NOW)).toBe(false);
	});
});

describe('what a recording serves', () => {
	const rec: Recording = {
		state: 'ready',
		source: 'browser',
		on: false,
		segments: [],
		cuts: [],
		version: 2,
		pieces: [{ segmentId: 's0', start: 0, from: 0, seconds: 10, video: { hd: 'v2/0-720.mp4', sd: 'v2/0-480.mp4' } }],
		seconds: 10,
		sound: 'v2/sound.m4a'
	};

	it('only the current version, and nothing while it is being made', () => {
		expect([...currentFiles(rec)].sort()).toEqual(['v2/0-480.mp4', 'v2/0-720.mp4', 'v2/sound.m4a']);
		expect(currentFiles(rec).has('v1/sound.m4a')).toBe(false);
		expect(currentFiles({ ...rec, state: 'processing' }).size).toBe(0);
		expect(currentFiles(undefined).size).toBe(0);
	});
});

describe('byte ranges', () => {
	it('reads the ranges players ask for', () => {
		expect(byteRange(null, 100)).toBeNull();
		expect(byteRange('bytes=0-', 100)).toEqual({ start: 0, end: 99 });
		expect(byteRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 });
		expect(byteRange('bytes=90-500', 100)).toEqual({ start: 90, end: 99 });
		expect(byteRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
	});

	it('refuses what cannot be served', () => {
		expect(byteRange('bytes=100-', 100)).toBeUndefined();
		expect(byteRange('bytes=5-2', 100)).toBeUndefined();
		expect(byteRange('bytes=0-1,5-9', 100)).toBeUndefined();
		expect(byteRange('lines=1-2', 100)).toBeUndefined();
	});
});
