import { createHash } from 'node:crypto';
/** One home on IPv6 has endless addresses: its network, the first 64 bits, is what counts. */
export function network(ip: string): string {
	if (!ip.includes(':') || ip.includes('.')) return ip;
	const [head, tail] = ip.toLowerCase().split('::');
	const a = head ? head.split(':') : [];
	const b = tail ? tail.split(':') : [];
	const all = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
	return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':');
}

/**
 * One visitor, as far as the server can tell: a hash of their address, never the address.
 * Behind Render's proxy the address comes from the header the proxy sets.
 */
export function visitorKey(request: Request, address: string): string {
	const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('true-client-ip') ?? address;
	return `visitor-${createHash('sha256').update(`bonim:${network(ip)}`).digest('hex').slice(0, 32)}`;
}
