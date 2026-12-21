// The hall, as a member sees it: the partner, the tables, the room bar, and talk.
import type { Locator, Page } from '@playwright/test';
import type { words } from './words.ts';

type T = ReturnType<typeof words>;

export class Hall {
	constructor(
		readonly page: Page,
		readonly t: T
	) {}

	async goto(cohort?: string) {
		await this.page.goto(cohort ? `/hall?c=${cohort}` : '/hall');
		await this.page.locator('main h1').waitFor();
	}

	get partner(): Locator {
		return this.page.locator('[data-partner]');
	}
	get partnerWhere(): Locator {
		return this.page.locator('[data-partner-where]');
	}
	async sitWithPartner(names: string) {
		await this.partner.getByRole('button', { name: this.t('hall.sitWith', { names }) }).click();
	}

	table(room: string): Locator {
		return this.page.locator(`[data-table="${room}"]`);
	}
	/** The open tables someone started, as they show to others. */
	get openTables(): Locator {
		return this.page.locator('[data-table^="open-"]');
	}
	async startTable() {
		await this.page.locator('[data-table="new"]').click();
	}

	channel(ch: string): Locator {
		return this.page.locator(`[data-channel="${ch}"]`);
	}
}

/** The bar of the table I sit at, on every page. */
export class RoomBar {
	readonly root: Locator;
	constructor(
		readonly page: Page,
		readonly t: T
	) {
		this.root = page.locator('section.bar');
	}
	get people(): Locator {
		return this.root.locator('.people .who');
	}
	get room(): Promise<string | null> {
		return this.root.getAttribute('data-room');
	}
	get lead(): Locator {
		return this.root.locator('.lead');
	}
	get notice(): Locator {
		return this.root.getByRole('alert');
	}
	async takeLead() {
		await this.root.getByRole('button', { name: this.t('room.lead'), exact: true }).click();
		await this.lead.filter({ hasText: this.t('room.leading') }).waitFor();
	}
	async getUp() {
		await this.root.getByRole('button', { name: this.t('room.leave') }).click();
		await this.root.waitFor({ state: 'detached' });
	}
}

/** One channel. */
export class Talk {
	constructor(
		readonly page: Page,
		readonly t: T
	) {}

	async goto(ch: string, cohort?: string) {
		await this.page.goto(`/hall/${ch}${cohort ? `?c=${cohort}` : ''}`);
		await this.page.locator('main h1, h1').first().waitFor();
	}

	get box(): Locator {
		return this.page.getByRole('textbox', { name: this.t('talk.write') });
	}

	/** Write and send; returns once the server has the message, which shows `shows`. */
	async say(body: string, shows = body.split('\n')[0]) {
		await this.box.fill(body);
		await this.page.getByRole('button', { name: this.t('talk.send') }).click();
		await this.page.locator('[data-message]:not(.pending)', { hasText: shows }).waitFor();
	}

	message(text: string): Locator {
		return this.page.locator('[data-message]', { hasText: text });
	}

	async reply(to: Locator, body: string) {
		await to.getByRole('button', { name: this.t('talk.reply') }).click();
		await this.say(body);
	}

	async edit(found: Locator, body: string) {
		// While it is being edited, its words are in a box: hold on to it by its id.
		const m = this.page.locator(`[data-message="${await found.getAttribute('data-message')}"]`);
		await m.getByRole('button', { name: this.t('talk.edit') }).click();
		await m.getByRole('textbox', { name: this.t('talk.edit') }).fill(body);
		await m.getByRole('button', { name: this.t('talk.save') }).click();
	}

	/** The menu on someone else's message: hide, report, block. */
	async more(m: Locator, action: string) {
		await m.locator('summary').click();
		await m.getByRole('button', { name: action }).click();
	}

	async report(m: Locator, why: string) {
		await this.more(m, this.t('talk.report'));
		const sheet = this.page.getByRole('dialog');
		await sheet.getByRole('textbox', { name: this.t('report.why') }).fill(why);
		const sent = this.page.waitForResponse((r) => r.url().endsWith('/api/command') && r.ok());
		await sheet.getByRole('button', { name: this.t('report.send') }).click();
		await sent;
	}
}
