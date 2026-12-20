import type { Locator, Page } from '@playwright/test';
import type { Locale } from './words.ts';

export class MePage {
	readonly heading: Locator;
	readonly said: Locator;

	constructor(readonly page: Page) {
		this.heading = page.locator('main h1');
		this.said = page.locator('main .language [role="status"]');
	}

	async goto() {
		await this.page.goto('/me');
	}

	language(locale: Locale): Locator {
		return this.page.locator(`main .language button[lang="${locale}"]`);
	}

	async chooseLanguage(locale: Locale) {
		await this.language(locale).click();
		await this.page.locator(`html[lang="${locale}"]`).waitFor({ state: 'attached' });
		await this.language(locale).and(this.page.locator('[aria-pressed="true"]')).waitFor();
	}
}
