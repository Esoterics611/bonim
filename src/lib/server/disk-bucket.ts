// Files on this server's own disk, for the public demo, which has no room for the Storage emulator.
// Only what the app uses of a Cloud Storage bucket. Gone at every restart, like the rest of the
// demo, and the oldest go first when there is too much.
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const DISK_MAX = 300_000_000;
/** A file's name in the bucket is its path; on the disk it is one flat, harmless name. */
const flat = (name: string) => Buffer.from(name).toString('base64url');
const unflat = (name: string) => Buffer.from(name, 'base64url').toString();

export function diskBucket(folder: string, max = DISK_MAX) {
	const all = async () =>
		(await Promise.all((await readdir(folder).catch(() => [])).filter((n) => n.endsWith('.body')).map(async (n) => ({ n: n.slice(0, -5), s: await stat(join(folder, n)).catch(() => null) })))).flatMap((x) => (x.s ? [{ name: unflat(x.n), size: x.s.size, at: x.s.mtimeMs }] : []));
	const file = (name: string) => {
		const at = join(folder, flat(name));
		return {
			name,
			async save(data: Uint8Array | string, o: { contentType?: string; metadata?: { metadata?: Record<string, string> } } = {}) {
				await mkdir(folder, { recursive: true });
				const files = (await all()).filter((f) => f.name !== name).sort((a, b) => a.at - b.at);
				let total = files.reduce((n, f) => n + f.size, 0) + data.length;
				for (const f of files) {
					if (total <= max) break;
					total -= f.size;
					await file(f.name).delete();
				}
				await writeFile(`${at}.body`, data);
				await writeFile(`${at}.json`, JSON.stringify({ contentType: o.contentType, metadata: o.metadata?.metadata }));
			},
			download: async (): Promise<[Buffer]> => [await readFile(`${at}.body`)],
			getMetadata: async () => [{ ...(JSON.parse(await readFile(`${at}.json`, 'utf8')) as object), size: (await stat(`${at}.body`)).size }],
			createReadStream: (o?: { start?: number; end?: number }) => createReadStream(`${at}.body`, o),
			async delete() {
				await rm(`${at}.body`);
				await rm(`${at}.json`, { force: true });
			}
		};
	};
	return {
		file,
		exists: async () => [true],
		getFiles: async (o: { prefix?: string } = {}) => [(await all()).filter((f) => f.name.startsWith(o.prefix ?? '')).map((f) => file(f.name))],
		deleteFiles: async (o: { prefix?: string } = {}) => {
			for (const f of await all()) if (f.name.startsWith(o.prefix ?? '')) await file(f.name).delete();
		}
	};
}
