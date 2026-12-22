// Every text colour on the background it is used on reads at 4.5:1 or better,
// in the day and the night version (atlas/DESIGN.md). Reads the tokens from the CSS itself.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIELDS } from '#lib/domain/course.ts';

const css = readFileSync('src/routes/layout.css', 'utf8');

function tokens(block: string): Record<string, string> {
	return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
}

const day = tokens(/:root\s*\{([^}]*)\}/.exec(css)![1]);
const night = { ...day, ...tokens(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/.exec(css)![1]) };

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

// [text, background]
const PAIRS = [
	['ink', 'paper'], ['ink', 'ground'], ['muted', 'paper'], ['muted', 'ground'],
	['on-guide', 'guide'], ['ink', 'guide-weak'],
	['on-member', 'member'], ['ink', 'member-weak'], ['member', 'paper'],
	['on-live', 'live'], ['paper', 'ink'],
	// The Path: text on the ground, a card and the pill, and on each field, its pale and its second button.
	['p-ink', 'p-ground'], ['p-ink', 'p-card'], ['p-on-ink', 'p-ink'],
	...FIELDS.flatMap((f) => [[`f-${f}-on`, `f-${f}`], [`f-${f}-on`, `f-${f}-soft`], ['p-ink', `f-${f}-pale`], [`f-${f}-ink`, 'p-ground'], [`f-${f}-ink`, `f-${f}-pale`]])
];

describe.each([['day', day], ['night', night]])('colours, %s', (_name, t) => {
	it.each(PAIRS)('%s on %s reads at 4.5:1 or better', (text, background) => {
		expect(t[text], text).toBeDefined();
		expect(t[background], background).toBeDefined();
		expect(contrast(t[text], t[background])).toBeGreaterThanOrEqual(4.5);
	});
});
