// Phase 4: the live session. A guide leads two members through a page, with the browser's
// fake camera and microphone. One member follows the guide; the other turned following off.
// Each project uses its own lesson, so projects running at once never share a room.
import { expect, test, type Browser, type TestInfo } from '@playwright/test';
import { sendCommand } from './pages/api.ts';
import { memberFor, OWNER } from './pages/demo.ts';
import { COURSE, LessonPage } from './pages/lesson.ts';
import { LiveRoom } from './pages/live.ts';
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

async function person(browser: Browser, info: TestInfo, name: string, lessonId: string) {
	const context = await browser.newContext({ ...info.project.use, permissions: ['camera', 'microphone'] });
	const page = await context.newPage();
	await new Shell(page).goto('today');
	await new Shell(page).signInAs(name);
	const lesson = new LessonPage(page, isPhone(info));
	// Words in the language the page is in: a person's own setting comes before the browser's.
	const t = words((await page.locator('html').getAttribute('lang')) === 'he' ? 'he' : 'en');
	return { context, page, lesson, t, live: new LiveRoom(page, t, isPhone(info)), open: () => lesson.goto(COURSE, lessonId) };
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
