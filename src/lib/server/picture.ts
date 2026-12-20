// Pictures sent with questions. The phone already shrinks them and draws them again,
// which drops location data; the server removes every metadata segment again rather
// than trust that, and keeps only JPEG.

/** Largest picture accepted, after the phone has shrunk it. */
export const PICTURE_MAX_BYTES = 1_500_000;

/**
 * A JPEG with every APPn segment except JFIF (APP0), and every comment, removed.
 * EXIF, with its GPS position, lives in APP1. Returns null if this is not a JPEG.
 */
export function stripJpegMetadata(input: Uint8Array): Uint8Array | null {
	if (input.length < 4 || input[0] !== 0xff || input[1] !== 0xd8) return null;
	const out: number[] = [0xff, 0xd8];
	let i = 2;
	while (i + 4 <= input.length) {
		if (input[i] !== 0xff) return null;
		const marker = input[i + 1];
		// Start of scan: the picture itself follows, up to the end. Keep the rest as it is.
		if (marker === 0xda) {
			const rest = input.subarray(i);
			const result = new Uint8Array(out.length + rest.length);
			result.set(out);
			result.set(rest, out.length);
			return result;
		}
		const length = (input[i + 2] << 8) | input[i + 3];
		if (length < 2 || i + 2 + length > input.length) return null;
		const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
		if (!drop) out.push(...input.subarray(i, i + 2 + length));
		i += 2 + length;
	}
	return null;
}
