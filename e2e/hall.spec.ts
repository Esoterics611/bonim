// Phase 6: the hall. Between live sessions there is somewhere to go and someone there.
// Two people sit at a table and follow each other through a page; members talk, reply, edit,
// report and block; a guide hides; partners are made at the desk; and in a cohort under 18
// no adult stays in a room with one member. Each project uses its own people and tables.
import { expect, test, type Browser, type BrowserContextOptions, type TestInfo } from '@playwright/test';
import { memberFor, OWNER, uidOf } from './pages/demo.ts';
import { emulator } from './pages/doors.ts';
import { Hall, RoomBar, Talk } from './pages/hall.ts';
import { COURSE, LessonPage } from './pages/lesson.ts';
import { sendCommand } from './pages/api.ts';
import { Shell } from './pages/shell.ts';
import { isPhone, words } from './pages/words.ts';

const COHORT = 'demo-cohort';
const LESSON = 'the-231-gates';

test.use({ launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } });

async function person(browser: Browser, info: TestInfo, name: string, use: BrowserContextOptions = info.project.use) {
	const context = await browser.newContext({ ...use, permissions: ['microphone'] });
	const page = await context.newPage();
	const shell = new Shell(page);
	await shell.goto('today');
	await shell.signInAs(name);
	const t = words((await page.locator('html').getAttribute('lang')) === 'he' ? 'he' : 'en');
	return { name, context, page, shell, t, hall: new Hall(page, t), bar: new RoomBar(page, t), talk: new Talk(page, t), lesson: new LessonPage(page, isPhone(info)) };
}
type Person = Awaited<ReturnType<typeof person>>;

test('two people sit at a table, read the same page, and follow each other', async ({ browser }, info) => {
	test.setTimeout(120_000);
	const a = await person(browser, info, memberFor(info, 0));
	const b = await person(browser, info, memberFor(info, 1));
	expect((await sendCommand(a.page.request, `open-${info.project.name}-${Date.now()}`, { type: 'openLesson', cohortId: COHORT, courseId: COURSE, lessonId: LESSON })).status()).toBeLessThan(500);

	// A starts a table. B sees who is there before going in, and sits down.
	await a.hall.goto();
	await a.hall.startTable();
	await expect(a.bar.people).toHaveCount(1, { timeout: 15_000 });
	const room = (await a.bar.room)!;
	await b.hall.goto();
	await expect(b.hall.table(room).getByRole('img', { name: a.name })).toBeVisible({ timeout: 15_000 });
	await b.hall.table(room).click();
	for (const p of [a, b]) await expect(p.bar.people).toHaveCount(2, { timeout: 15_000 });

	// A leads, and opens a lesson: B's page goes there too, then to the paragraph A reads.
	await a.bar.takeLead();
	await expect(b.bar.lead).toHaveText(b.t('room.following', { name: a.name }));
	await a.shell.open('learn');
	await a.page.locator(`a[href^="/learn/${COURSE}/${LESSON}"]`).first().click();
	await a.page.waitForURL(`**/learn/${COURSE}/${LESSON}*`);
	await b.page.waitForURL(`**/learn/${COURSE}/${LESSON}*`);
	const blocks = await a.page.locator('[data-block]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.block!));
	const far = blocks[Math.min(8, blocks.length - 2)];
	await a.lesson.block(far).evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await expect(b.lesson.block(far)).toBeInViewport({ timeout: 15_000 });

	// Now B leads, back to the second paragraph: A follows. The table stays through it all.
	await b.bar.takeLead();
	await expect(a.bar.lead).toHaveText(a.t('room.following', { name: b.name }));
	const near = blocks[1];
	await b.lesson.block(near).evaluate((el) => el.scrollIntoView({ block: 'start' }));
	await expect(a.lesson.block(near)).toBeInViewport({ timeout: 15_000 });
	await expect(a.lesson.block(far)).not.toBeInViewport();

	// A gets up: B is alone at the table.
	await a.bar.getUp();
	await expect(b.bar.people).toHaveCount(1, { timeout: 15_000 });
	for (const p of [a, b]) await p.context.close();
});

test('members talk in the cohort: a reply, an edit, code, a link that opens the paragraph itself', async ({ browser }, info) => {
	test.setTimeout(90_000);
	const run = `${info.project.name}-${Date.now().toString(36)}`;
	const a = await person(browser, info, memberFor(info, 0));
	const b = await person(browser, info, memberFor(info, 1));
	for (const p of [a, b]) await p.talk.goto('cohort');

	await a.talk.say(`Hello from ${run}`);
	const hello = b.talk.message(`Hello from ${run}`);
	await expect(hello).toBeVisible({ timeout: 15_000 });

	// Two quick messages: the second waits for the pace, and both arrive.
	await a.talk.say(`First ${run}`);
	await a.talk.say(`Second ${run}`);
	await expect(b.talk.message(`Second ${run}`)).toBeVisible();

	await b.talk.reply(hello, `Reply to ${run}`);
	await expect(a.talk.message(`Reply to ${run}`).locator('.quote')).toContainText(`Hello from ${run}`);

	await a.talk.edit(a.talk.message(`First ${run}`), `First, changed ${run}`);
	await expect(b.talk.message(`First, changed ${run}`)).toContainText(b.t('talk.edited'));

	await a.talk.say(`Code ${run}\n\`\`\`\nconst x = 1;\n\`\`\``);
	await expect(b.talk.message(`Code ${run}`).locator('pre code')).toHaveText('const x = 1;');

	// A link to a paragraph opens the lesson at that paragraph, here.
	await a.talk.say(`See ${run} ${new URL(a.page.url()).origin}/learn/${COURSE}/${LESSON}#b-ship`, `See ${run}`);
	const link = b.talk.message(`See ${run}`).getByRole('link');
	await expect(link).not.toHaveAttribute('target', '_blank');
	await link.click();
	await b.page.waitForURL(`**/learn/${COURSE}/${LESSON}#b-ship`);
	await expect(b.lesson.block('ship')).toBeInViewport();
	for (const p of [a, b]) await p.context.close();
});

test('a member cannot read another crew’s channel, another member’s with the guides, or enter another crew’s table', async ({ browser }, info) => {
	const a = await person(browser, info, memberFor(info, 0));
	const theirs = (await emulator.admin().db.doc(`cohorts/${COHORT}/members/${uidOf(memberFor(info, 1))}`).get()).get('crewId') as string;
	for (const ch of [`crew-${theirs}`, `guides-${uidOf(memberFor(info, 1))}`, 'pair-nobody']) {
		const res = await a.page.goto(`/hall/${ch}`);
		expect(res?.status()).toBe(404);
	}
	const refused = await a.page.request.post('/api/hall/room', { data: { cohortId: COHORT, room: `crew-${theirs}` } });
	expect(refused.status()).toBe(403);
	expect((await refused.json()).key).toBe('refused.notYourRoom');
	await a.context.close();
});

test('report, hide and block: the report reaches the desk and comes back answered', async ({ browser }, info) => {
	test.setTimeout(90_000);
	const run = `${info.project.name}-${Date.now().toString(36)}`;
	const a = await person(browser, info, memberFor(info, 0));
	const b = await person(browser, info, memberFor(info, 1));
	const guide = await person(browser, info, OWNER, { ...info.project.use, viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });
	for (const p of [a, b, guide]) await p.talk.goto('cohort');

	await a.talk.say(`Rude words ${run}`);
	await b.talk.report(b.talk.message(`Rude words ${run}`), `Not kind ${run}`);

	// The guide hides it: everyone sees it hidden, and the words are kept with the report.
	const atGuide = guide.talk.message(`Rude words ${run}`);
	await expect(atGuide).toBeVisible({ timeout: 15_000 });
	const id = await atGuide.getAttribute('data-message');
	await guide.talk.more(atGuide, guide.t('talk.hide'));
	for (const p of [a, b]) await expect(p.page.locator(`[data-message="${id}"]`)).toContainText(p.t('talk.hidden'));

	await guide.page.goto('/desk');
	const report = guide.page.locator('[data-report]', { hasText: `Not kind ${run}` });
	await expect(report).toContainText(`Rude words ${run}`);
	await report.getByRole('textbox').fill(`Thank you ${run}`);
	await report.getByRole('button', { name: guide.t('desk.reportSend') }).click();
	await expect(report).toContainText(`Thank you ${run}`);
	await b.page.goto('/me');
	await expect(b.page.locator('[data-report]', { hasText: `Not kind ${run}` })).toContainText(`Thank you ${run}`);

	// B blocks A: A's messages are gone for B, and back after unblocking on Me.
	await a.talk.say(`Still here ${run}`);
	await b.talk.goto('cohort');
	await b.talk.more(b.talk.message(`Still here ${run}`), b.t('block.do', { name: a.name }));
	await expect(b.talk.message(`Still here ${run}`)).toHaveCount(0);
	await b.page.goto('/me');
	await b.page.getByRole('button', { name: b.t('block.undo', { name: a.name }) }).click();
	await expect(b.page.getByRole('button', { name: b.t('block.undo', { name: a.name }) })).toHaveCount(0);
	await b.talk.goto('cohort');
	await expect(b.talk.message(`Still here ${run}`)).toBeVisible({ timeout: 15_000 });
	for (const p of [a, b, guide]) await p.context.close();
});

test('the guide makes partners at the desk; a partner sits down with them, nobody else gets in', async ({ browser }, info) => {
	// Rounds belong to the whole demo cohort, so one project makes them.
	test.skip(info.project.name !== 'computer-en', 'partners are made once for the cohort');
	test.setTimeout(90_000);
	const guide = await person(browser, info, OWNER);
	await guide.page.goto('/desk');
	const partners = guide.page.locator('section[aria-labelledby="partners-title"]');
	await partners.locator('form[action="?/pairs"] button').click();
	const draft = partners.locator('ol.pairs[data-round]').first();
	await expect(draft).toBeVisible();
	const before = await draft.innerText();
	const pick = partners.locator('form[action="?/swapPartners"] select');
	const options = await pick.first().locator('option').allTextContents();
	await pick.first().selectOption({ label: options[0] });
	await pick.last().selectOption({ label: options[options.length - 1] });
	await partners.getByRole('button', { name: guide.t('desk.swap') }).click();
	await expect(draft).not.toHaveText(before);
	await partners.getByRole('button', { name: guide.t('desk.announcePairs') }).click();
	await expect(partners.getByText(guide.t('desk.pairsAnnounced')).first()).toBeVisible();

	// The pairs members see: the round on now, or the first one coming.
	const db = emulator.admin().db;
	const today = new Date().toISOString().slice(0, 10);
	const pairs = (await db.collection(`cohorts/${COHORT}/pairs`).get()).docs.map((d) => d.data() as { id: string; n: number; memberIds: string[]; to: string }).filter((p) => p.to >= today);
	const round = Math.min(...pairs.map((p) => p.n));
	const shown = pairs.filter((p) => p.n === round);
	const me = memberFor(info, 0);
	const mine = shown.find((p) => p.memberIds.includes(uidOf(me)))!;
	const names = await Promise.all(mine.memberIds.filter((id) => id !== uidOf(me)).map(async (id) => (await db.doc(`users/${id}`).get()).get('name') as string));

	const a = await person(browser, info, me);
	await a.hall.goto();
	await expect(a.hall.partner).toContainText(names[0]);
	await a.hall.sitWithPartner(new Intl.ListFormat((await a.page.locator('html').getAttribute('lang')) ?? 'en', { type: 'conjunction' }).format(names));
	await expect(a.bar.root).toHaveAttribute('data-room', `pair-${mine.id}`);
	await expect(a.bar.root).toContainText(a.t('room.guidesMayCome'));

	// Someone from another pair cannot enter this one's room, or read its channel.
	const other = shown.find((p) => !p.memberIds.includes(uidOf(me)))!;
	const outsider = (await db.doc(`users/${other.memberIds[0]}`).get()).get('name') as string;
	const c = await person(browser, info, outsider);
	const refused = await c.page.request.post('/api/hall/room', { data: { cohortId: COHORT, room: `pair-${mine.id}` } });
	expect((await refused.json()).key).toBe('refused.notYourRoom');
	expect((await c.page.goto(`/hall/pair-${mine.id}`))?.status()).toBe(404);
	await a.bar.getUp();
	for (const p of [guide, a, c]) await p.context.close();
});

test('in a cohort under 18, a guide cannot stay in a room with one member', async ({ browser }, info) => {
	test.setTimeout(240_000);
	const young = `young-${info.project.name}`;
	const [x, y, g] = [memberFor(info, 0), memberFor(info, 1), memberFor(info, 2)];
	const db = emulator.admin().db;
	await db.doc(`cohorts/${young}`).set({
		id: young,
		name: 'Under 18 test',
		courseIds: [],
		startsOn: '2027-01-10',
		timeZone: 'Asia/Jerusalem',
		cardPrefix: 'YNG',
		nextCardNumber: 1,
		crews: [],
		status: 'running',
		ages: 'under18',
		youngest: 13,
		// Open all day, so the test does not depend on the hour it runs.
		hallHours: { from: '00:00', to: '23:59' }
	});
	for (const [name, role] of [[x, 'member'], [y, 'member'], [g, 'guide']]) {
		await db.doc(`cohorts/${young}/members/${uidOf(name)}`).set({ userId: uidOf(name), name, role, level: 'apprentice', away: false, active: true });
	}
	const [mx, my, guide]: Person[] = [await person(browser, info, x), await person(browser, info, y), await person(browser, info, g)];
	for (const p of [mx, my, guide]) await p.hall.goto(young);

	// One member sits alone. The guide cannot join them.
	await mx.hall.startTable();
	await expect(mx.bar.people).toHaveCount(1, { timeout: 15_000 });
	const room = (await mx.bar.room)!;
	await expect(guide.hall.table(room).getByRole('img', { name: x })).toBeVisible({ timeout: 15_000 });
	await guide.hall.table(room).click();
	await expect(guide.page.getByText(guide.t('refused.aloneWithOne'))).toBeVisible();
	await expect(guide.bar.root).toHaveCount(0);

	// With a second member there, the guide may come in.
	await my.hall.table(room).click();
	await expect(mx.bar.people).toHaveCount(2, { timeout: 15_000 });
	await guide.hall.table(room).click();
	for (const p of [mx, guide]) await expect(p.bar.people).toHaveCount(3, { timeout: 15_000 });

	// One member gets up: the others are told at once, and the room closes two minutes later.
	await my.bar.getUp();
	for (const p of [mx, guide]) await expect(p.bar.notice).toBeVisible({ timeout: 15_000 });
	for (const p of [mx, guide]) await expect(p.bar.root).toHaveCount(0, { timeout: 150_000 });
	for (const p of [mx, my, guide]) await p.context.close();
});
