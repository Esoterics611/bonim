// The replay of a live session on the lesson page (src/lib/app/lesson/Replay.svelte),
// and the guide desk's recordings (src/routes/desk). Selectors live here only.
import { expect, type Locator, type Page } from '@playwright/test';
import type { LessonPage } from './lesson.ts';
import type { words } from './words.ts';

type T = ReturnType<typeof words>;

export class Replay {
	readonly bar: Locator;
	readonly label: Locator;
	readonly time: Locator;
	readonly place: Locator;
	readonly playing: Locator;

	constructor(
		readonly page: Page,
		readonly t: T
	) {
		this.bar = page.locator('section.replay');
		this.label = this.bar.locator('.label');
		this.time = this.bar.locator('.time');
		this.place = this.bar.getByRole('slider', { name: t('replay.place') });
		this.playing = page.locator('article.text .block.playing');
	}

	/** How far the page reaches past the side of the screen, in pixels: 0 when it fits. */
	overflow(): Promise<number> {
		return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	}

	button(key: Parameters<T>[0], vars?: Record<string, string | number>): Locator {
		return this.bar.getByRole('button', { name: this.t(key, vars) });
	}

	/** The pill that names the speed. */
	speed(n: string): Locator {
		return this.bar.getByRole('button', { name: `${this.t('replay.speed')} ${n}×` });
	}

	/** Tap a paragraph's words, as a member does. */
	async tap(lesson: LessonPage, id: string) {
		await lesson.block(id).locator('.md').click({ position: { x: 8, y: 8 } });
	}

	/** Where each paragraph plays from: its "Play from" buttons, kept for the keyboard. */
	async times(lesson: LessonPage, id: string): Promise<number[]> {
		const names = await lesson.block(id).locator('.from button').allTextContents();
		return names.map((n) => {
			const [m, s] = /(\d+):(\d\d)/.exec(n)!.slice(1).map(Number);
			return m * 60 + s;
		});
	}

	/** The player that is sounding now, and where it is. `sounding`: playing, with its place found. */
	media(): Promise<{ at: number; paused: boolean; sounding: boolean; rate: number; src: string; picture: boolean }> {
		return this.bar.evaluate((el) => {
			const video = el.querySelector('video.shown') as HTMLVideoElement | null;
			const m = (video ?? el.querySelector('audio')) as HTMLMediaElement;
			const sounding = !m.paused && !m.seeking && m.readyState >= m.HAVE_FUTURE_DATA;
			return { at: m.currentTime, paused: m.paused, sounding, rate: m.playbackRate, src: m.currentSrc, picture: !!video };
		});
	}

	/** Wait until the player sounds, then say where. */
	async soundingAt(): Promise<number> {
		await expect.poll(async () => (await this.media()).sounding).toBe(true);
		return (await this.media()).at;
	}

	async jumpList(): Promise<Locator> {
		await this.button('replay.jump').click();
		return this.page.getByRole('dialog', { name: this.t('replay.jump') });
	}
}

/** The desk's recordings: one row for each session that ended. */
export class DeskRecordings {
	constructor(
		readonly page: Page,
		readonly t: T
	) {}

	async goto() {
		await this.page.goto('/desk');
		await this.page.locator('#recordings-title').waitFor();
	}

	row(liveId: string): Locator {
		return this.page.locator(`[data-recording="${liveId}"]`);
	}

	state(liveId: string): Locator {
		return this.row(liveId).locator('.rec-state');
	}

	/** The desk's answer to one of its forms. */
	#answer(action: string) {
		return this.page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith(`?/${action}`));
	}

	async cut(liveId: string, from: string, to: string) {
		const row = this.row(liveId);
		await row.locator('summary', { hasText: this.t('desk.recCut') }).click();
		await row.getByLabel(this.t('desk.recCutFrom')).fill(from);
		await row.getByLabel(this.t('desk.recCutTo')).fill(to);
		const answered = this.#answer('cutRecording');
		await row.locator('form.cut').getByRole('button', { name: this.t('desk.recCut') }).click();
		await answered;
	}

	async attach(liveId: string, file: string) {
		const row = this.row(liveId);
		await row.locator('summary', { hasText: this.t('desk.recAttach') }).click();
		await row.locator('input[type="file"]').setInputFiles(file);
	}

	async lineUp(liveId: string, at: string) {
		const row = this.row(liveId);
		await row.locator('summary', { hasText: this.t('desk.recLineUp') }).click();
		await row.getByRole('textbox', { name: this.t('desk.recLineUp') }).fill(at);
		const answered = this.#answer('alignRecording');
		await row.getByRole('button', { name: this.t('desk.recLineUpSave') }).click();
		await answered;
	}

	/** Delete, saying yes to "Are you sure?". */
	async remove(liveId: string) {
		this.page.once('dialog', (d) => void d.accept());
		const answered = this.#answer('deleteRecording');
		await this.row(liveId).getByRole('button', { name: this.t('desk.recDelete') }).click();
		await answered;
	}
}
