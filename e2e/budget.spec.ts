// The first load of an empty place on a phone sends under 150 KB of script, compressed.
import { expect, test } from '@playwright/test';
import { isPhone } from './pages/words.ts';

const BUDGET = 150 * 1024;

test('a phone’s first load of Today stays inside the script budget', async ({ page }, info) => {
	test.skip(!isPhone(info), 'The budget is for phones');
	const scripts: { url: string; bytes: number }[] = [];
	page.on('requestfinished', async (request) => {
		if (!new URL(request.url()).pathname.endsWith('.js')) return;
		const sizes = await request.sizes();
		scripts.push({ url: new URL(request.url()).pathname, bytes: sizes.responseBodySize });
	});

	await page.goto('/today', { waitUntil: 'networkidle' });

	const total = scripts.reduce((sum, s) => sum + s.bytes, 0);
	await info.attach('scripts.json', {
		body: JSON.stringify({ total, scripts: scripts.sort((a, b) => b.bytes - a.bytes) }, null, 2),
		contentType: 'application/json'
	});
	console.log(`${info.project.name}: ${(total / 1024).toFixed(1)} KB of script in ${scripts.length} files`);
	expect(total).toBeLessThan(BUDGET);
});
