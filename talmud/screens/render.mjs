// Pictures of the mockups: node talmud/screens/render.mjs [name …]
// 390 px (at 2x) and 1280 px (at 1.5x), day and night, into talmud/screens/png/. Needs Playwright (in the cloud image; not a dependency of the app).
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer(async (q, r) => {
	try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); const b = await readFile(join(here, p)); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise((ok) => server.once('listening', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const out = process.env.OUT ?? join(here, 'png');
await mkdir(out, { recursive: true });
const names = process.argv.slice(2).length ? process.argv.slice(2) : (await readdir(here)).filter((f) => f.endsWith('.html') && f !== 'index.html').map((f) => f.slice(0, -5));
const sizes = (process.env.SIZES ?? '390,1280').split(',').map(Number), lights = (process.env.LIGHTS ?? 'day,night').split(',');
const browser = await chromium.launch();
const jobs = names.flatMap((n) => sizes.flatMap((w) => lights.map((l) => [n, w, l])));
await Promise.all(Array.from({ length: 4 }, async () => {
	while (jobs.length) {
		const [n, w, l] = jobs.shift();
		const page = await browser.newPage({ viewport: { width: w, height: w < 700 ? 844 : 800 }, deviceScaleFactor: w < 700 ? 2 : 1.5, reducedMotion: 'reduce' });
		page.on('pageerror', (e) => console.log(`${n} ${w}: ${e.message}`));
		page.on('response', (r) => r.status() >= 400 && !r.url().endsWith('favicon.ico') && console.log(`${n}: ${r.status()} ${r.url()}`));
		await page.goto(`${base}${n}.html?${l}`);
		await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 8000 }).catch(() => console.log(`${n} ${w}: not ready`));
		const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		if (wide > 0) console.log(`${n} ${w}: ${wide}px too wide`);
		// the bottom bar belongs at the end of the whole page, so the window is made as tall as the page
		const tall = await page.evaluate(() => document.documentElement.scrollHeight);
		await page.setViewportSize({ width: w, height: Math.max(tall, w < 700 ? 844 : 800) });
		await page.screenshot({ path: join(out, `${n}-${w}-${l}.png`), fullPage: true });
		await page.close();
	}
}));
await browser.close();
server.close();
