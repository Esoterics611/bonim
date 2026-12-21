// The live session around the lesson page (src/lib/app/live/Live.svelte). Selectors live here only.
import type { Locator, Page } from '@playwright/test';
import type { words } from './words.ts';

type T = ReturnType<typeof words>;

export class LiveRoom {
	readonly before: Locator;
	readonly room: Locator;
	readonly faces: Locator;
	readonly picture: Locator;
	readonly floor: Locator;

	constructor(
		readonly page: Page,
		readonly t: T,
		readonly phone: boolean
	) {
		this.before = page.locator('.before');
		this.room = page.locator('aside.room');
		this.faces = this.room.locator('.faces li');
		this.picture = this.room.locator('.stage video');
		this.floor = this.room.locator('.floor');
	}

	/** Through the check: camera and microphone from the browser's fake devices. A member may say no to recording their voice. */
	async comeIn(options: { voice?: boolean } = {}) {
		await this.before.getByRole('button', { name: this.t('live.enter') }).click();
		const check = this.page.getByRole('dialog', { name: this.t('live.check') });
		await check.locator('video').waitFor();
		if (options.voice !== undefined) {
			const voice = check.getByRole('checkbox', { name: this.t('live.voice') });
			if ((await voice.isChecked()) !== options.voice) {
				const saved = this.page.waitForResponse((r) => r.url().endsWith('/api/command') && r.request().postData()?.includes('setVoice') === true);
				await voice.click();
				await saved;
			}
		}
		await check.getByRole('button', { name: this.t('live.enter') }).click();
		await this.room.waitFor();
	}

	/** In the room with sound and pictures, not only on the page. */
	async connected() {
		await this.page.locator('aside.room[data-phase="in"]').waitFor();
	}

	/** The badge everyone sees: "Live", or "Live, recording" while the guide's browser records. */
	get badge(): Locator {
		return this.room.locator('.status .badge');
	}

	/** After a crash: send what the last page kept. */
	get sendRest(): Locator {
		return this.page.getByRole('button', { name: this.t('live.recoverSend') });
	}

	control(key: Parameters<T>[0]): Locator {
		return this.room.locator('.controls').getByRole('button', { name: this.t(key) });
	}

	/** The guide's queue: beside the page on a computer, at the top of the chat sheet on a phone. */
	async queue(): Promise<Locator> {
		if (!this.phone) return this.room.locator('.queue-wide .queue');
		return (await this.chat()).locator('.queue');
	}

	/** On a phone, close the sheet so the page is in reach again. */
	async done() {
		if (this.phone) await this.page.keyboard.press('Escape');
	}

	async goLive() {
		await (await this.queue()).getByRole('button', { name: this.t('live.goLive') }).click();
		await (await this.queue()).getByRole('button', { name: this.t('live.end') }).waitFor();
		await this.done();
	}

	/** End the session, and wait until the server has ended it. */
	async end() {
		const ended = this.page.waitForResponse((r) => r.url().endsWith('/api/command') && (r.request().postData() ?? '').includes('"endLive"'));
		await (await this.queue()).getByRole('button', { name: this.t('live.end') }).click();
		await ended;
	}

	following(guide: string): Locator {
		return this.page.locator('main header').getByRole('button', { name: this.t('live.following', { name: guide }) });
	}

	follow(guide: string): Locator {
		return this.page.locator('main header').getByRole('button', { name: this.t('live.follow', { name: guide }) });
	}

	/** "Go to your tables", and the call back. */
	async toTables(on: boolean) {
		await (await this.queue()).getByRole('button', { name: this.t(on ? 'live.toTables' : 'live.callBack') }).click();
		await (await this.queue()).getByRole('button', { name: this.t(on ? 'live.callBack' : 'live.toTables') }).waitFor();
		await this.done();
	}

	/** A member, sent to the tables, goes to their crew's table. */
	async goToTable() {
		await this.page.locator('[data-go-tables]').getByRole('button').click();
	}

	async giveFloor(to: string) {
		await (await this.queue()).locator('.row', { hasText: to }).getByRole('button', { name: this.t('live.giveFloor') }).click();
		await this.done();
	}

	/** The chat: beside the page on a computer, in a sheet on a phone. */
	async chat(): Promise<Locator> {
		if (!this.phone) return this.room.locator('.chat-wide');
		const sheet = this.page.getByRole('dialog', { name: this.t('live.chat') });
		if (!(await sheet.isVisible())) await this.control('live.chat').click();
		return sheet;
	}

	async say(body: string) {
		const chat = await this.chat();
		await chat.getByRole('textbox', { name: this.t('live.message') }).fill(body);
		await chat.getByRole('button', { name: this.t('live.send') }).click();
	}
}
