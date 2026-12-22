#!/usr/bin/env node
// Draws a book's Mermaid diagrams as pictures, so a page needs no script to show them.
//
//   npm install --no-save mermaid     (once; it is large, so the app itself does not carry it)
//   npm run book:draw -- <course>
//
// Reads courses/<course>/diagrams/*.mmd, written by book:lay, and writes lessons/img/*.svg.
// The words stay words in the drawing, and it holds no links, scripts or embedded pages: the course
// checker refuses those.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { chromium } from '@playwright/test';

const [course] = process.argv.slice(2);
const from = join('courses', course ?? '', 'diagrams');
const library = 'node_modules/mermaid/dist/mermaid.min.js';
if (!course || !existsSync(from)) {
	console.error(course ? `${from} is not there: this course has no diagrams, or book:lay has not run.` : 'Usage: npm run book:draw -- <course>');
	process.exit(2);
}
if (!existsSync(library)) {
	console.error('Mermaid is not installed. Run: npm install --no-save mermaid');
	process.exit(2);
}
const to = join('courses', course, 'lessons', 'img');
mkdirSync(to, { recursive: true });

/** Words with brackets, commas or signs in them must stand in quotes, and books often leave them out. */
const quoted = (m: string) =>
	/^\s*sequenceDiagram/m.test(m) ? m.replace(/^(\s*[^:\n]+:)(.*)$/gm, (_, a: string, w: string) => a + w.replace(/;/g, '#59;')) : m
		.split('\n')
		.map((l) =>
			/^\s*(?:subgraph|classDef|class|style|linkStyle|sequenceDiagram|participant|Note|%%)/.test(l) || !/^\s*(?:[\w-]+\s*[[({>]|[\w-]+\s*(?:--|==|-\.|~~))/.test(l)
				? l
				: l
						.replace(/([\w-]+)\[(?!["[(/\\])(.*?)\](?=\s*(?:$|;|&|--|==|-\.|:::|~~))/g, (_, id: string, w: string) => `${id}["${w.replace(/"/g, '#quot;')}"]`)
						.replace(/([\w-]+)\{(?!["{])(.*?)\}(?=\s*(?:$|;|&|--|==|-\.|:::|~~))/g, (_, id: string, w: string) => `${id}{"${w.replace(/"/g, '#quot;')}"}`)
						.replace(/(-->|---|-\.->|==>)\|(?!")([^|]*)\|/g, (_, a: string, w: string) => `${a}|"${w.replace(/"/g, '#quot;')}"|`)
		)
		.join('\n');

const installed = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
const page = await browser.newPage();
await page.setContent('<!doctype html><html><body><div id="at"></div></body></html>');
await page.addScriptTag({ path: library });
let bad = 0;
for (const file of readdirSync(from).filter((f) => f.endsWith('.mmd')).sort()) {
	const source = readFileSync(join(from, file), 'utf8');
	const got = await page.evaluate(
		async ([source, id]) => {
			const m = (globalThis as unknown as { mermaid: { initialize(o: object): void; render(id: string, s: string): Promise<{ svg: string }> } }).mermaid;
			const plain = { htmlLabels: false, useMaxWidth: false };
			m.initialize({
				startOnLoad: false, securityLevel: 'strict', theme: 'base', htmlLabels: false, flowchart: { ...plain, padding: 14 }, sequence: { useMaxWidth: false }, state: plain, class: plain,
				fontFamily: 'Arial, Helvetica, sans-serif',
				themeVariables: { fontSize: '16px', primaryColor: '#f0eff5', primaryBorderColor: '#15131f', primaryTextColor: '#15131f', lineColor: '#15131f', secondaryColor: '#d3dbff', tertiaryColor: '#ffffff', clusterBkg: '#ffffff', clusterBorder: '#8d899c', edgeLabelBackground: '#ffffff' }
			});
			const width = (svg: string) => Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)?.[1] ?? 0);
			try {
				const { svg } = await m.render(id, source);
				// Wider than a page of text, its words would shrink. Upright, it may fit.
				if (width(svg) > 640 && /^\s*(?:flowchart|graph)\s+(?:LR|RL)/m.test(source)) {
					const upright = (await m.render(`${id}u`, source.replace(/^(\s*(?:flowchart|graph)\s+)(?:LR|RL)/m, '$1TB'))).svg;
					if (width(upright) < width(svg)) return { svg: upright };
				}
				return { svg };
			} catch (e) {
				document.querySelectorAll(`#d${id}, #${id}`).forEach((x) => x.remove());
				return { error: String((e as Error)?.message ?? e).split('\n').slice(0, 3).join(' ') };
			}
		},
		[quoted(source), `m${basename(file, '.mmd').replace(/[^a-z0-9]/gi, '')}`] as const
	);
	if ('error' in got) {
		bad++;
		console.log(`${file}: ${got.error}`);
		continue;
	}
	if (/<script|<foreignObject|<iframe|\son\w+\s*=|href\s*=/i.test(got.svg)) {
		bad++;
		console.log(`${file}: the drawing holds something the course checker refuses.`);
		continue;
	}
	// A picture needs a size of its own.
	const [, w, h] = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(got.svg) ?? [];
	writeFileSync(join(to, `${basename(file, '.mmd')}.svg`), `${got.svg.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${Math.ceil(Number(w))}" height="${Math.ceil(Number(h))}"`)}\n`);
}
await browser.close();
console.log(`${readdirSync(to).filter((f) => f.endsWith('.svg')).length} drawings in ${to}.${bad ? ` ${bad} could not be drawn.` : ''}`);
process.exit(bad ? 1 : 0);
