#!/usr/bin/env node
// Draw the home-screen icons from src/lib/config/brand.ts with the app's own font.
// Run after the name changes: `npm run icons`. Writes static/icons/*.png.

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { brand } from '../src/lib/config/brand.ts';

const require = createRequire(import.meta.url);
const font = readFileSync(
	require.resolve('@fontsource/frank-ruhl-libre/files/frank-ruhl-libre-hebrew-900-normal.woff2')
).toString('base64');

// [file, size, text, share of the size the text may take]
const ICONS = [
	['icon-48.png', 48, [...brand.mark][0], 0.72],
	['apple-touch-icon.png', 180, brand.mark, 0.3],
	['icon-192.png', 192, brand.mark, 0.3],
	['icon-512.png', 512, brand.mark, 0.3],
	// Maskable: the phone may cut a circle; keep the word inside the middle 60%.
	['icon-maskable-512.png', 512, brand.mark, 0.22]
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [file, size, text, share] of ICONS) {
	await page.setViewportSize({ width: size, height: size });
	await page.setContent(`<!doctype html><html dir="rtl"><head><style>
		@font-face { font-family: Mark; font-weight: 900; src: url(data:font/woff2;base64,${font}) format('woff2'); }
		html, body { margin: 0; width: ${size}px; height: ${size}px; }
		body { display: flex; align-items: center; justify-content: center; background: ${brand.themeColor};
			color: #16150F; font: 900 ${Math.round(size * share)}px/1 Mark; }
	</style></head><body>${text}</body></html>`);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: `static/icons/${file}`, omitBackground: false });
	console.log(`static/icons/${file}`);
}
await browser.close();
