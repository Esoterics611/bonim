import { expect, test } from '@playwright/test';
import { memberFor } from './pages/demo.ts';
import { Shell } from './pages/shell.ts';

test.describe('sessions', () => {
	test('a session that is no good is dropped, with what was kept for it', async ({ page, context, baseURL }) => {
		await context.addCookies([{ name: '__session', value: 'forged', url: baseURL! }]);
		const response = await page.goto('/today');
		// allHeaders(): headers() leaves out security headers such as this one.
		expect((await response!.allHeaders())['clear-site-data']).toBe('"cache", "storage"');
		expect((await context.cookies()).map((c) => c.name)).not.toContain('__session');
	});

	test('signing in through the demo bar also drops what was kept', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		const signedIn = page.waitForResponse((r) => r.url().endsWith('/dev/sign-in'));
		await shell.signInAs(memberFor(info, 2));
		expect((await (await signedIn).allHeaders())['clear-site-data']).toBe('"cache", "storage"');
	});
});

test.describe('the language form on Me', () => {
	test('refuses a visitor', async ({ page, baseURL }) => {
		const response = await page.request.post('/me?/language', {
			form: { requestId: 'visitor-0001', locale: 'he' },
			headers: { origin: baseURL! }
		});
		expect(response.status()).toBe(401);
	});

	test('refuses a request id that is not one', async ({ page, baseURL }, info) => {
		const shell = new Shell(page);
		await shell.goto('me');
		await shell.signInAs(memberFor(info, 2));
		const response = await page.request.post('/me?/language', {
			form: { requestId: '../users/x', locale: 'he' },
			headers: { origin: baseURL! }
		});
		expect(response.status()).toBe(400);
	});
});
