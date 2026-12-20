import type { Locator, Page } from '@playwright/test';

export class PartsPage {
	readonly sections: Locator;
	readonly openSheet: Locator;
	readonly sheet: Locator;
	readonly sheetClose: Locator;
	readonly showToast: Locator;
	readonly toasts: Locator;
	readonly states: Locator;

	constructor(readonly page: Page) {
		this.sections = page.locator('main section > h2');
		this.openSheet = page.locator('main button[aria-haspopup="dialog"]');
		this.sheet = page.locator('dialog');
		this.sheetClose = this.sheet.locator('button.close');
		this.showToast = page.locator('#p-toast + .row button').first();
		this.toasts = page.locator('.toasts .toast');
		this.states = page.locator('main [data-state]');
	}

	async goto() {
		await this.page.goto('/dev/parts');
	}
}
