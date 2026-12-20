import { expect, test } from '@playwright/test';
import { memberFor, OWNER } from './pages/demo.ts';
import { MePage } from './pages/me.ts';
import { Shell } from './pages/shell.ts';
import { localeOf, words } from './pages/words.ts';

test.describe('the demo bar on the laptop stage', () => {
	test('switches between people and back to nobody', async ({ page }, info) => {
		const t = words(localeOf(info));
		const shell = new Shell(page);
		const me = new MePage(page);
		await shell.goto('me');
		await expect(me.heading).toHaveText(t('me.visitor'));

		await shell.signInAs(OWNER);
		await expect(me.heading).toHaveText(OWNER);
		await shell.signInAs(memberFor(info, 2));
		await expect(me.heading).toHaveText(memberFor(info, 2));

		await shell.signOut();
		await expect(page).toHaveURL(/\/me$/);
		await expect(me.heading).toBeVisible();
		await expect(shell.demoPerson).toHaveValue('');
	});

	test('lists the guide and twelve members', async ({ page }) => {
		const shell = new Shell(page);
		await shell.goto('today');
		// Nobody, the guide, and twelve members in three crews.
		await expect(shell.demoPerson.locator('option')).toHaveCount(14);
	});
});
