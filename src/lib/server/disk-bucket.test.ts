import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { diskBucket } from './disk-bucket.ts';

it('keeps files with their type, finds them by folder, and lets the oldest go when full', async () => {
	const b = diskBucket(await mkdtemp(join(tmpdir(), 'bucket-')), 10);
	await b.file('cohorts/a/../x').save(new Uint8Array([1, 2, 3, 4]), { contentType: 'audio/webm', metadata: { metadata: { by: 'noam' } } });
	expect([...(await b.file('cohorts/a/../x').download())[0]]).toEqual([1, 2, 3, 4]);
	expect((await b.file('cohorts/a/../x').getMetadata())[0]).toMatchObject({ contentType: 'audio/webm', size: 4, metadata: { by: 'noam' } });
	await new Promise((r) => setTimeout(r, 15));
	await b.file('cohorts/b/y').save(new Uint8Array(5));
	expect((await b.getFiles({ prefix: 'cohorts/b/' }))[0].map((f) => f.name)).toEqual(['cohorts/b/y']);
	await b.file('cohorts/b/z').save(new Uint8Array(5));
	expect((await b.getFiles())[0].map((f) => f.name).sort()).toEqual(['cohorts/b/y', 'cohorts/b/z']);
	await b.file('cohorts/b/y').delete();
	await expect(b.file('cohorts/b/y').download()).rejects.toThrow();
});
