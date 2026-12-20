import { expect, test } from '@playwright/test';
import { Shell } from './pages/shell.ts';
import { localeOf, words } from './pages/words.ts';

test.describe('with no connection', () => {
	test('a place opened before can still be read', async ({ page, context }, info) => {
		const t = words(localeOf(info));
		const shell = new Shell(page);
		await shell.goto('today');
		await page.evaluate(() => navigator.serviceWorker.ready);
		await shell.goto('learn'); // opened once, so it is kept

		await context.setOffline(true);
		await page.reload();
		await expect(shell.heading).toHaveText(t('learn.title'));

		await page.goto('/hall'); // never opened
		await expect(page.getByText(words('en')('app.offline'))).toBeVisible();
		await context.setOffline(false);
	});
});
