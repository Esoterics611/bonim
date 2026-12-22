import { expect, it } from 'vitest';
import { network } from './visitor.ts';
it('one home on IPv6 is one visitor, and IPv4 stays as it is', () => {
	expect(network('2001:db8:1:2:aaaa::1')).toBe(network('2001:0db8:1:2:bbbb:cccc:dddd:eeee'));
	expect(network('2001:db8:1:3::1')).not.toBe(network('2001:db8:1:2::1'));
	expect(network('203.0.113.7')).toBe('203.0.113.7');
});
