import { describe, expect, it } from 'vitest';
import { healthy, systemChecks, type Probe } from './system-checks.ts';

const laptop: Probe = { laptop: true, keyFile: 'unset', database: { ok: true }, signIn: false, files: { ok: false, code: 'noBucket' }, push: 'none', video: 'none', github: 'none', fileLinks: false, ai: false };

describe('system checks', () => {
	it('on the laptop the cloud settings are not needed', () => {
		const c = systemChecks(laptop);
		expect(c.find((x) => x.part === 'keyFile')?.state).toBe('ok');
		expect(c.find((x) => x.part === 'signIn')?.state).toBe('ok');
		expect(c.find((x) => x.part === 'files')?.state).toBe('ok');
		expect(healthy(c)).toBe(true);
	});

	it('staging without its key file says so, and the database fails with its code', () => {
		const c = systemChecks({ ...laptop, laptop: false, keyFile: 'missing', database: { ok: false, code: 'unauthenticated' }, signIn: true });
		expect(c.find((x) => x.part === 'keyFile')).toMatchObject({ state: 'fails', code: 'missing' });
		expect(c.find((x) => x.part === 'database')).toMatchObject({ state: 'fails', code: 'unauthenticated' });
		expect(healthy(c)).toBe(false);
	});

	it('keys that LiveKit refuses are a failure, not "works"', () => {
		expect(systemChecks({ ...laptop, video: 'ready', videoSays: 'refused' }).find((x) => x.part === 'video')).toMatchObject({ state: 'fails', code: 'refused' });
		expect(systemChecks({ ...laptop, video: 'ready', videoSays: null }).find((x) => x.part === 'video')?.state).toBe('ok');
	});

	it('half a pair of keys fails; none is only not set', () => {
		const c = systemChecks({ ...laptop, laptop: false, keyFile: 'set', signIn: true, push: 'one', video: 'none' });
		expect(c.find((x) => x.part === 'push')).toMatchObject({ state: 'fails', code: 'half' });
		expect(c.find((x) => x.part === 'video')?.state).toBe('unset');
		expect(healthy(c)).toBe(true);
	});
});
