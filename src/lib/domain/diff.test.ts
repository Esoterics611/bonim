import { describe, expect, it } from 'vitest';
import { changedPaths, stableJson } from './diff.ts';

describe('stableJson', () => {
	it('gives the same text whatever the key order', () => {
		expect(stableJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: 3 } })).toBe(
			stableJson({ a: { c: 3, d: [2, { y: 2, z: 1 }] }, b: 1 })
		);
	});

	it('leaves out undefined fields, as Firestore does', () => {
		expect(stableJson({ a: 1, b: undefined })).toBe(stableJson({ a: 1 }));
	});
});

describe('changedPaths', () => {
	const user = { id: 'u1', name: 'Noam', locale: 'en' };

	it('skips a document written back unchanged', () => {
		expect(changedPaths({ 'users/u1': user }, { 'users/u1': { locale: 'en', name: 'Noam', id: 'u1' } })).toEqual([]);
	});

	it('keeps a document with a changed field', () => {
		expect(changedPaths({ 'users/u1': user }, { 'users/u1': { ...user, locale: 'he' } })).toEqual(['users/u1']);
	});

	it('keeps a new document, read or not', () => {
		expect(changedPaths({ 'cohorts/c1': null }, { 'cohorts/c1': { id: 'c1' } })).toEqual(['cohorts/c1']);
		expect(changedPaths({}, { 'cohorts/c1': { id: 'c1' } })).toEqual(['cohorts/c1']);
	});

	it('keeps a deletion of a document that exists, and skips deleting one that does not', () => {
		expect(changedPaths({ 'users/u1': user }, { 'users/u1': null })).toEqual(['users/u1']);
		expect(changedPaths({ 'users/u2': null }, { 'users/u2': null })).toEqual([]);
	});
});
