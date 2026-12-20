import { expect, test } from '@playwright/test';
import { sendCommand } from './pages/api.ts';
import { memberFor } from './pages/demo.ts';
import { Shell } from './pages/shell.ts';
import { acceptLanguage, localeOf, words } from './pages/words.ts';

const newCohort = {
	type: 'createCohort',
	name: 'Cohort 2',
	courseIds: ['build-with-ai'],
	startsOn: '2027-03-07',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON'
};

test.describe('POST /api/command', () => {
	test('asks a visitor to sign in, in their language', async ({ page }, info) => {
		await new Shell(page).goto('today');
		const response = await sendCommand(page.request, `visitor-${info.project.name}`, { type: 'setLocale', locale: 'en' }, 'application/json', acceptLanguage(info));
		expect(response.status()).toBe(401);
		expect(await response.json()).toMatchObject({
			ok: false,
			error: 'refused.signIn',
			message: words(localeOf(info))('refused.signIn')
		});
	});

	test('takes only JSON', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		await shell.signInAs(memberFor(info, 1));
		const command = { type: 'setLocale', locale: 'en' };

		// A type a form on another site could send is stopped by SvelteKit before it reaches us.
		const asForm = await sendCommand(page.request, `text-${info.project.name}`, command, 'text/plain');
		expect(asForm.status()).toBe(403);

		const asXml = await sendCommand(page.request, `xml-${info.project.name}`, command, 'application/xml');
		expect(asXml.status()).toBe(415);
		expect((await asXml.json()).error).toBe('refused.badInput');
	});

	test('does a request once, however many times it is sent', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		await shell.signInAs(memberFor(info, 1));
		const id = `twice-${info.project.name}-${Date.now()}`;
		const locale = localeOf(info) === 'he' ? 'en' : 'he';

		const first = await (await sendCommand(page.request, id, { type: 'setLocale', locale })).json();
		const second = await (await sendCommand(page.request, id, { type: 'setLocale', locale })).json();

		expect(first).toMatchObject({ ok: true, repeated: false });
		expect(second).toEqual({ ...first, repeated: true });
	});

	test('refuses a member who tries to make a cohort, and says why', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		await shell.signInAs(memberFor(info, 2));
		const response = await sendCommand(page.request, `cohort-${info.project.name}-${Date.now()}`, newCohort);
		expect(response.status()).toBe(403);
		expect((await response.json()).error).toBe('refused.notOwner');
	});

	test('refuses a command it does not know', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		await shell.signInAs(memberFor(info, 2));
		const response = await sendCommand(page.request, `unknown-${info.project.name}`, { type: 'deleteEverything' });
		expect(response.status()).toBe(400);
		expect((await response.json()).error).toBe('refused.badInput');
	});
});
