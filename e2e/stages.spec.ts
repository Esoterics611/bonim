// What only the laptop stage may do is closed everywhere else.
import { expect, test } from '@playwright/test';
import { OtherStage } from './pages/server.ts';

test.describe('off the laptop stage', () => {
	const production = new OtherStage('production', 4280);

	test.beforeAll(async ({}, info) => {
		test.skip(info.project.name !== 'computer-en', 'One copy of production is enough');
		await production.start();
	});
	test.afterAll(() => production.stop());

	test('there is no demo sign-in and no parts page', async ({ request }) => {
		const signIn = await request.post(`${production.origin}/dev/sign-in`, {
			form: { uid: 'demo-ronnie', back: '/me' },
			headers: { origin: production.origin },
			maxRedirects: 0
		});
		expect(signIn.status()).toBe(404);
		expect(signIn.headers()['set-cookie']).toBeUndefined();
		expect((await request.get(`${production.origin}/dev/parts`)).status()).toBe(404);
	});

	test('the page carries no demo bar and no list of demo people', async ({ request }) => {
		const html = await (await request.get(`${production.origin}/today`)).text();
		expect(html).not.toContain('demo-person');
		expect(html).not.toContain('demo-ronnie');
	});
});
