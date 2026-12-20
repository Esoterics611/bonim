import { expect, test } from '@playwright/test';
import { PartsPage } from './pages/parts.ts';
import { localeOf, words } from './pages/words.ts';

test.describe('parts on /dev/parts', () => {
	test('shows every part', async ({ page }, info) => {
		const t = words(localeOf(info));
		const parts = new PartsPage(page);
		await parts.goto();
		await expect(parts.sections).toHaveText([
			t('parts.buttons'), t('parts.inputs'), t('parts.avatars'), t('parts.chips'),
			t('parts.sheet'), t('parts.toast'), t('parts.states')
		]);
		await expect(parts.states).toHaveCount(4);
		for (const kind of ['empty', 'loading', 'working', 'failed']) {
			await expect(page.locator(`main [data-state="${kind}"]`)).toBeVisible();
		}
	});

	test('the sheet opens, closes with Escape, and gives focus back', async ({ page }, info) => {
		const t = words(localeOf(info));
		const parts = new PartsPage(page);
		await parts.goto();
		await parts.openSheet.click();
		await expect(parts.sheet).toBeVisible();
		await expect(parts.sheet.getByRole('heading')).toHaveText(t('sample.ask'));
		await page.keyboard.press('Escape');
		await expect(parts.sheet).toBeHidden();
		await expect(parts.openSheet).toBeFocused();
	});

	test('a toast is read out and can be closed', async ({ page }, info) => {
		const t = words(localeOf(info));
		const parts = new PartsPage(page);
		await parts.goto();
		await parts.showToast.click();
		await expect(parts.toasts).toHaveText(t('parts.toastDone'));
		await expect(page.locator('.toasts')).toHaveAttribute('aria-live', 'polite');
		await parts.toasts.getByRole('button').click();
		await expect(parts.toasts).toHaveCount(0);
	});
});
