import { expect, test } from '@playwright/test';
import { PLACES, Shell } from './pages/shell.ts';
import { acceptLanguage, isPhone, localeOf, words } from './pages/words.ts';

test.describe('the shell', () => {
	test('opens on Today', async ({ page }, info) => {
		const t = words(localeOf(info));
		const shell = new Shell(page);
		await shell.goto('/');
		await expect(page).toHaveURL(/\/today$/);
		await expect(shell.heading).toHaveText(t('today.title'));
	});

	test('every place has its name, its words and its link marked', async ({ page }, info) => {
		const t = words(localeOf(info));
		const shell = new Shell(page);
		await shell.goto('today');
		for (const place of PLACES.filter((p) => p !== 'me')) {
			await shell.open(place);
			await expect(shell.heading).toHaveText(t(`${place}.title`));
			await expect(shell.link(place)).toHaveAttribute('aria-current', 'page');
			await expect(shell.link(place)).toHaveText(t(`nav.${place}`));
			await expect(page).toHaveTitle(new RegExp(`^${t(`nav.${place}`)} · `));
		}
		await shell.open('me');
		await expect(shell.heading).toHaveText(t('me.visitor'));
	});

	test('the first byte already has the language and direction', async ({ request }, info) => {
		const locale = localeOf(info);
		const html = await (await request.get('/today', { headers: acceptLanguage(info) })).text();
		expect(html).toContain(`<html lang="${locale}" dir="${locale === 'he' ? 'rtl' : 'ltr'}">`);
	});

	test('a phone gets the bottom bar, a computer gets the yellow rail', async ({ page }, info) => {
		const shell = new Shell(page);
		await shell.goto('today');
		if (isPhone(info)) {
			await expect(shell.bar).toBeVisible();
			await expect(shell.rail).toBeHidden();
		} else {
			await expect(shell.rail).toBeVisible();
			await expect(shell.bar).toBeHidden();
			await expect(shell.rail).toHaveCSS('background-color', 'rgb(255, 206, 31)');
		}
	});

	test('the rail is on the side a line starts from', async ({ page }, info) => {
		test.skip(isPhone(info), 'Phones have no rail');
		const shell = new Shell(page);
		await shell.goto('today');
		const box = (await shell.rail.boundingBox())!;
		const width = page.viewportSize()!.width;
		if (localeOf(info) === 'he') expect(box.x + box.width).toBeCloseTo(width, 0);
		else expect(box.x).toBe(0);
	});

	test('every place link is at least 44 px each way', async ({ page }) => {
		const shell = new Shell(page);
		await shell.goto('today');
		for (const place of PLACES) {
			const box = (await shell.link(place).boundingBox())!;
			expect(box.width, place).toBeGreaterThanOrEqual(44);
			expect(box.height, place).toBeGreaterThanOrEqual(44);
		}
	});

	test('a page that does not exist says so in the page’s language', async ({ page }, info) => {
		const t = words(localeOf(info));
		const response = await page.goto('/no-such-place');
		expect(response?.status()).toBe(404);
		await expect(new Shell(page).heading).toHaveText(t('error.notFound'));
	});
});
