// The lesson page (src/lib/app/lesson/LessonView.svelte). Selectors live here only.
import type { Locator, Page } from '@playwright/test';

export const COURSE = 'chochmat-hatzeruf';
export const LESSON = 'the-231-gates';

export class LessonPage {
	readonly heading: Locator;
	readonly text: Locator;

	constructor(
		readonly page: Page,
		readonly phone: boolean
	) {
		this.heading = page.locator('main h1');
		this.text = page.locator('main article.text');
	}

	/** Opens the lesson and waits until new questions arrive on their own. */
	async goto(course = COURSE, lesson = LESSON) {
		await this.page.goto(`/learn/${course}/${lesson}`);
		await this.page.locator('.lesson[data-live="on"]').waitFor({ state: 'attached' });
	}

	block(id: string): Locator {
		return this.page.locator(`#b-${id}`);
	}

	/** Phone: the yellow or blue tab under a paragraph. */
	tab(id: string, kind: 'note' | 'question' | 'ask'): Locator {
		return this.block(id).locator(`.tabs .tab.${kind}`);
	}

	/** Where a paragraph's questions are shown: in place on a phone, beside it on a computer. */
	questions(id: string): Locator {
		return this.phone ? this.page.locator(`#p-${id} [data-questions="${id}"]`) : this.page.locator(`[data-col="members"] [data-questions="${id}"], .members-band [data-questions="${id}"]`);
	}

	/** Where a paragraph's guide notes are shown. */
	notes(id: string): Locator {
		return this.phone ? this.page.locator(`#p-${id} [data-notes="${id}"]`) : this.page.locator(`[data-col="guide"] [data-notes="${id}"]`);
	}

	/** The group beside a paragraph on a computer. */
	group(col: 'guide' | 'members', id: string): Locator {
		return this.page.locator(`[data-col="${col}"] > [data-for="${id}"]`);
	}

	async openQuestions(id: string) {
		if (!this.phone) return;
		const tab = this.tab(id, 'question');
		await tab.waitFor();
		if ((await tab.getAttribute('aria-expanded')) !== 'true') await tab.click();
	}

	async openNotes(id: string) {
		if (this.phone) await this.tab(id, 'note').click();
	}

	/** Ask about a paragraph the way a person does. */
	async ask(id: string, body: string) {
		if (this.phone) {
			const tabs = this.block(id).locator('.tabs');
			const asked = tabs.locator('.tab.question');
			if (await asked.count()) {
				await this.openQuestions(id);
				await this.page.locator(`#p-${id} [data-ask-open="${id}"]`).click();
			} else {
				await tabs.locator('.tab.ask').first().click();
			}
		} else {
			await this.block(id).hover();
			await this.page.locator(`[data-ask-side="${id}"]`).click();
		}
		const form = this.page.locator(`form[data-ask="${id}"]:visible`);
		await form.locator('textarea').fill(body);
		await form.locator('button[type="submit"]').click();
	}

	question(id: string, body: string): Locator {
		return this.questions(id).locator('li', { hasText: body });
	}
}
