import { createHash } from 'node:crypto';
/**
 * One visitor, as far as the server can tell: a hash of their address, never the address.
 * Behind Render's proxy the address comes from the header the proxy sets.
 */
export function visitorKey(request: Request, address: string): string {
	const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('true-client-ip') ?? address;
	return `visitor-${createHash('sha256').update(`bonim:${ip}`).digest('hex').slice(0, 32)}`;
}
