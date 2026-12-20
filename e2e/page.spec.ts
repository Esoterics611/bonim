// Phase 3: the page. A member reads a lesson, sees notes and questions on each paragraph,
// and asks their own. Each project signs in as its own people (pages/demo.ts).
import { expect, test } from '@playwright/test';
import { memberFor } from './pages/demo.ts';
import { COURSE, LESSON, LessonPage } from './pages/lesson.ts';
import { Shell } from './pages/shell.ts';
import { isPhone, localeOf, words } from './pages/words.ts';

test.describe('the lesson page', () => {
	test('reads as text, with the guide’s notes on their paragraph', async ({ page }, info) => {
		const t = words(localeOf(info));
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(memberFor(info));
		const lesson = new LessonPage(page, isPhone(info));
		await lesson.goto();

		await expect(lesson.heading).toHaveText(localeOf(info) === 'he' ? 'רל"א שערים' : 'The 231 gates');
		await expect(lesson.block('ship')).toContainText(t('page.ship'));
		await lesson.openNotes('three-ways');
		await expect(lesson.notes('three-ways')).toBeVisible();
		// Code and file names read left to right, also in Hebrew.
		await expect(lesson.block('gates-program').locator('pre')).toHaveAttribute('dir', 'ltr');
	});

	test('a question appears for another member without reloading', async ({ browser }, info) => {
		const open = async (name: string) => {
			const context = await browser.newContext({ ...info.project.use });
			const page = await context.newPage();
			await new Shell(page).goto('today');
			await new Shell(page).signInAs(name);
			const lesson = new LessonPage(page, isPhone(info));
			await lesson.goto();
			return { context, lesson };
		};
		const asker = await open(memberFor(info, 0));
		const reader = await open(memberFor(info, 1));
		const body = `Why is the fold a line? ${info.project.name} ${Date.now()}`;

		await asker.lesson.ask('the-fold', body);
		await expect(asker.lesson.question('the-fold', body)).toBeVisible();

		await reader.lesson.openQuestions('the-fold');
		await expect(reader.lesson.question('the-fold', body)).toBeVisible();
		await asker.context.close();
		await reader.context.close();
	});

	test('a question kept from an earlier cohort shows that cohort', async ({ page }, info) => {
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(memberFor(info, 2));
		const lesson = new LessonPage(page, isPhone(info));
		await lesson.goto();
		await lesson.openQuestions('every-pair');
		await expect(lesson.questions('every-pair').locator('[data-kept]')).toContainText('Cohort 0');
	});

	test('beside the text, each group starts level with its paragraph', async ({ page }, info) => {
		test.skip(isPhone(info), 'Phones show notes in place');
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(memberFor(info));
		const lesson = new LessonPage(page, false);
		await lesson.goto();
		const group = lesson.group('guide', 'three-ways');
		await expect(group).toHaveCSS('position', 'absolute');
		const [g, b] = [await group.boundingBox(), await lesson.block('three-ways').boundingBox()];
		expect(Math.abs(g!.y - b!.y)).toBeLessThan(2);

		// No two groups overlap.
		const boxes = await page.locator('[data-col="guide"] > [data-for]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.top, r.bottom]));
		boxes.slice(1).forEach(([top], i) => expect(top).toBeGreaterThanOrEqual(boxes[i][1]));
	});

	test('by keyboard: from a paragraph to its notes and back', async ({ page }, info) => {
		test.skip(isPhone(info), 'On a phone the tabs are buttons under the paragraph');
		const t = words(localeOf(info));
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(memberFor(info));
		const lesson = new LessonPage(page, false);
		await lesson.goto();
		const skip = lesson.block('three-ways').getByRole('link', { name: t('page.toThread') });
		await skip.focus();
		await page.keyboard.press('Enter');
		await expect(lesson.group('guide', 'three-ways')).toBeFocused();
		const back = lesson.group('guide', 'three-ways').getByRole('link', { name: t('page.backToText') });
		await back.focus();
		await page.keyboard.press('Enter');
		await expect(lesson.block('three-ways')).toBeFocused();
	});

	test('a question written offline is sent when the connection is back', async ({ page, context }, info) => {
		test.skip(info.project.name !== 'phone-en', 'Once is enough');
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(memberFor(info, 2));
		const lesson = new LessonPage(page, true);
		await lesson.goto();
		const body = `Asked on a train ${Date.now()}`;
		await context.setOffline(true);
		await lesson.ask('rows', body);
		await expect(lesson.page.getByText(words('en')('page.waiting'))).toBeVisible();
		await context.setOffline(false);
		await page.evaluate(() => window.dispatchEvent(new Event('online')));
		await expect(lesson.question('rows', body).and(page.locator('[data-question]'))).toBeVisible();
	});
});

test.describe('who may read it', () => {
	test('someone not signed in gets neither the page, nor its data, nor its pictures', async ({ request }) => {
		const page = await request.get(`/learn/${COURSE}/${LESSON}`, { maxRedirects: 0 });
		expect(page.status()).toBe(303);
		const data = await request.get(`/learn/${COURSE}/${LESSON}/__data.json`);
		expect(await data.text()).not.toContain('Book of Combination');
		expect((await request.get(`/learn/${COURSE}/${LESSON}/events`)).status()).toBe(401);
		expect((await request.get(`/learn/${COURSE}/img/gates22.svg`)).status()).toBe(404);
	});
});

test('at slow 3G the lesson text reads in under three seconds', async ({ page }, info) => {
	test.skip(info.project.name !== 'phone-en', 'Measured once, on a phone');
	await new Shell(page).goto('today');
	await new Shell(page).signInAs(memberFor(info));
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Network.enable');
	await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
	// Chrome's "Slow 3G": 400 ms round trip, about 50 KB a second down.
	await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
	const lesson = new LessonPage(page, true);
	const start = Date.now();
	await page.goto(`/learn/${COURSE}/${LESSON}`, { waitUntil: 'commit' });
	await expect(lesson.block('the-book')).toBeVisible();
	const ms = Date.now() - start;
	console.log(`lesson text at slow 3G: ${ms} ms`);
	expect(ms).toBeLessThan(3000);
});
