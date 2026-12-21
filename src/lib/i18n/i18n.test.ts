import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from './en.ts';
import { he } from './he.ts';
import { dirOf, fromAcceptLanguage, pickLocale, translate } from './index.ts';

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

function filesUnder(dir: string, ext: RegExp): string[] {
	return readdirSync(dir, { withFileTypes: true, recursive: true })
		.filter((d) => d.isFile() && ext.test(d.name) && !/\.test\.ts$/.test(d.name))
		.map((d) => join(d.parentPath, d.name));
}

describe('the two dictionaries', () => {
	it('have every English key in Hebrew: Hebrew is the source, English may lag', () => {
		const missingInHe = Object.keys(en).filter((k) => !Object.hasOwn(he, k));
		expect(missingInHe).toEqual([]);
	});

	it('have no empty strings', () => {
		for (const [locale, dict] of Object.entries({ en, he })) {
			const empty = Object.entries(dict).filter(([, v]) => !v.trim());
			expect(empty.map(([k]) => `${locale} ${k}`)).toEqual([]);
		}
	});

	it('use the same placeholders in both languages', () => {
		const differ = Object.entries(en).filter(([k, v]) => placeholders(v!).join() !== placeholders(he[k as keyof typeof he]).join());
		expect(differ).toEqual([]);
	});

	it('have no exclamation marks', () => {
		const loud = Object.entries({ ...en }).filter(([, v]) => v!.includes('!'));
		const loudHe = Object.entries(he).filter(([, v]) => v.includes('!'));
		expect([...loud, ...loudHe].map(([k]) => k)).toEqual([]);
	});
});

describe('the word list (atlas/DESIGN.md)', () => {
	const notSaid = [
		'academy', 'school', 'college', 'institute', 'student', 'pupil', 'teacher', 'instructor',
		'professor', 'class', 'lecture', 'enroll', 'enrol', 'register', 'admission', 'grade',
		'gpa', 'graduate', 'degree', 'diploma', 'certificate', 'credits'
	];
	const notSaidHe = ['תלמיד', 'אקדמי', 'מכללה', 'הרצאה', 'בית ספר', 'בית הספר', 'כיתה', 'תעודה', 'סטודנט'];

	it('is kept in English', () => {
		const found = Object.entries(en).flatMap(([k, v]) =>
			notSaid.filter((w) => new RegExp(`\\b${w}`, 'i').test(v!)).map((w) => `${k}: ${w}`)
		);
		expect(found).toEqual([]);
	});

	it('is kept in Hebrew', () => {
		const found = Object.entries(he).flatMap(([k, v]) =>
			notSaidHe.filter((w) => v.includes(w)).map((w) => `${k}: ${w}`)
		);
		expect(found).toEqual([]);
	});
});

describe('keys used in the code', () => {
	it('exist for every refusal the domain can give', () => {
		const used = filesUnder('src/lib/domain', /\.ts$/).flatMap((f) =>
			[...readFileSync(f, 'utf8').matchAll(/Refused\('([\w.]+)'/g)].map((m) => m[1])
		);
		expect(used.length).toBeGreaterThan(0);
		expect(used.filter((k) => !Object.hasOwn(he, k))).toEqual([]);
	});

	it('exist for every t(…) and translate(…) with a written key', () => {
		const used = filesUnder('src', /\.(svelte|ts)$/).flatMap((f) =>
			[...readFileSync(f, 'utf8').matchAll(/\b(?:t|translate\([^,]+,)\s*\(?\s*'([a-z]+\.[\w.]+)'/g)].map(
				(m) => `${f}: ${m[1]}`
			)
		);
		expect(used.length).toBeGreaterThan(0);
		expect(used.filter((u) => !Object.hasOwn(he, u.split(': ')[1]))).toEqual([]);
	});
});

describe('translate', () => {
	it('fills placeholders', () => {
		expect(translate('en', 'refused.badName', { max: 80 })).toBe('Write a name of 1 to 80 characters.');
		expect(translate('he', 'demo.crew', { name: 'Aleph' })).toBe('צוות Aleph');
	});

	it('leaves a placeholder it was not given', () => {
		expect(translate('en', 'demo.crew')).toBe('Crew {name}');
	});

	it('shows an unknown key as it is, so the gap is visible', () => {
		expect(translate('he', 'nope.missing')).toBe('nope.missing');
	});
});

describe('language and direction', () => {
	it('takes the first of Hebrew or English in the browser’s order', () => {
		expect(fromAcceptLanguage('he-IL,he;q=0.9,en-US;q=0.8')).toBe('he');
		expect(fromAcceptLanguage('en-GB,en;q=0.9,he;q=0.8')).toBe('en');
		expect(fromAcceptLanguage('fr-FR,fr;q=0.9,he;q=0.5,en;q=0.4')).toBe('he');
		expect(fromAcceptLanguage('en;q=0.2, he;q=0.7')).toBe('he');
		expect(fromAcceptLanguage('iw')).toBe('he');
	});

	it('falls back to English when the browser asks for neither', () => {
		expect(fromAcceptLanguage('fr-FR,de;q=0.5')).toBe('en');
		expect(fromAcceptLanguage('')).toBe('en');
		expect(fromAcceptLanguage(null)).toBe('en');
		expect(fromAcceptLanguage('he;q=0')).toBe('en');
	});

	it('offers Hebrew only for now, whatever was chosen before', () => {
		expect(pickLocale('en', 'en-GB')).toBe('he');
		expect(pickLocale(undefined, null)).toBe('he');
		expect(pickLocale('he', 'en')).toBe('he');
	});

	it('writes Hebrew right to left', () => {
		expect(dirOf('he')).toBe('rtl');
		expect(dirOf('en')).toBe('ltr');
	});
});
