// The frame every place shares: the rail or the bottom bar, the demo bar, the page title.
import type { Locator, Page } from '@playwright/test';
import { uidOf } from './demo.ts';

export type Place = 'today' | 'learn' | 'build' | 'hall' | 'me';
export const PLACES: Place[] = ['today', 'learn', 'build', 'hall', 'me'];

export class Shell {
	readonly rail: Locator;
	readonly bar: Locator;
	readonly heading: Locator;
	readonly demoPerson: Locator;

	constructor(readonly page: Page) {
		this.rail = page.locator('nav.rail-nav');
		this.bar = page.locator('nav.bar-nav');
		this.heading = page.locator('main h1');
		this.demoPerson = page.locator('#demo-person');
	}

	async goto(place: Place | '/') {
		await this.page.goto(place === '/' ? '/' : `/${place}`);
	}

	/** The places as the person sees them: the rail on a computer, the bar on a phone. */
	nav(): Locator {
		return this.page.locator('nav.rail-nav:visible, nav.bar-nav:visible');
	}

	link(place: Place): Locator {
		return this.nav().locator(`a[data-place="${place}"]`);
	}

	async open(place: Place) {
		await this.link(place).click();
		await this.page.waitForURL(`**/${place}`);
	}

	/** Sign in with the demo bar, the way a person on the laptop stage does. */
	async signInAs(name: string) {
		await this.choose(uidOf(name));
	}

	async signOut() {
		await this.choose('');
	}

	private async choose(uid: string) {
		await this.demoPerson.selectOption(uid);
		// The page drawn after signing in marks the person in its HTML; choosing only sets the value.
		await this.demoPerson.locator(`option[value="${uid}"][selected]`).waitFor({ state: 'attached' });
	}
}
