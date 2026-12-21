// Phase 4: the live session. A guide leads two members through a page, with the browser's
// fake camera and microphone. One member follows the guide; the other turned following off.
// Phase 5: the session is recorded in the guide's browser and replayed on the page.
// Each project uses its own lesson, so projects running at once never share a room. The tests
// in this file run one after another, so a project's sessions never meet either.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, expect, test, type APIRequestContext, type Browser, type BrowserContextOptions, type Page, type TestInfo } from '@playwright/test';
import { sendCommand } from './pages/api.ts';
import { memberFor, OWNER } from './pages/demo.ts';
import { COURSE, LessonPage } from './pages/lesson.ts';
import { LiveRoom } from './pages/live.ts';
import { DeskRecordings, Replay } from './pages/replay.ts';
import { RoomBar } from './pages/hall.ts';
import { Shell } from './pages/shell.ts';
import { isPhone, words } from './pages/words.ts';

const LESSON_BY_PROJECT: Record<string, string> = {
	'phone-en': 'the-building-of-words',
	'phone-he': 'a-part-and-two-joined',
	'computer-en': 'the-round-reckoning',
	'computer-he': 'one-word-many-numbers'
};
const COHORT = 'demo-cohort';

test.use({ launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } });

/** The wall time in Jerusalem a few minutes from now, as the desk's form sends it. */
function jerusalemSoon(minutes: number): string {
	const p = Object.fromEntries(
		new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
			.formatToParts(new Date(Date.now() + minutes * 60_000))
			.map((x) => [x.type, x.value])
	);
	return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** The guide records on a computer, whatever the project (atlas/LIVE_SESSION.md, trap 6). */
const COMPUTER: BrowserContextOptions = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false };

async function person(browser: Browser, info: TestInfo, name: string, lessonId: string, use: BrowserContextOptions = info.project.use) {
	const context = await browser.newContext({ ...use, permissions: ['camera', 'microphone'] });
	const page = await context.newPage();
	await new Shell(page).goto('today');
	await new Shell(page).signInAs(name);
	const phone = use === info.project.use ? isPhone(info) : !!use.isMobile;
	const lesson = new LessonPage(page, phone);
	// Words in the language the page is in: a person's own setting comes before the browser's.
	const t = words((await page.locator('html').getAttribute('lang')) === 'he' ? 'he' : 'en');
	return { context, page, lesson, t, live: new LiveRoom(page, t, phone), open: () => lesson.goto(COURSE, lessonId) };
}

test('a guide leads two members through the page, one not following', async ({ browser }, info) => {
	test.setTimeout(120_000);
	const lessonId = LESSON_BY_PROJECT[info.project.name];
	const run = `${info.project.name}-${Date.now()}`;

	const guide = await person(browser, info, OWNER, lessonId);
	for (const [i, command] of [
		{ type: 'openLesson', cohortId: COHORT, courseId: COURSE, lessonId },
		{ type: 'planLive', cohortId: COHORT, courseId: COURSE, lessonId, startsLocal: jerusalemSoon(5), minutes: 60 }
	].entries()) {
		expect((await sendCommand(guide.page.request, `live-${i}-${run}`.slice(0, 64), command)).ok()).toBe(true);
	}
	await guide.open();
	await guide.live.comeIn();
	await guide.live.goLive();

	const follower = await person(browser, info, memberFor(info, 0), lessonId);
	const reader = await person(browser, info, memberFor(info, 1), lessonId);
	for (const m of [follower, reader]) {
		await m.open();
		await m.live.comeIn();
	}

	// Everyone is in the room, and the guide's picture reaches the members.
	for (const p of [guide, follower, reader]) await expect(p.live.faces).toHaveCount(3, { timeout: 20_000 });
	await expect(follower.live.picture).toBeVisible();
	await expect.poll(() => follower.live.picture.evaluate((v: HTMLVideoElement) => v.readyState), { timeout: 15_000 }).toBeGreaterThanOrEqual(2);

	// One member turns following off.
	await reader.live.following(OWNER).click();
	await expect(reader.live.follow(OWNER)).toBeVisible();

	// The guide makes the last paragraph "now": the follower's page goes there, the other stays.
	await guide.lesson.block('ship').click({ position: { x: 12, y: 12 } });
	for (const m of [follower, reader]) await expect(m.lesson.block('ship')).toHaveClass(/\bnow\b/);
	await expect(follower.lesson.block('ship')).toBeInViewport();
	await expect(reader.lesson.block('ship')).not.toBeInViewport();

	// A raised hand reaches the guide's queue; the guide gives the floor.
	await follower.live.control('live.handUp').click();
	await guide.live.giveFloor(memberFor(info, 0));
	await expect(follower.live.floor).toHaveText(follower.t('live.yourFloor'));

	// Chat, with a link, reaches everyone.
	const body = `Mine is up: https://example.org/${run}`;
	await reader.live.say(body);
	await expect((await follower.live.chat()).getByRole('link', { name: `https://example.org/${run}` })).toBeVisible();

	// "Go to your tables": a member goes to their crew's table, and comes back when called.
	await guide.live.toTables(true);
	await follower.live.goToTable();
	const bar = new RoomBar(follower.page, follower.t);
	await expect(bar.root).toHaveAttribute('data-room', /^crew-/, { timeout: 15_000 });
	await guide.live.toTables(false);
	await expect(bar.root).toHaveCount(0, { timeout: 15_000 });
	await expect(follower.page.getByText(follower.t('live.calledBack'))).toBeVisible();

	// The end closes the room for everyone.
	await guide.live.end();
	for (const m of [follower, reader]) await expect(m.live.room).toHaveCount(0, { timeout: 15_000 });

	for (const p of [guide, follower, reader]) await p.context.close();
});

test('the room rules hold at the door', async ({ browser }, info) => {
	test.skip(info.project.name !== 'computer-en', 'Rules, not screens: once is enough.');
	const run = `door-${Date.now()}`;
	const guide = await person(browser, info, OWNER, 'the-231-gates');
	const planned = await sendCommand(guide.page.request, `${run}-plan`, { type: 'planLive', cohortId: COHORT, courseId: COURSE, lessonId: 'the-231-gates', startsLocal: jerusalemSoon(10), minutes: 30 });
	const liveId = ((await planned.json()) as { paths: string[] }).paths.find((p) => p.includes('/live/'))!.split('/').pop()!;
	const member = await person(browser, info, memberFor(info, 2), 'the-231-gates');
	const ask = (cohortId: string) => member.page.request.post('/api/live/token', { data: { cohortId, liveId } });

	// Another cohort's room: the same answer as a room that does not exist.
	const other = await ask('another-cohort');
	expect(other.status()).toBe(403);
	expect((await other.json()).error).toBe('refused.notInCohort');

	// Their own room: a token that lets them speak and show a camera, not share a screen.
	const mine = await ask(COHORT);
	expect(mine.ok()).toBe(true);
	const claims = JSON.parse(Buffer.from((await mine.json()).token.split('.')[1], 'base64url').toString());
	expect(claims.video).toMatchObject({ room: `live_${COHORT}_${liveId}`, roomJoin: true, canPublishSources: ['camera', 'microphone'] });
	expect(claims.video.roomAdmin).toBeFalsy();
	expect(claims.exp - claims.nbf).toBeLessThanOrEqual(600);

	await sendCommand(guide.page.request, `${run}-cancel`, { type: 'cancelLive', cohortId: COHORT, liveId });
	for (const p of [guide, member]) await p.context.close();
});

// ── Phase 5: recording and replay ──────────────────────────────────

/** Each person's microphone plays a tone of its own, so the recording shows whose voice is in it. */
const TONE = { guide: 440, yes: 1000, no: 2500 };

/** Sound files for the fake microphones, and a file "from another recorder", made once. */
function media() {
	const dir = join(tmpdir(), 'bonim-e2e-media');
	mkdirSync(dir, { recursive: true });
	const make = (name: string, args: string[]) => {
		const file = join(dir, name);
		if (!existsSync(file)) execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, file]);
		return file;
	};
	// A tone that rises and falls three times a second, like speech: a steady one is taken for noise and filtered out.
	const tone = (hz: number) => make(`voice-${hz}.wav`, ['-f', 'lavfi', '-i', `aevalsrc=0.4*sin(2*PI*${hz}*t)*(0.5+0.5*sin(2*PI*3*t)):s=48000:d=5`, '-ac', '1']);
	return {
		guide: tone(TONE.guide),
		yes: tone(TONE.yes),
		no: tone(TONE.no),
		attach: make('other-recorder.mp4', ['-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=15:duration=8', '-f', 'lavfi', '-i', 'sine=frequency=660:duration=8', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest'])
	};
}

const withTone = (file: string) =>
	chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${file}`, '--autoplay-policy=no-user-gesture-required'] });

/**
 * `npm run worker`, as the guide would run it on the laptop. It makes every recording that is
 * waiting, and fails if any of them failed: the test looks only at its own.
 */
const runWorker = () => spawnSync(process.execPath, ['scripts/worker.ts'], { encoding: 'utf8', env: process.env });

const linksFor = (liveId: string) => `/api/recording/links?cohort=${COHORT}&live=${liveId}`;

/**
 * Run the worker until the recording is ready. A run from another project may be making it already,
 * and one run makes every recording that is waiting: on a busy machine that takes minutes.
 */
async function made(request: APIRequestContext, liveId: string) {
	await expect
		.poll(async () => (runWorker(), (await request.get(linksFor(liveId))).status()), { timeout: 240_000, intervals: [2_000] })
		.toBe(200);
}

/** How loud one tone is in a sound file, in dB. */
function loudness(file: string, hz: number): number {
	const out = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', `bandpass=f=${hz}:width_type=h:w=60,volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
	return Number(/mean_volume: (-?[\d.]+) dB/.exec(out)?.[1] ?? -200);
}

/** The guide's browser started a segment with this picture: its id. */
async function segmentStarted(page: Page, picture: 'camera' | 'none' | 'screen'): Promise<string> {
	const r = await page.waitForResponse((r) => r.url().endsWith('/api/command') && /"startSegment"/.test(r.request().postData() ?? '') && (r.request().postData() ?? '').includes(`"picture":"${picture}"`), { timeout: 30_000 });
	return (JSON.parse(r.request().postData()!) as { command: { segmentId: string } }).command.segmentId;
}

/** Ten seconds of a segment were kept and sent. */
const partSent = (page: Page, segmentId: string) => page.waitForResponse((r) => r.url().includes('/api/recording/part?') && r.url().includes(`segment=${segmentId}&`) && r.ok(), { timeout: 30_000 });

test.describe.serial('the session is kept and replayed', () => {
	let liveId = '';
	let lessonId = '';
	/** The paragraphs the guide made "now", in order. */
	const marked: string[] = [];

	test('the guide’s browser records it: segments, a crash, and only the voices that may be recorded', async ({}, info) => {
		test.setTimeout(420_000);
		lessonId = LESSON_BY_PROJECT[info.project.name];
		const run = `rec-${info.project.name}-${Date.now()}`;
		const files = media();
		const browsers = await Promise.all([withTone(files.guide), withTone(files.yes), withTone(files.no)]);
		const [guideBrowser, yesBrowser, noBrowser] = browsers;
		try {
			const guide = await person(guideBrowser, info, OWNER, lessonId, { ...info.project.use, ...COMPUTER });
			// The lesson is open (a repeat is fine) and a session is planned for it.
			await sendCommand(guide.page.request, `${run}-open`, { type: 'openLesson', cohortId: COHORT, courseId: COURSE, lessonId });
			const planned = await sendCommand(guide.page.request, `${run}-plan`, { type: 'planLive', cohortId: COHORT, courseId: COURSE, lessonId, startsLocal: jerusalemSoon(5), minutes: 60 });
			expect(planned.ok()).toBe(true);
			liveId = ((await planned.json()) as { paths: string[] }).paths.find((p) => p.includes('/live/'))!.split('/').pop()!;
			await guide.open();
			const blocks = await guide.lesson.text.locator('[data-block]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.block!));
			const mark = async (page: Page, i: number) => {
				await new LessonPage(page, false).block(blocks[i]).click({ position: { x: 12, y: 12 } });
				await expect(new LessonPage(page, false).block(blocks[i])).toHaveClass(/\bnow\b/);
				marked.push(blocks[i]);
			};

			// Go live starts the recording, with the guide's camera.
			const cameraId = await test.step('go live, recording', async () => {
				await guide.live.comeIn();
				const camera = segmentStarted(guide.page, 'camera');
				await guide.live.goLive();
				await expect(guide.live.badge).toHaveText(guide.t('live.recording'));
				return camera;
			});

			// One member lets their voice be recorded, one does not. Both can speak.
			const yesName = memberFor(info, 0);
			const [yes, no] = await test.step('one member says yes to their voice, one says no', async () => {
				const yes = await person(yesBrowser, info, yesName, lessonId);
				const no = await person(noBrowser, info, memberFor(info, 1), lessonId);
				await yes.open();
				await yes.live.comeIn({ voice: true });
				await no.open();
				await no.live.comeIn({ voice: false });
				for (const p of [guide, yes, no]) await expect(p.live.faces).toHaveCount(3, { timeout: 20_000 });
				// Everyone is told it is being recorded.
				await expect(no.live.badge).toHaveText(no.t('live.recording'));
				return [yes, no];
			});

			// Each paragraph is made "now" just after a part is sent, so paragraphs are ten seconds apart.
			await test.step('paragraphs, a question out loud, the camera off', async () => {
				await partSent(guide.page, cameraId);
				await mark(guide.page, 0);
				await partSent(guide.page, cameraId);
				// A question asked out loud: it goes in the replay's jump list.
				await yes.live.control('live.handUp').click();
				await guide.live.giveFloor(yesName);
				await mark(guide.page, 1);
				// The camera goes off: a recorder cannot change its picture, so a new segment starts.
				const soundOnly = segmentStarted(guide.page, 'none');
				await guide.live.control('live.camera').click();
				await partSent(guide.page, await soundOnly);
				await mark(guide.page, 2);
			});

			// The guide's tab crashes. At most the last ten seconds are lost.
			await test.step('the guide’s tab crashes and comes back', async () => {
				await guide.page.close({ runBeforeUnload: false });
				const again = await guide.context.newPage();
				const room = new LiveRoom(again, guide.t, false);
				await new LessonPage(again, false).goto(COURSE, lessonId);
				await expect(room.sendRest).toBeVisible();
				const back = segmentStarted(again, 'camera');
				await room.comeIn();
				await room.sendRest.click();
				const backId = await back;
				await expect(room.badge).toHaveText(guide.t('live.recording'));
				await partSent(again, backId);
				await mark(again, 3);
				await partSent(again, backId);
				await mark(again, 4);
				// The guide talks about the last paragraph too before ending.
				await partSent(again, backId);
				const last = again.waitForResponse((r) => r.url().endsWith('/api/command') && (r.request().postData() ?? '').includes('"finishSegment"') && (r.request().postData() ?? '').includes(`"segmentId":"${backId}"`));
				await room.end();
				await last;
			});

			// The worker makes it.
			await test.step('npm run worker', () => made(guide.context.request, liveId));

			// Whose voices are in it: the guide's and the member who said yes. Not the one who said no.
			const links = (await (await yes.page.request.get(linksFor(liveId))).json()) as { sound: string };
			const answer = await yes.page.request.get(links.sound, { headers: { range: 'bytes=0-' } });
			expect(answer.status()).toBe(206);
			const sound = info.outputPath('sound.m4a');
			writeFileSync(sound, await answer.body());
			const heard = { guide: loudness(sound, TONE.guide), yes: loudness(sound, TONE.yes), no: loudness(sound, TONE.no) };
			expect(heard.guide, JSON.stringify(heard)).toBeGreaterThan(-30);
			expect(heard.yes, JSON.stringify(heard)).toBeGreaterThan(-30);
			expect(heard.no, JSON.stringify(heard)).toBeLessThan(heard.yes - 25);

			// A copied link does nothing for anyone else: not another member, not someone signed out.
			expect((await no.page.request.get(links.sound)).status()).toBe(404);
			const stranger = await browsers[2].newContext({ baseURL: info.project.use.baseURL });
			expect((await stranger.request.get(links.sound)).status()).toBe(404);
			await stranger.close();
		} finally {
			// Stopped part way: the session still ends, so the next run starts clean. A repeat is refused, which is fine.
			const ending = browsers[0].contexts()[0]?.request;
			if (ending && liveId) await sendCommand(ending, `${run}-end`, { type: 'endLive', cohortId: COHORT, liveId });
			await Promise.all(browsers.map((b) => b.close()));
		}
	});

	test('a member who missed it taps a paragraph and hears what was said about it', async ({ browser }, info) => {
		test.setTimeout(120_000);
		const m = await person(browser, info, memberFor(info, 2), lessonId);
		await m.open();
		const replay = new Replay(m.page, m.t);
		await expect(replay.bar).toHaveAttribute('data-state', 'ready');
		await expect(replay.label).toHaveText(m.t('replay.tapParagraph'));
		expect(await replay.overflow()).toBe(0);

		// Each paragraph plays from where the guide was, in the order they were live.
		let before = -1;
		for (const id of marked) {
			const [at] = await replay.times(m.lesson, id);
			expect(at).toBeGreaterThanOrEqual(before);
			before = at;
			await replay.tap(m.lesson, id);
			await expect(replay.label).toHaveText(m.t('replay.fromHere'));
			// The place on the button is in whole seconds; the sound starts within two of it.
			expect(Math.abs((await replay.soundingAt()) - at)).toBeLessThan(2);
			await expect(replay.playing).toHaveAttribute('data-block', id);
		}

		// Faster, and the page follows the paragraph that was live.
		for (const now of ['1', '1.25', '1.5']) await replay.speed(now).click();
		expect((await replay.media()).rate).toBe(2);
		await replay.tap(m.lesson, marked[0]);
		await expect(replay.playing).toHaveAttribute('data-block', marked[1], { timeout: 20_000 });
		await expect(m.lesson.block(marked[1])).toBeInViewport();

		// The jump list: paragraphs and the question asked out loud.
		const jumps = await replay.jumpList();
		const aloud = jumps.getByRole('button', { name: new RegExp(m.t('replay.aloud', { name: memberFor(info, 0) })) });
		await expect(aloud).toBeVisible();
		await expect(jumps.locator('button.paragraph')).toHaveCount(marked.length);
		await aloud.click();
		await replay.soundingAt();

		// The picture, then sound only again.
		await replay.button('replay.picture').click();
		await expect.poll(async () => { const x = await replay.media(); return x.picture && x.sounding; }).toBe(true);
		await replay.button('replay.soundOnly').click();
		await expect.poll(async () => (await replay.media()).picture).toBe(false);

		// Kept for offline: with no connection, the page and the sound are still here.
		await replay.button('replay.keep').click();
		await expect(replay.bar.getByRole('button', { name: new RegExp(m.t('replay.kept')) })).toBeVisible({ timeout: 20_000 });
		await m.context.setOffline(true);
		await m.page.reload();
		await replay.tap(m.lesson, marked[1]);
		await expect.poll(async () => { const x = await replay.media(); return x.src.startsWith('blob:') && x.sounding; }).toBe(true);
		await m.context.setOffline(false);

		// Heard to the end, then one question: caught up.
		await m.page.reload();
		await replay.place.focus();
		await m.page.keyboard.press('End');
		await replay.button('replay.play').click();
		await expect(replay.bar.getByText(m.t('replay.writeOne'))).toBeVisible({ timeout: 15_000 });
		await m.lesson.ask(marked[1], `Heard it at ${Date.now()}. Why this paragraph next?`);
		await expect(replay.bar.getByText(m.t('replay.caughtUp'), { exact: true })).toBeVisible({ timeout: 15_000 });
		await m.context.close();
	});

	test('the guide cuts a stretch out, attaches a file from another recorder, lines it up, and deletes it', async ({ browser }, info) => {
		test.setTimeout(540_000);
		const g = await person(browser, info, OWNER, lessonId);
		const desk = new DeskRecordings(g.page, g.t);
		const seconds = async () => {
			const text = (await desk.state(liveId).textContent()) ?? '';
			const [mm, ss] = /(\d+):(\d\d)/.exec(text)!.slice(1).map(Number);
			return mm * 60 + ss;
		};
		await desk.goto();
		const ready = g.t('desk.recReady', { length: '' }).trim();
		await expect(desk.state(liveId)).toContainText(ready);
		const whole = await seconds();

		// A cut hides the original at once and makes new files without the stretch.
		await desk.cut(liveId, '0:02', '0:05');
		await expect(desk.state(liveId)).toHaveText(g.t('desk.recMaking'));
		await made(g.page.request, liveId);
		await desk.goto();
		expect(Math.abs((await seconds()) - (whole - 3))).toBeLessThanOrEqual(1);

		// A file from any recorder replaces it, and is lined up where the guide went live.
		await desk.attach(liveId, media().attach);
		await expect(desk.state(liveId)).toHaveText(g.t('desk.recMaking'), { timeout: 30_000 });
		await made(g.page.request, liveId);
		await desk.goto();
		await expect(desk.state(liveId)).toContainText(ready);
		expect(Math.abs((await seconds()) - 8)).toBeLessThanOrEqual(1);
		await desk.lineUp(liveId, '0:02');
		await expect(desk.state(liveId)).toContainText(ready);

		// Deleted: the files are gone, and a link from before opens nothing.
		const links = (await (await g.page.request.get(linksFor(liveId))).json()) as { sound: string };
		expect((await g.page.request.get(links.sound)).ok()).toBe(true);
		await desk.remove(liveId);
		await expect(desk.state(liveId)).toHaveText(g.t('desk.recNone'));
		expect((await g.page.request.get(links.sound)).status()).toBe(404);
		await g.context.close();
	});
});
