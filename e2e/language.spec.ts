import { expect, test } from '@playwright/test';
import { memberFor } from './pages/demo.ts';
import { MePage } from './pages/me.ts';
import { Shell } from './pages/shell.ts';
import { words, type Locale } from './pages/words.ts';

test.describe('language', () => {
	test('a member’s own choice wins over the browser’s, and stays', async ({ page }, info) => {
		const name = memberFor(info);
		const shell = new Shell(page);
		const me = new MePage(page);
		await shell.goto('me');
		await shell.signInAs(name);
		await expect(me.heading).toHaveText(name);

		const start = (await page.locator('html').getAttribute('lang')) as Locale;
		const other: Locale = start === 'he' ? 'en' : 'he';

		await me.chooseLanguage(other);
		await expect(page.locator('html')).toHaveAttribute('dir', other === 'he' ? 'rtl' : 'ltr');
		await expect(me.said).toHaveText(words(other)('me.languageSaved'));
		await expect(shell.link('today')).toHaveText(words(other)('nav.today'));

		await page.reload();
		await expect(page.locator('html')).toHaveAttribute('lang', other);

		// Put it back, so the demo person is as they were.
		await me.chooseLanguage(start);
		await expect(shell.link('today')).toHaveText(words(start)('nav.today'));
	});
});
