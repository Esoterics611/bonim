import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// CLAUDE.md rule 3: the domain imports no Svelte, Firebase or network code,
// and reads neither the clock nor a random source. Time and ids are passed in.
const dir = join(process.cwd(), 'src/lib/domain');
const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));

describe('the domain', () => {
	it.each(files)('%s imports only other domain files', (file) => {
		const src = readFileSync(join(dir, file), 'utf8');
		const from = [...src.matchAll(/^\s*(?:import|export)[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
		expect(from.filter((p) => !p.startsWith('./'))).toEqual([]);
	});

	it.each(files)('%s does not read the clock or make random ids', (file) => {
		const src = readFileSync(join(dir, file), 'utf8');
		expect(src).not.toMatch(/Date\.now\(|new Date\(\)|Math\.random\(|crypto\./);
	});
});
