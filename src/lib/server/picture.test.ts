import { describe, expect, it } from 'vitest';
import { stripJpegMetadata } from './picture.ts';

const seg = (marker: number, body: number[]) => [0xff, marker, 0, body.length + 2, ...body];
const jfif = seg(0xe0, [0x4a, 0x46, 0x49, 0x46, 0]);
const exif = seg(0xe1, [0x45, 0x78, 0x69, 0x66, 0, 0, 1, 2, 3, 4]); // "Exif" and a made-up GPS block
const comment = seg(0xfe, [0x68, 0x69]);
const table = seg(0xdb, [9, 9, 9]);
const scan = [0xff, 0xda, 0, 4, 7, 7, 1, 2, 3, 0xff, 0xd9];

describe('stripJpegMetadata', () => {
	it('removes EXIF and comments and keeps the picture', () => {
		const out = stripJpegMetadata(Uint8Array.from([0xff, 0xd8, ...jfif, ...exif, ...comment, ...table, ...scan]));
		expect(out && [...out]).toEqual([0xff, 0xd8, ...jfif, ...table, ...scan]);
	});

	it('refuses something that is not a JPEG, or is cut short', () => {
		expect(stripJpegMetadata(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]))).toBeNull();
		expect(stripJpegMetadata(Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, 0, 40, 1]))).toBeNull();
	});
});
