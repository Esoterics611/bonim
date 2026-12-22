#!/usr/bin/env node
// Pictures of the running app (npm run dev), as someone of the demo cohort sees it. For looking, not a test.
//
//   npm run look -- noam 1440x900 reading=/path/x/y/z  "table=/path/x/y/z@#b-s3-15"
//   npm run look -- gal phone home=/path  "night=/path!dark"  "all=/learn@full"
//
// Who: a first name from the demo (noam, gal, ronnie the guide), or - for a visitor. Size: WxH or phone.
// Each picture: name=address, then @selector or @pixels to scroll to, or @full; !dark for the night version.
// They land in shots/, with one sheet of them all. Says when a page is wider than the screen or throws.

import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [who, size, ...list] = process.argv.slice(2);
if (!who || !size || !list.length) {
	console.error('Usage: npm run look -- <name|-> <WxH|phone> name=/address[@selector|@full][!dark] ...');
	process.exit(2);
}
const app = process.env.APP ?? 'http://localhost:5173';
const [w, h] = size === 'phone' ? [390, 844] : size.split('x').map(Number);
const phone = w < 500;
const installed = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
mkdirSync('shots', { recursive: true });
const open = async (dark) => {
	const c = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', isMobile: phone, hasTouch: phone, deviceScaleFactor: Number(process.env.SCALE ?? 1) });
	if (who !== '-') await c.request.post(`${app}/dev/sign-in`, { form: { uid: `demo-${who.toLowerCase()}` }, headers: { origin: app } });
	const p = await c.newPage();
	p.setDefaultTimeout(9000);
	p.on('pageerror', (e) => console.log(`  it threw: ${e.message.slice(0, 200)}`));
	return p;
};
const pages = {};
const taken = [];
for (const item of list) {
	const cut = item.indexOf('=');
	const dark = item.endsWith('!dark');
	const [address, at] = item.slice(cut + 1).replace(/!dark$/, '').split('@');
	const p = (pages[dark] ??= await open(dark));
	const r = await p.goto(app + address, { waitUntil: 'load' });
	await p.waitForTimeout(1200);
	if (at && at !== 'full') {
		if (/^\d+$/.test(at)) await p.evaluate((y) => scrollTo(0, y), Number(at));
		else await p.locator(at).first().evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 70));
		await p.waitForTimeout(250);
	}
	const path = `shots/${item.slice(0, cut)}.png`;
	await p.screenshot({ path, fullPage: at === 'full' });
	if (at !== 'full') taken.push((await p.screenshot({ type: 'jpeg', quality: 82 })).toString('base64'));
	const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	console.log(`${path}  ${r.status()}${over > 0 ? `  ${over}px wider than the screen` : ''}`);
}
if (taken.length > 1) {
	const each = phone ? w : 720;
	const across = phone ? Math.min(taken.length, 4) : 2;
	const p = await browser.newPage({ viewport: { width: across * (each + 16) + 16, height: 400 } });
	await p.setContent(`<body style="margin:16px;background:#888;display:grid;grid-template-columns:repeat(${across},${each}px);gap:16px">${taken.map((t) => `<img style="width:100%" src="data:image/jpeg;base64,${t}">`).join('')}`);
	await p.waitForTimeout(200);
	await p.screenshot({ path: 'shots/sheet.png', fullPage: true });
	console.log('shots/sheet.png  all of them');
}
await browser.close();
