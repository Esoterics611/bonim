// Phase 2: the owner sends a link, and someone is in their cohort minutes later.
// Sign-in emails are read from the Auth emulator, as if from the person's inbox.
import { expect, test } from '@playwright/test';
import { OWNER } from './pages/demo.ts';
import {
	anotherDevice,
	codeOf,
	DeskPage,
	emulator,
	hashOf,
	JoinPage,
	newPerson,
	NotYetPage,
	SignInPage,
	signInOffer
} from './pages/doors.ts';
import { MePage } from './pages/me.ts';
import { Shell } from './pages/shell.ts';

test.describe('doors', () => {
	test('a person joins from an invite with an email link, and removing them ends their access at once', async ({
		page,
		browser
	}, info) => {
		const dana = newPerson(info, 'join');
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(OWNER);
		const desk = new DeskPage(page);
		await desk.goto();
		const link = await desk.makeInvite();

		// Dana opens the link on their own device and signs in with an email link.
		const phone = await anotherDevice(browser, info);
		const join = new JoinPage(phone);
		await phone.goto(link);
		await join.signInByEmail(dana.email);
		await phone.goto(await emulator.emailLink(dana.email));
		await join.about(dana.name);
		await join.rules({ adult: true, voice: false });
		await join.later();
		const me = new MePage(phone);
		await me.goto();
		await expect(me.heading).toHaveText(dana.name);

		// The guide sees who used the link, and Dana among the people.
		await desk.goto();
		await expect(desk.invite(link)).toContainText(dana.name);
		await expect(desk.person(dana.name)).toBeVisible();

		// Removed: their next page is a visitor's, on the device they were using.
		await desk.remove(dana.name);
		await me.goto();
		await expect(signInOffer(phone)).toBeVisible();
		await phone.context().close();
	});

	test('an email link opened on another device asks which address, and a one-person link works only once', async ({
		page,
		browser
	}, info) => {
		const first = newPerson(info, 'first');
		const second = newPerson(info, 'second');
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(OWNER);
		const desk = new DeskPage(page);
		await desk.goto();
		const link = await desk.makeInvite();

		const asked = await anotherDevice(browser, info);
		await asked.goto(link);
		await new JoinPage(asked).signInByEmail(first.email);

		// The email is opened on a computer that never asked for it.
		const opened = await anotherDevice(browser, info);
		await opened.goto(await emulator.emailLink(first.email));
		await new SignInPage(opened).giveEmail(first.email);
		const join = new JoinPage(opened);
		await join.about(first.name);
		await join.rules({ adult: true, voice: true });
		await expect(join.step('github')).toBeVisible();

		// Someone else with the same link is told, kindly, before signing in.
		const late = await anotherDevice(browser, info);
		await late.goto(link);
		await expect(new JoinPage(late).problem).toBeVisible();
		await expect(new JoinPage(late).step('signIn')).toHaveCount(0);
		expect(await emulator.traceOf(second.email)).toEqual([]);
		for (const p of [asked, opened, late]) await p.context().close();
	});

	test('someone under 18 sees a kind page, and nothing about them is kept', async ({ page, browser }, info) => {
		const young = newPerson(info, 'young');
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(OWNER);
		const desk = new DeskPage(page);
		await desk.goto();
		const link = await desk.makeInvite({ many: true });

		const phone = await anotherDevice(browser, info);
		const join = new JoinPage(phone);
		await phone.goto(link);
		await join.signInByEmail(young.email);
		await phone.goto(await emulator.emailLink(young.email));
		await join.about(young.name);
		await join.rules({ adult: false, voice: true });

		await expect(new NotYetPage(phone).body).toBeVisible();
		expect(await emulator.traceOf(young.email)).toEqual([]);
		await desk.goto();
		await expect(desk.person(young.name)).toHaveCount(0);
		await phone.context().close();
	});

	test('a revoked or expired link explains itself and lets nobody in', async ({ page }) => {
		await new Shell(page).goto('today');
		await new Shell(page).signInAs(OWNER);
		const desk = new DeskPage(page);
		await desk.goto();
		const revoked = await desk.makeInvite({ many: true });
		await desk.revoke(revoked);

		// An expired one, written straight to the database: the desk cannot make a link that has already ended.
		const expired = `${new URL(revoked).origin}/join/${hashOf(`expired-${test.info().project.name}`).slice(0, 32)}`;
		await emulator.admin().db.doc(`invites/${hashOf(codeOf(expired))}`).set({
			id: hashOf(codeOf(expired)),
			cohortId: 'demo-cohort',
			role: 'member',
			many: true,
			expiresAt: '2026-01-01T00:00:00.000Z',
			createdBy: 'demo-ronnie',
			createdAt: '2025-12-25T00:00:00.000Z',
			uses: [],
			revoked: false
		});

		await new Shell(page).signOut();
		const join = new JoinPage(page);
		for (const link of [revoked, expired]) {
			await page.goto(link);
			await expect(join.problem).toBeVisible();
			await expect(join.step('signIn')).toHaveCount(0);
		}
	});
});
